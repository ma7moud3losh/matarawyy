import { useOrders } from "@/hooks/use-orders";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle, Truck, Clock, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function DeliveryDashboard() {
  const { user } = useAuth();
  const { orders, updateStatus } = useOrders();

  if (!user || user.role !== 'delivery_admin') return <div>غير مصرح</div>;

  const handleStatusUpdate = (id: number, status: "delivering" | "delivered") => {
    updateStatus.mutate({ id, status });
  };

  const activeOrders = orders?.filter(o => 
    o.status !== 'delivered' && 
    o.status !== 'cancelled' && 
    (!o.deliveryUserId || o.deliveryUserId === user.id)
  ) || [];
  const completedOrders = orders?.filter(o => o.status === 'delivered') || [];

  return (
    <div className="min-h-screen bg-gray-50 p-3 md:p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6 md:mb-8">لوحة تحكم التوصيل</h1>

        <Tabs defaultValue="active" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="active">الطلبات النشطة ({activeOrders.length})</TabsTrigger>
            <TabsTrigger value="completed">الطلبات المكتملة</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-4">
            {activeOrders.map(order => (
              <Card key={order.id} className="border-0 shadow-sm">
                <CardContent className="p-6 flex flex-col md:flex-row justify-between gap-6 items-center">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-bold text-lg">طلب #{order.id}</span>
                      <StatusBadge status={order.status} />
                      {(() => {
                        const otherOrdersForSameUser = activeOrders.filter(o => o.userId === order.userId && o.id !== order.id);
                        if (otherOrdersForSameUser.length > 0) {
                          return (
                            <Badge variant="destructive" className="animate-pulse">
                              هذا العميل لديه {otherOrdersForSameUser.length + 1} طلبات حالياً
                            </Badge>
                          );
                        }
                        return null;
                      })()}
                    </div>
                    <p className="text-sm font-bold text-gray-800">العميل: {(order as any).user?.name || "غير معروف"} ({(order as any).user?.phone || "بدون رقم"})</p>
                    <div className="bg-orange-50 p-2 rounded border border-orange-100 mb-2">
                      <p className="text-xs font-bold text-orange-800 mb-1">المطاعم المطلوب التحصيل منها:</p>
                      {(() => {
                        const uniqueRestaurants = new Map();
                        (order as any).items?.forEach((item: any) => {
                          const res = item.menuItem?.restaurant;
                          if (res && !uniqueRestaurants.has(res.id)) {
                            uniqueRestaurants.set(res.id, res);
                          }
                        });
                        
                        // Fallback to primary restaurant if no items found (legacy orders)
                        if (uniqueRestaurants.size === 0 && (order as any).restaurant) {
                          uniqueRestaurants.set((order as any).restaurant.id, (order as any).restaurant);
                        }

                        return Array.from(uniqueRestaurants.values()).map((res: any) => (
                          <div key={res.id} className="mb-2 last:mb-0 border-b last:border-0 border-orange-200 pb-1 last:pb-0">
                            <p className="text-sm font-bold text-orange-800">المطعم: {res.name || "مطعم مجهول"}</p>
                            <p className="text-xs text-orange-700">عنوان المطعم: {res.address || "عنوان غير متوفر"}</p>
                          </div>
                        ));
                      })()}
                    </div>
                    <div className="text-gray-600 flex items-center gap-2">
                      <span className="font-bold">العنوان:</span> {order.deliveryAddress}
                    </div>
                    <div className="text-gray-600">
                      <span className="font-bold">السعر:</span> {order.totalPrice} ج.م
                    </div>
                  </div>
                  
                  <div className="flex gap-3">
                    {order.status === 'preparing' && (
                      <Button 
                        onClick={() => handleStatusUpdate(order.id, 'delivering')}
                        className="bg-purple-600 hover:bg-purple-700"
                      >
                        <Truck className="w-4 h-4 ml-2" /> استلام للتوصيل
                      </Button>
                    )}
                    {order.status === 'delivering' && (
                      <Button 
                        onClick={() => handleStatusUpdate(order.id, 'delivered')}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="w-4 h-4 ml-2" /> تم التوصيل
                      </Button>
                    )}
                    {order.status === 'pending' && (
                      <div className="text-yellow-600 font-medium bg-yellow-50 px-4 py-2 rounded-lg flex items-center gap-2">
                        <Clock className="w-4 h-4" /> بانتظار المطعم
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
             {completedOrders.map(order => (
              <Card key={order.id} className="border-0 shadow-sm opacity-75">
                <CardContent className="p-6 flex justify-between items-center">
                   <div>
                    <h3 className="font-bold">طلب #{order.id}</h3>
                    <p className="text-sm text-gray-500">{order.deliveryAddress}</p>
                   </div>
                   <StatusBadge status={order.status} />
                </CardContent>
              </Card>
             ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
