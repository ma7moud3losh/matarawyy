import { db } from "./db";
import {
  users, restaurants, menuItems, orders, orderItems,
  type User, type InsertUser,
  type Restaurant, type MenuItem, type Order, type OrderItem
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  // User
  getUser(id: number): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Restaurant
  getRestaurants(): Promise<Restaurant[]>;
  getRestaurant(id: number): Promise<Restaurant | undefined>;
  createRestaurant(restaurant: InsertRestaurant): Promise<Restaurant>;

  // Menu
  getMenuItems(restaurantId: number): Promise<MenuItem[]>;
  getMenuItem(id: number): Promise<MenuItem | undefined>;
  createMenuItem(item: InsertMenuItem): Promise<MenuItem>;

  // Order
  createOrder(order: InsertOrder & { items: InsertOrderItem[] }): Promise<Order>;
  getOrders(userId?: number, restaurantId?: number): Promise<Order[]>; // Filter by user or restaurant
  getOrder(id: number): Promise<Order | undefined>;
  updateOrderStatus(id: number, status: string, deliveryUserId?: number): Promise<Order>;
  deleteRestaurant(id: number): Promise<void>;
}

import { type InsertRestaurant, type InsertMenuItem, type InsertOrder, type InsertOrderItem } from "@shared/schema";

export class DatabaseStorage implements IStorage {
  async getUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async deleteUser(id: number): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async updateSession(userId: number, sessionId: string | null): Promise<void> {
    await db.update(users).set({ currentSessionId: sessionId }).where(eq(users.id, userId));
  }

  async setOTP(userId: number, code: string, expiry: Date): Promise<void> {
    await db.update(users).set({ otpCode: code, otpExpiry: expiry }).where(eq(users.id, userId));
  }

  async verifyUser(userId: number): Promise<void> {
    await db.update(users).set({ isVerified: true, otpCode: null, otpExpiry: null }).where(eq(users.id, userId));
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phone, phone));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getRestaurants(): Promise<Restaurant[]> {
    return await db.select().from(restaurants);
  }

  async getRestaurant(id: number): Promise<Restaurant | undefined> {
    const [restaurant] = await db.select().from(restaurants).where(eq(restaurants.id, id));
    return restaurant;
  }

  async createRestaurant(restaurant: InsertRestaurant): Promise<Restaurant> {
    const [newRestaurant] = await db.insert(restaurants).values(restaurant).returning();
    return newRestaurant;
  }

  async getMenuItems(restaurantId: number): Promise<MenuItem[]> {
    return await db.select().from(menuItems).where(eq(menuItems.restaurantId, restaurantId));
  }

  async getMenuItem(id: number): Promise<MenuItem | undefined> {
    const [item] = await db.select().from(menuItems).where(eq(menuItems.id, id));
    return item;
  }

  async createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
    const [newItem] = await db.insert(menuItems).values(item).returning();
    return newItem;
  }

  async updateRestaurant(id: number, update: Partial<Restaurant>): Promise<Restaurant> {
    const [updated] = await db.update(restaurants).set(update).where(eq(restaurants.id, id)).returning();
    if (!updated) throw new Error("Restaurant not found");
    return updated;
  }

  async deleteRestaurant(id: number): Promise<void> {
    // 1. Find all orders linked to this restaurant
    const restaurantOrders = await db.select().from(orders).where(eq(orders.restaurantId, id));
    
    // 2. Delete order items for all these orders
    for (const order of restaurantOrders) {
      await db.delete(orderItems).where(eq(orderItems.orderId, order.id));
    }
    
    // 3. Delete the orders themselves
    await db.delete(orders).where(eq(orders.restaurantId, id));
    
    // 4. Delete menu items of this restaurant
    await db.delete(menuItems).where(eq(menuItems.restaurantId, id));
    
    // 5. Finally delete the restaurant
    await db.delete(restaurants).where(eq(restaurants.id, id));
  }

  async createOrder(orderData: InsertOrder & { items: InsertOrderItem[] }): Promise<Order> {
    const { items, ...orderFields } = orderData;
    const [newOrder] = await db.insert(orders).values(orderFields).returning();

    for (const item of items) {
      await db.insert(orderItems).values({
        ...item,
        orderId: newOrder.id,
      });
    }

    return newOrder;
  }

  async getOrders(userId?: number, restaurantId?: number): Promise<(Order & { user?: User, restaurant?: Restaurant, items?: (OrderItem & { menuItem?: MenuItem })[] })[]> {
    let query = db.select().from(orders);
    
    if (userId) {
      query = query.where(eq(orders.userId, userId));
    } else if (restaurantId) {
       query = query.where(eq(orders.restaurantId, restaurantId));
    }
    
    const results = await query;
    const ordersWithDetails = [];
    
    for (const order of results) {
      const user = await this.getUser(order.userId);
      const restaurant = await this.getRestaurant(order.restaurantId);
      const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
      const itemsWithMenu = [];
      for (const item of items) {
        const menuItem = await this.getMenuItem(item.menuItemId);
        let restaurantOfItem = null;
        if (menuItem) {
          restaurantOfItem = await this.getRestaurant(menuItem.restaurantId);
        }
        itemsWithMenu.push({ ...item, menuItem: menuItem ? { ...menuItem, restaurant: restaurantOfItem } : null });
      }
      ordersWithDetails.push({ ...order, user, restaurant, items: itemsWithMenu });
    }
    
    return ordersWithDetails;
  }

  async getOrder(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async updateOrderStatus(id: number, status: string, deliveryUserId?: number): Promise<Order> {
    const updateData: any = { status: status as any };
    if (deliveryUserId !== undefined) {
      updateData.deliveryUserId = deliveryUserId;
    }
    const [updated] = await db.update(orders)
      .set(updateData)
      .where(eq(orders.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
