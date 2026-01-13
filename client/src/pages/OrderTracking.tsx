import { useOrders } from "@/hooks/use-orders";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Clock, Package, Truck, MapPin, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OrderTracking() {
  const { id } = useParams();
  const { orders, isLoading } = useOrders();
  const order = orders?.find(o => o.id === Number(id));

  if (isLoading) return <div className="max-w-2xl mx-auto p-8"><Skeleton className="h-64 w-full" /></div>;
  if (!order) return <div className="max-w-2xl mx-auto p-8 text-center">الطلب غير موجود</div>;

  const statuses = [
    { key: "pending", label: "تم استلام الطلب", icon: Clock },
    { key: "preparing", label: "جاري التجهيز", icon: Package },
    { key: "delivering", label: "في الطريق إليك", icon: Truck },
    { key: "delivered", label: "تم التوصيل", icon: CheckCircle2 },
  ];

  const currentStatusIndex = statuses.findIndex(s => s.key === order.status);

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/orders">
            <Button variant="ghost" size="icon">
              <ChevronLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">تتبع الطلب #{order.id}</h1>
        </div>

        <Card className="border-0 shadow-lg overflow-hidden">
          <CardHeader className="bg-primary text-white p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-orange-100 text-sm">حالة الطلب الحالية</p>
                <CardTitle className="text-2xl mt-1">
                  {statuses.find(s => s.key === order.status)?.label || order.status}
                </CardTitle>
              </div>
              <StatusBadge status={order.status} className="bg-white/20 text-white border-0" />
            </div>
          </CardHeader>
          <CardContent className="p-8">
            <div className="relative space-y-8">
              {/* Vertical line */}
              <div className="absolute top-0 bottom-0 right-4 w-0.5 bg-gray-100" />
              
              {statuses.map((status, index) => {
                const Icon = status.icon;
                const isCompleted = index <= currentStatusIndex;
                const isCurrent = index === currentStatusIndex;

                return (
                  <div key={status.key} className="relative flex items-center gap-6 pr-10">
                    <div className={`absolute right-0 w-8 h-8 rounded-full flex items-center justify-center z-10 ${
                      isCompleted ? "bg-primary text-white" : "bg-gray-100 text-gray-400"
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <p className={`font-bold ${isCompleted ? "text-gray-900" : "text-gray-400"}`}>
                        {status.label}
                      </p>
                      {isCurrent && (
                        <p className="text-sm text-primary font-medium animate-pulse mt-1">جاري العمل على طلبك الآن...</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-12 pt-8 border-t border-gray-100 space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-gray-500">عنوان التوصيل</p>
                  <p className="text-gray-900 mt-1">{order.deliveryAddress}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
