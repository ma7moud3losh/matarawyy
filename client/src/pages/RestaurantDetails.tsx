import { useRoute } from "wouter";
import { useRestaurant, useMenu } from "@/hooks/use-restaurants";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, ShoppingBag, ArrowRight, Star } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function RestaurantDetails() {
  const [_, params] = useRoute("/restaurant/:id");
  const id = Number(params?.id);
  
  const { data: restaurant, isLoading: loadingRest } = useRestaurant(id);
  const { data: menuItems, isLoading: loadingMenu } = useMenu(id);
  const { addToCart } = useCart();
  const { toast } = useToast();

  const handleAdd = (item: any) => {
    addToCart(item);
    toast({
      title: "تم الإضافة",
      description: `تم إضافة ${item.name} إلى السلة`,
      className: "bg-green-50 border-green-200"
    });
  };

  if (loadingRest) return <div className="p-8"><Skeleton className="h-64 w-full rounded-2xl" /></div>;
  if (!restaurant) return <div>المطعم غير موجود</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="relative h-64 md:h-80">
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
        {/* restaurant interior */}
        <img src={restaurant.imageUrl} className="w-full h-full object-contain" alt="Cover" />
        
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 z-20 text-white">
          <div className="max-w-7xl mx-auto">
            <Link href="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-4 transition-colors">
              <ArrowRight className="w-4 h-4" />
              <span>عودة للمطاعم</span>
            </Link>
            <h1 className="text-3xl md:text-5xl font-bold mb-2">{restaurant.name}</h1>
            <p className="text-white/90 text-lg opacity-90 max-w-2xl">{restaurant.description}</p>
            <div className="flex items-center gap-4 mt-4 text-sm font-medium">
              <span className="bg-white/20 backdrop-blur px-3 py-1 rounded-full">{restaurant.address}</span>
              <span className="bg-yellow-400 text-black px-3 py-1 rounded-full flex items-center gap-1">
                <Star className="w-3 h-3 fill-black" /> {restaurant.rating}
              </span>
              <span className={Number(restaurant.deliveryPrice) === 0 ? "bg-green-500 px-3 py-1 rounded-full" : "bg-blue-500 px-3 py-1 rounded-full"}>
                {Number(restaurant.deliveryPrice) === 0 ? "توصيل مجاني" : `توصيل: ${restaurant.deliveryPrice} ج.م`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Menu */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h2 className="text-2xl font-bold mb-6 text-gray-900 border-r-4 border-primary pr-3">قائمة الطعام</h2>
        
        {loadingMenu ? (
          <div className="grid gap-6">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {menuItems?.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow flex gap-4 border border-gray-100"
              >
                {/* Food item */}
                <div className="w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain" />
                </div>
                
                <div className="flex flex-col flex-1 justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-lg text-gray-900">{item.name}</h3>
                      <span className="font-bold text-primary text-lg">{item.price} ج.م</span>
                    </div>
                    <p className="text-gray-500 text-sm mt-1 line-clamp-2">{item.description}</p>
                  </div>
                  
                  <div className="flex justify-end mt-4">
                    <Button 
                      onClick={() => handleAdd(item)}
                      className="rounded-full shadow-lg shadow-primary/20 hover:scale-105 transition-transform"
                      size="sm"
                    >
                      <Plus className="w-4 h-4 ml-1" />
                      إضافة للسلة
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
