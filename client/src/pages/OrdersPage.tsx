import { useOrders } from "@/hooks/use-orders";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function OrdersPage() {
  const { orders, isLoading } = useOrders();

  if (isLoading) return <div className="max-w-4xl mx-auto p-8"><Skeleton className="h-40 w-full mb-4" /></div>;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6 text-gray-900">طلباتي السابقة</h1>
        
        {orders && orders.length > 0 ? (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">طلب #{order.id}</CardTitle>
                    <p className="text-sm text-gray-500">
                      {order.createdAt && format(new Date(order.createdAt), "PPP - p", { locale: ar })}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center py-2">
                    <div className="flex items-center gap-2">
                      <div className="bg-orange-50 p-2 rounded-lg">
                        <Package className="w-5 h-5 text-primary" />
                      </div>
                      <span className="font-medium text-gray-700">الإجمالي</span>
                    </div>
                    <span className="font-bold text-lg">{order.totalPrice} ج.م</span>
                  </div>
                  <div className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg mt-2 flex justify-between items-center">
                    <div>
                      <span className="font-bold text-gray-700 ml-1">التوصيل إلى:</span>
                      {order.deliveryAddress}
                    </div>
                    <Link href={`/order-tracking/${order.id}`}>
                      <Button variant="outline" size="sm" className="gap-2">
                        <Eye className="w-4 h-4" /> تتبع
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm">
            <h3 className="text-xl font-bold text-gray-400">لا توجد طلبات سابقة</h3>
          </div>
        )}
      </div>
    </div>
  );
}
