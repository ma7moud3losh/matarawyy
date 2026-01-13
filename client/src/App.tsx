import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navbar } from "@/components/Navbar";

// Pages
import AuthPage from "@/pages/AuthPage";
import Home from "@/pages/Home";
import RestaurantDetails from "@/pages/RestaurantDetails";
import Checkout from "@/pages/Checkout";
import OrdersPage from "@/pages/OrdersPage";
import OrderTracking from "@/pages/OrderTracking";
import OTPVerification from "@/pages/OTPVerification";
import RestaurantAdmin from "@/pages/RestaurantAdmin";
import DeliveryDashboard from "@/pages/DeliveryDashboard";
import SuperAdminDashboard from "@/pages/SuperAdminDashboard";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <Route path="/" component={Home} />
      <Route path="/restaurant/:id" component={RestaurantDetails} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/orders" component={OrdersPage} />
      <Route path="/order-tracking/:id" component={OrderTracking} />
      <Route path="/otp-verify" component={OTPVerification} />
      <Route path="/admin" component={RestaurantAdmin} />
      <Route path="/delivery" component={DeliveryDashboard} />
      <Route path="/super-admin" component={SuperAdminDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <Router />
          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
