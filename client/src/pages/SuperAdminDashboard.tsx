import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema } from "@shared/schema";
import { api, buildUrl } from "@shared/routes";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Trash2, Star, StarOff, ArrowUp, ArrowDown, User as UserIcon, Store, Bike, Pill, ShoppingCart } from "lucide-react";

export default function SuperAdminDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: usersList } = useQuery({
    queryKey: ["/api/admin/users"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/admin/users");
      return res.json();
    }
  });

  const { data: restaurantsList } = useQuery({
    queryKey: [api.restaurants.list.path],
    queryFn: async () => {
      const res = await fetch(api.restaurants.list.path);
      return res.json();
    }
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "تم حذف الحساب بنجاح" });
    },
    onError: (error: Error) => {
      toast({ 
        title: "خطأ في حذف الحساب",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const updateRestaurantMutation = useMutation({
    mutationFn: async ({ id, ...data }: any) => {
      await apiRequest("PATCH", buildUrl(api.restaurants.get.path, { id }), data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.restaurants.list.path] });
    },
  });

  const deleteRestaurantMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", buildUrl(api.restaurants.delete.path, { id }));
    },
    onSuccess: () => {
      toast({ title: "تم", description: "تم حذف المطعم بنجاح" });
      queryClient.invalidateQueries({ queryKey: [api.restaurants.list.path] });
    },
    onError: (error: Error) => {
      toast({ variant: "destructive", title: "خطأ", description: error.message });
    }
  });

  const form = useForm({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      name: "",
      phone: "",
      password: "",
      role: "restaurant_admin" as const,
    },
  });

  const createUserMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", api.admin.users.path, data);
      return await res.json();
    },
    onSuccess: () => {
      toast({ title: "تم", description: "تم إنشاء الحساب بنجاح" });
      form.reset();
    },
    onError: (error: Error) => {
      toast({ 
        variant: "destructive", 
        title: "خطأ", 
        description: error.message || "فشل إنشاء الحساب" 
      });
    },
  });

  if (!user || user.role !== "super_admin") {
    return <div className="p-8 text-center">غير مصرح لك بدخول هذه الصفحة</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-3 md:p-6 space-y-6 md:space-y-8" dir="rtl">
      <div className="max-w-4xl mx-auto space-y-6 md:space-y-8">
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">إنشاء حساب جديد (مطعم / دليفري)</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => createUserMutation.mutate(data))} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الاسم الكامل</FormLabel>
                      <FormControl>
                        <Input placeholder="أدخل الاسم" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>رقم الهاتف</FormLabel>
                      <FormControl>
                        <Input placeholder="01xxxxxxxxx" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>كلمة المرور</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="******" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>نوع الحساب</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر نوع الحساب" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="restaurant_admin">أدمن مطعم</SelectItem>
                          <SelectItem value="pharmacy_admin">أدمن صيدلية</SelectItem>
                          <SelectItem value="supermarket_admin">أدمن سوبر ماركت</SelectItem>
                          <SelectItem value="delivery_admin">مندوب توصيل</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="w-full h-12 text-lg font-bold"
                  disabled={createUserMutation.isPending}
                >
                  {createUserMutation.isPending ? "جاري الإنشاء..." : "إنشاء الحساب"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">إدارة الحسابات والمنشآت</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              <section>
                <h3 className="text-xl font-bold mb-4 border-b pb-2 flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-primary" /> المستخدمين المسجلين
                </h3>
                <div className="grid gap-3">
                  {usersList?.filter((u: any) => u.id !== user.id).map((u: any) => (
                    <div key={u.id} className="flex flex-col p-3 bg-white rounded-lg border border-gray-100 shadow-sm gap-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-primary font-bold">
                            {u.name[0]}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900">{u.name}</p>
                            <p className="text-xs text-gray-500">{u.phone} • {
                              u.role === 'restaurant_admin' ? 'مطعم' :
                              u.role === 'pharmacy_admin' ? 'صيدلية' :
                              u.role === 'supermarket_admin' ? 'سوبر ماركت' :
                              u.role === 'delivery_admin' ? 'دليفري' : 
                              u.role === 'customer' ? 'عميل' : u.role
                            }</p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          onClick={() => {
                            if (window.confirm("هل أنت متأكد من حذف هذا الحساب نهائياً؟")) {
                              deleteUserMutation.mutate(u.id);
                            }
                          }}
                          disabled={deleteUserMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="text-xs bg-gray-50 p-2 rounded border border-dashed border-gray-200 flex justify-between items-center">
                        <span className="text-gray-500">كلمة المرور:</span>
                        <span className="font-mono font-bold text-primary">{u.password}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-xl font-bold mb-4 border-b pb-2 flex items-center gap-2">
                  <Store className="w-5 h-5 text-primary" /> المنشآت (مطاعم/صيدليات/سوبر ماركت)
                </h3>
                <div className="grid gap-4">
                  {restaurantsList?.map((res: any) => (
                    <div key={res.id} className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-100 shadow-sm">
                      <div className="flex items-center gap-4">
                        {res.imageUrl ? (
                          <img src={res.imageUrl} alt={res.name} className="w-12 h-12 rounded-lg object-contain border" />
                        ) : (
                          <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                            {res.category === 'pharmacy' ? <Pill className="w-6 h-6 text-gray-400" /> : 
                             res.category === 'supermarket' ? <ShoppingCart className="w-6 h-6 text-gray-400" /> :
                             <Store className="w-6 h-6 text-gray-400" />}
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-gray-900">{res.name || "منشأة مجهولة"}</h3>
                            <span className="text-[10px] px-2 py-0.5 bg-gray-100 rounded-full text-gray-500">
                              {res.category === 'pharmacy' ? 'صيدلية' : 
                               res.category === 'supermarket' ? 'سوبر ماركت' : 'مطعم'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500">{res.address || "بدون عنوان"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => updateRestaurantMutation.mutate({ id: res.id, isFeatured: !res.isFeatured })}
                          className={res.isFeatured ? "text-yellow-500" : "text-gray-300"}
                        >
                          {res.isFeatured ? <Star className="w-4 h-4 fill-yellow-500" /> : <StarOff className="w-4 h-4" />}
                        </Button>
                        <div className="flex flex-col">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => updateRestaurantMutation.mutate({ id: res.id, priority: (res.priority || 0) + 1 })}
                          >
                            <ArrowUp className="w-3 h-3" />
                          </Button>
                          <span className="text-[10px] text-center font-bold">{res.priority || 0}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => updateRestaurantMutation.mutate({ id: res.id, priority: Math.max(0, (res.priority || 0) - 1) })}
                          >
                            <ArrowDown className="w-3 h-3" />
                          </Button>
                        </div>
                        <Button 
                          variant="destructive" 
                          size="icon"
                          onClick={() => {
                            if (window.confirm("هل أنت متأكد من حذف هذه المنشأة وجميع بياناتها؟")) {
                              deleteRestaurantMutation.mutate(res.id);
                            }
                          }}
                          disabled={deleteRestaurantMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {restaurantsList?.length === 0 && (
                    <p className="text-center text-gray-500 py-8">لا يوجد منشآت مسجلة حالياً</p>
                  )}
                </div>
              </section>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
