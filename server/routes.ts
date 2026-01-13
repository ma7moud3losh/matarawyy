import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { User } from "@shared/schema";
import MemoryStore from "memorystore";

import multer from "multer";
import path from "path";
import fs from "fs";

import twilio from "twilio";

const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Setup
  const SessionStore = MemoryStore(session);
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "secret",
      resave: false,
      saveUninitialized: false,
      store: new SessionStore({
        checkPeriod: 86400000 // prune expired entries every 24h
      }),
      cookie: { maxAge: 86400000 }
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(new LocalStrategy({
    usernameField: 'phone',
    passwordField: 'password'
  }, async (phone, password, done) => {
    try {
      const user = await storage.getUserByPhone(phone);
      if (!user) {
        return done(null, false, { message: 'Incorrect phone number.' });
      }
      // In a real app, use bcrypt.compare here
      if (user.password !== password) {
        return done(null, false, { message: 'Incorrect password.' });
      }
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }));

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  // Setup uploads directory
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const storageMulter = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    }
  });

  const upload = multer({ storage: storageMulter });

  // Upload Route
  app.post("/api/upload", upload.single("image"), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "لم يتم رفع أي ملف" });
    }
    const imageUrl = `/uploads/${req.file.filename}`;
    res.json({ imageUrl });
  });

  // Admin Routes
  app.get("/api/admin/users", async (req, res) => {
    if (!req.isAuthenticated() || (req.user as User).role !== 'super_admin') {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const users = await storage.getUsers();
    res.json(users);
  });

  app.delete("/api/admin/users/:id", async (req, res) => {
    if (!req.isAuthenticated() || (req.user as User).role !== 'super_admin') {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    
    // Prevent self-deletion
    if (id === (req.user as User).id) {
      return res.status(400).json({ message: "Cannot delete your own account" });
    }

    try {
      await storage.deleteUser(id);
      res.json({ message: "User deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  // API Routes
  app.post("/api/otp/send", async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const user = req.user as User;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    try {
      await storage.setOTP(user.id, otp, expiry);
      
      // Twilio SMS
      await twilioClient.messages.create({
        body: `كود التحقق الخاص بك في طلباتي هو: ${otp}`,
        to: user.phone,
        from: process.env.TWILIO_PHONE_NUMBER
      });

      res.json({ message: "تم إرسال كود التحقق بنجاح" });
    } catch (error) {
      console.error("Twilio error:", error);
      res.status(500).json({ message: "فشل إرسال كود التحقق" });
    }
  });

  app.post("/api/otp/verify", async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const { code } = req.body;
    const user = req.user as User;

    const latestUser = await storage.getUser(user.id);
    if (!latestUser || latestUser.otpCode !== code) {
      return res.status(400).json({ message: "كود التحقق غير صحيح" });
    }

    if (latestUser.otpExpiry && new Date() > latestUser.otpExpiry) {
      return res.status(400).json({ message: "كود التحقق انتهت صلاحيته" });
    }

    await storage.verifyUser(user.id);
    res.json({ message: "تم التحقق من الحساب بنجاح" });
  });

  // API Routes

  // Auth
  app.post(api.auth.register.path, async (req, res, next) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existing = await storage.getUserByPhone(input.phone);
      if (existing) {
        return res.status(400).json({ message: "Phone number already registered" });
      }
      const user = await storage.createUser(input);
      req.login(user, (err) => {
        if (err) return next(err);
        res.status(201).json(user);
      });
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.auth.login.path, (req, res, next) => {
    passport.authenticate('local', (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) {
        return res.status(401).json({ message: info?.message || "Unauthorized" });
      }
      req.login(user, async (err) => {
        if (err) return next(err);
        
        // Single session enforcement
        const sessionId = req.sessionID;
        await storage.updateSession(user.id, sessionId);
        
        res.json(user);
      });
    })(req, res, next);
  });

  app.post(api.auth.logout.path, async (req, res, next) => {
    const user = req.user as User;
    if (user) {
      await storage.updateSession(user.id, null);
    }
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get(api.auth.me.path, async (req, res) => {
    if (req.isAuthenticated()) {
      const user = req.user as User;
      const latestUser = await storage.getUser(user.id);
      
      // If session ID doesn't match, logout the user
      if (latestUser?.currentSessionId && latestUser.currentSessionId !== req.sessionID) {
        req.logout(() => {
          res.json(null);
        });
        return;
      }

      // Check OTP verification status
      if (!latestUser?.isVerified) {
        return res.status(403).json({ message: "OTP_REQUIRED" });
      }
      
      res.json(user);
    } else {
      res.json(null);
    }
  });

  app.post(api.admin.users.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as User).role !== 'super_admin') {
      return res.status(401).json({ message: "Unauthorized" });
    }
    try {
      const input = api.admin.users.input.parse(req.body);
      const existing = await storage.getUserByPhone(input.phone);
      if (existing) {
        return res.status(400).json({ message: "Phone number already registered" });
      }
      const user = await storage.createUser(input);
      res.status(201).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Restaurants
  app.get(api.restaurants.list.path, async (req, res) => {
    const restaurants = await storage.getRestaurants();
    res.json(restaurants);
  });

  app.get(api.restaurants.get.path, async (req, res) => {
    const restaurant = await storage.getRestaurant(Number(req.params.id));
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found" });
    res.json(restaurant);
  });

  app.post(api.restaurants.create.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as User).role !== 'restaurant_admin') {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const input = api.restaurants.create.input.parse(req.body);
    const restaurant = await storage.createRestaurant({ ...input, ownerId: (req.user as User).id });
    res.status(201).json(restaurant);
  });

  app.delete(api.restaurants.delete.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as User).role !== 'super_admin') {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const id = Number(req.params.id);
    await storage.deleteRestaurant(id);
    res.sendStatus(200);
  });

  app.patch(api.restaurants.get.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as User).role !== 'super_admin') {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const id = Number(req.params.id);
    const restaurant = await storage.updateRestaurant(id, req.body);
    res.json(restaurant);
  });

  // Menu
  app.get(api.menu.list.path, async (req, res) => {
    const items = await storage.getMenuItems(Number(req.params.id));
    res.json(items);
  });

  app.post(api.menu.create.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as User).role !== 'restaurant_admin') {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const restaurantId = Number(req.params.id);
    const input = api.menu.create.input.parse(req.body);
    const item = await storage.createMenuItem({ ...input, restaurantId });
    res.status(201).json(item);
  });

  // Orders
  app.post(api.orders.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    
    const input = api.orders.create.input.parse(req.body);
    
    // Calculate total price
    let totalPrice = 0;
    const orderItemsData = [];
    
    for (const item of input.items) {
      const menuItem = await storage.getMenuItem(item.menuItemId);
      if (menuItem) {
        totalPrice += Number(menuItem.price) * item.quantity;
        orderItemsData.push({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          price: menuItem.price,
        });
      }
    }

    const order = await storage.createOrder({
      userId: (req.user as User).id,
      restaurantId: input.restaurantId,
      deliveryAddress: input.deliveryAddress,
      totalPrice: totalPrice.toString(),
      status: "pending",
      items: orderItemsData
    });
    
    res.status(201).json(order);
  });

  app.get(api.orders.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const user = req.user as User;
    
    // Simple logic: admins see all, customers see their own
    if (user.role === 'customer') {
      const orders = await storage.getOrders(user.id);
      res.json(orders);
    } else {
      // For restaurant/delivery admin (simplified)
      const orders = await storage.getOrders();
      res.json(orders);
    }
  });

  app.patch(api.orders.updateStatus.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const user = req.user as User;
    
    const { status } = req.body;
    const orderId = Number(req.params.id);

    // If a delivery admin is accepting an order
    if (user.role === 'delivery_admin' && status === 'delivering') {
      const existingOrder = await storage.getOrder(orderId);
      if (!existingOrder) return res.status(404).json({ message: "Order not found" });
      
      // Check if already taken
      if (existingOrder.deliveryUserId && existingOrder.deliveryUserId !== user.id) {
        return res.status(400).json({ message: "Order already taken by another delivery person" });
      }
      
      const order = await storage.updateOrderStatus(orderId, status, user.id);
      return res.json(order);
    }

    if (user.role === 'customer' && status !== 'cancelled') {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const order = await storage.updateOrderStatus(orderId, status);
    res.json(order);
  });

  // Seed Data (Disabled)
  async function seed() {
    // Data cleared by user request
  }
  
  seed();

  return httpServer;
}
