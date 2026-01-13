import { useCart } from "@/hooks/use-cart";
import { useOrders } from "@/hooks/use-orders";
import { useRestaurants } from "@/hooks/use-restaurants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Trash2, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/hooks/use-auth";

const checkoutSchema = z.object({
  address: z.string().min(5, "العنوان مطلوب ويجب أن يكون مفصلاً"),
});

export default function Checkout() {
  const { items, removeFromCart, updateQuantity, total, clearCart } = useCart();
  const { createOrder } = useOrders();
  const { user } = useAuth();
  const [_, setLocation] = useLocation();

  const form = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { address: "" },
  });

  const { restaurants } = useRestaurants();
  
  const restaurantIds = Array.from(new Set(items.map(i => i.restaurantId)));
  const relevantRestaurants = restaurants?.filter(r => restaurantIds.includes(r.id)) || [];
  
  const totalDeliveryPrice = relevantRestaurants.reduce((sum, r) => sum + Number(r.deliveryPrice), 0);
  const deliveryPrice = relevantRestaurants.length > 0 ? totalDeliveryPrice / relevantRestaurants.length : 0;
  const grandTotal = total + deliveryPrice;

  if (!user) {
    setLocation("/auth");
    return null;
  }

  const onSubmit = (data: { address: string }) => {
    if (items.length === 0) return;
    
    // Group items by restaurant
    const itemsByRestaurant: Record<number, typeof items> = {};
    items.forEach(item => {
      if (!itemsByRestaurant[item.restaurantId]) {
        itemsByRestaurant[item.restaurantId] = [];
      }
      itemsByRestaurant[item.restaurantId].push(item);
    });

    // Create a separate order for each restaurant
    const promises = Object.entries(itemsByRestaurant).map(([resId, resItems]) => {
      const restaurant = relevantRestaurants.find(r => r.id === Number(resId));
      const resDeliveryPrice = restaurant ? Number(restaurant.deliveryPrice) : 0;
      const resSubtotal = resItems.reduce((sum, i) => sum + (Number(i.price) * i.quantity), 0);
      const resTotal = resSubtotal + resDeliveryPrice;

      return createOrder.mutateAsync({
        restaurantId: Number(resId),
        deliveryAddress: data.address,
        items: resItems.map(i => ({ menuItemId: i.id, quantity: i.quantity })),
        totalPrice: resTotal.toString(),
      });
    });

    Promise.all(promises)
      .then(() => {
        clearCart();
        localStorage.removeItem("cart");
        setLocation("/orders");
      })
      .catch((err) => {
        console.error("Order creation failed", err);
      });
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="bg-orange-50 p-6 rounded-full mb-6">
          <ShoppingBag className="w-12 h-12 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">سلتك فارغة</h2>
        <p className="text-gray-500 mb-6">أضف بعض الوجبات اللذيذة واستمتع!</p>
        <Button onClick={() => setLocation("/")} size="lg" className="rounded-full px-8">تصفح المطاعم</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>محتويات السلة</CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-gray-100">
              {items.map((item) => (
                <div key={item.id} className="py-4 flex items-center gap-4">
                  <div className="w-20 h-20 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900">{item.name}</h4>
                    <p className="text-sm text-gray-500">{item.price} ج.م</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center border rounded-lg bg-white">
                      <button 
                        onClick={() => updateQuantity(item.id, -1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-gray-600 font-bold"
                      >-</button>
                      <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 text-primary font-bold"
                      >+</button>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Summary & Checkout */}
        <div className="space-y-6">
          <Card className="border-0 shadow-md sticky top-24">
            <CardHeader>
              <CardTitle>ملخص الطلب</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">المجموع الفرعي</span>
                  <span className="font-medium">{total} ج.م</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">رسوم التوصيل</span>
                  <span className="font-medium text-blue-600">{deliveryPrice === 0 ? "مجاني" : `${deliveryPrice} ج.م`}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>الإجمالي</span>
                  <span className="text-primary">{grandTotal} ج.م</span>
                </div>
              </div>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>عنوان التوصيل</FormLabel>
                        <FormControl>
                          <Input placeholder="الشارع، رقم المبنى، رقم الشقة..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <Button 
                    type="submit" 
                    className="w-full h-12 text-lg font-bold rounded-xl shadow-lg shadow-primary/25"
                    disabled={createOrder.isPending}
                  >
                    {createOrder.isPending ? "جاري التأكيد..." : "تأكيد الطلب"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
