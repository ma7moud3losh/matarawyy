import { useAuth } from "@/hooks/use-auth";
import { useRestaurants } from "@/hooks/use-restaurants";
import { useMenu } from "@/hooks/use-menu";
import { useOrders } from "@/hooks/use-orders";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertRestaurantSchema, insertMenuItemSchema } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/StatusBadge";
import { Plus, Store, Utensils, ClipboardList, CheckCircle, Upload, Loader2, LayoutGrid } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function RestaurantAdmin() {
  const { user } = useAuth();
  const { restaurants, createRestaurant } = useRestaurants();
  const myRestaurant = restaurants?.find(r => r.ownerId === user?.id);
  
  const { menuItems, createMenuItem } = useMenu(myRestaurant?.id || 0);
  const { orders, updateStatus } = useOrders();
  const [isRestModalOpen, setRestModalOpen] = useState(false);
  const [isItemModalOpen, setItemModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const restFileRef = useRef<HTMLInputElement>(null);
  const itemFileRef = useRef<HTMLInputElement>(null);

  const restaurantForm = useForm({
    resolver: zodResolver(insertRestaurantSchema),
    defaultValues: { name: "", category: "restaurant", address: "", description: "", imageUrl: "", ownerId: user?.id, rating: "5.0", deliveryPrice: "0" },
  });

  const itemForm = useForm({
    resolver: zodResolver(insertMenuItemSchema.omit({ restaurantId: true })),
    defaultValues: { name: "", description: "", price: "0", imageUrl: "" },
  });

  if (!user || user.role !== 'restaurant_admin') return <div>غير مصرح</div>;

  const handleFileUpload = async (file: File, form: any) => {
    setIsUploading(true);
    const formData = new FormData();
    formData.append("image", file);
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.imageUrl) {
        form.setValue("imageUrl", data.imageUrl);
      }
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setIsUploading(false);
    }
  };

  const onRestaurantSubmit = (data: any) => {
    createRestaurant.mutate({ ...data, ownerId: user.id }, {
      onSuccess: () => setRestModalOpen(false)
    });
  };

  const onItemSubmit = (data: any) => {
    createMenuItem.mutate(data, {
      onSuccess: () => setItemModalOpen(false)
    });
  };

  const myOrders = orders?.filter(o => o.restaurantId === myRestaurant?.id) || [];
  const activeOrders = myOrders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled');

  const handleUpdateStatus = (id: number, status: string) => {
    updateStatus.mutate({ id, status: status as any });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-3 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6 md:space-y-8">
        <header className="flex justify-between items-center">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">إدارة المطعم</h1>
        </header>

        {!myRestaurant ? (
          <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-dashed border-gray-300">
            <Store className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-4">ليس لديك مطعم بعد</h2>
            <Dialog open={isRestModalOpen} onOpenChange={setRestModalOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="font-bold">إنشاء مطعم جديد</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>بيانات المطعم</DialogTitle>
                </DialogHeader>
                <Form {...restaurantForm}>
                  <form onSubmit={restaurantForm.handleSubmit(onRestaurantSubmit)} className="space-y-4">
                    <FormField
                      control={restaurantForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>اسم المنشأة (مطعم/صيدلية/سوبر ماركت)</FormLabel>
                          <FormControl><Input {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={restaurantForm.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>التصنيف</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="اختر التصنيف" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="restaurant">مطعم</SelectItem>
                              <SelectItem value="pharmacy">صيدلية</SelectItem>
                              <SelectItem value="supermarket">سوبر ماركت</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={restaurantForm.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>العنوان</FormLabel>
                          <FormControl><Input {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={restaurantForm.control}
                      name="imageUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>صورة المطعم</FormLabel>
                          <FormControl>
                            <div className="flex gap-2">
                              <Input {...field} placeholder="رابط الصورة أو ارفع ملفاً" dir="ltr" />
                              <input 
                                type="file" 
                                className="hidden" 
                                ref={restFileRef}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleFileUpload(file, restaurantForm);
                                }}
                              />
                              <Button 
                                type="button" 
                                variant="outline" 
                                size="icon"
                                onClick={() => restFileRef.current?.click()}
                                disabled={isUploading}
                              >
                                {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                              </Button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={restaurantForm.control}
                        name="rating"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>التقييم (من 5)</FormLabel>
                            <FormControl><Input type="number" step="0.1" min="0" max="5" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={restaurantForm.control}
                        name="deliveryPrice"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>سعر التوصيل</FormLabel>
                            <FormControl><Input type="number" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={createRestaurant.isPending}>
                      {createRestaurant.isPending ? "جاري الإنشاء..." : "إنشاء"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        ) : (
          <Tabs defaultValue="orders" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="orders" className="gap-2">
                <ClipboardList className="w-4 h-4" /> الطلبات الواردة ({activeOrders.length})
              </TabsTrigger>
              <TabsTrigger value="completed" className="gap-2">
                <CheckCircle className="w-4 h-4" /> الطلبات المكتملة
              </TabsTrigger>
              <TabsTrigger value="menu" className="gap-2">
                <Utensils className="w-4 h-4" /> قائمة الطعام
              </TabsTrigger>
            </TabsList>

            <TabsContent value="orders" className="space-y-4">
              {activeOrders.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-dashed">
                  <p className="text-gray-500">لا توجد طلبات نشطة حالياً</p>
                </div>
              ) : (
                activeOrders.map(order => (
                  <Card key={order.id} className="border-0 shadow-sm">
                    <CardContent className="p-6 flex flex-col md:flex-row justify-between items-center gap-6">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-lg">طلب #{order.id}</span>
                          <StatusBadge status={order.status} />
                        </div>
                        <p className="text-sm font-bold text-gray-800">العميل: {(order as any).user?.name || "غير معروف"} ({(order as any).user?.phone || "بدون رقم"})</p>
                        <div className="bg-gray-50 p-3 rounded-lg my-2 border border-gray-100">
                          <p className="text-xs font-bold text-gray-500 mb-2">الأصناف المطلوبة:</p>
                          <ul className="space-y-1">
                            {(order as any).items?.filter((item: any) => item.menuItem?.restaurantId === myRestaurant?.id).map((item: any) => (
                              <li key={item.id} className="text-sm flex justify-between">
                                <span>{item.menuItem?.name} <span className="text-gray-400">× {item.quantity}</span></span>
                                <span className="font-medium text-gray-600">{Number(item.price) * item.quantity} ج.م</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <p className="text-sm text-gray-600">العنوان: {order.deliveryAddress}</p>
                        <p className="font-bold text-primary">{order.totalPrice} ج.م</p>
                      </div>
                      <div className="flex gap-2">
                        {order.status === 'pending' && (
                          <Button 
                            onClick={() => handleUpdateStatus(order.id, 'preparing')}
                            className="bg-orange-500 hover:bg-orange-600"
                          >
                            بدء التجهيز
                          </Button>
                        )}
                        {order.status === 'preparing' && (
                          <div className="text-orange-600 font-medium bg-orange-50 px-4 py-2 rounded-lg">
                            جاري التجهيز...
                          </div>
                        )}
                        {order.status === 'delivering' && (
                          <div className="text-purple-600 font-medium bg-purple-50 px-4 py-2 rounded-lg">
                            مع المندوب حالياً
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="completed" className="space-y-4">
              {myOrders.filter(o => o.status === 'delivered').length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-dashed">
                  <p className="text-gray-500">لا توجد طلبات مكتملة بعد</p>
                </div>
              ) : (
                myOrders.filter(o => o.status === 'delivered').map(order => (
                  <Card key={order.id} className="border-0 shadow-sm opacity-80">
                    <CardContent className="p-6 flex flex-col md:flex-row justify-between items-center gap-6">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-lg">طلب #{order.id}</span>
                          <StatusBadge status={order.status} />
                        </div>
                        <p className="text-sm font-bold text-gray-800">العميل: {(order as any).user?.name || "غير معروف"} ({(order as any).user?.phone || "بدون رقم"})</p>
                        <div className="bg-gray-50 p-3 rounded-lg my-2 border border-gray-100">
                          <p className="text-xs font-bold text-gray-500 mb-2">الأصناف المطلوبة:</p>
                          <ul className="space-y-1">
                            {(order as any).items?.filter((item: any) => item.menuItem?.restaurantId === myRestaurant?.id).map((item: any) => (
                              <li key={item.id} className="text-sm flex justify-between">
                                <span>{item.menuItem?.name} <span className="text-gray-400">× {item.quantity}</span></span>
                                <span className="font-medium text-gray-600">{Number(item.price) * item.quantity} ج.م</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <p className="text-sm text-gray-600">العنوان: {order.deliveryAddress}</p>
                        <p className="font-bold text-primary">{order.totalPrice} ج.م</p>
                      </div>
                      <div className="text-green-600 flex items-center gap-1 font-medium">
                        <CheckCircle className="w-4 h-4" /> تم التسليم بنجاح
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="menu" className="space-y-6">
              <Card className="border-0 shadow-md bg-gradient-to-r from-primary/10 to-transparent">
                <CardContent className="p-6 flex items-center gap-6">
                  <div className="w-24 h-24 rounded-xl bg-white p-1 shadow-sm">
                    <img src={myRestaurant.imageUrl} className="w-full h-full object-contain rounded-lg" alt="logo" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{myRestaurant.name}</h2>
                    <p className="text-gray-600">{myRestaurant.address}</p>
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-between items-center mt-10">
                <h3 className="text-xl font-bold">الوجبات المتاحة</h3>
                <Dialog open={isItemModalOpen} onOpenChange={setItemModalOpen}>
                  <DialogTrigger asChild>
                    <Button className="gap-2">
                      <Plus className="w-4 h-4" /> إضافة وجبة
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>إضافة وجبة جديدة</DialogTitle>
                    </DialogHeader>
                    <Form {...itemForm}>
                      <form onSubmit={itemForm.handleSubmit(onItemSubmit)} className="space-y-4">
                        <FormField
                          control={itemForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>اسم الوجبة</FormLabel>
                              <FormControl><Input {...field} /></FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={itemForm.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>الوصف</FormLabel>
                              <FormControl><Input {...field} /></FormControl>
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={itemForm.control}
                            name="price"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>السعر</FormLabel>
                                <FormControl><Input type="number" {...field} /></FormControl>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={itemForm.control}
                            name="imageUrl"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>صورة الوجبة</FormLabel>
                                <FormControl>
                                  <div className="flex gap-2">
                                    <Input {...field} placeholder="الرابط أو ارفع ملفاً" dir="ltr" />
                                    <input 
                                      type="file" 
                                      className="hidden" 
                                      ref={itemFileRef}
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) handleFileUpload(file, itemForm);
                                      }}
                                    />
                                    <Button 
                                      type="button" 
                                      variant="outline" 
                                      size="icon"
                                      onClick={() => itemFileRef.current?.click()}
                                      disabled={isUploading}
                                    >
                                      {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                                    </Button>
                                  </div>
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </div>
                        <Button type="submit" className="w-full" disabled={createMenuItem.isPending}>
                          {createMenuItem.isPending ? "جاري الإضافة..." : "حفظ"}
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItems?.map(item => (
                  <Card key={item.id} className="border-0 shadow-sm overflow-hidden">
                    <div className="h-48 overflow-hidden">
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain" />
                    </div>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold">{item.name}</h4>
                        <span className="font-bold text-primary">{item.price} ج.م</span>
                      </div>
                      <p className="text-gray-500 text-sm">{item.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
