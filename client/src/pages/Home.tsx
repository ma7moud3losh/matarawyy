import { Link } from "wouter";
import { useRestaurants } from "@/hooks/use-restaurants";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Clock, Star, Utensils, Pill, ShoppingCart, LayoutGrid } from "lucide-react";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

export default function Home() {
  const { restaurants, isLoading } = useRestaurants();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const filteredRestaurants = restaurants?.filter(r => 
    selectedCategory === "all" || r.category === selectedCategory
  ).sort((a, b) => {
    // 1. Featured first
    if (a.isFeatured !== b.isFeatured) {
      return a.isFeatured ? -1 : 1;
    }
    // 2. Priority secondary (ensure we handle strings/numbers)
    const prioA = Number(a.priority) || 0;
    const prioB = Number(b.priority) || 0;
    return prioB - prioA;
  });

  const categories = [
    { id: "all", name: "الكل", icon: LayoutGrid },
    { id: "restaurant", name: "مطاعم", icon: Utensils },
    { id: "pharmacy", name: "صيدليات", icon: Pill },
    { id: "supermarket", name: "سوبر ماركت", icon: ShoppingCart },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Hero Section */}
      <section className="bg-primary px-4 py-12 md:py-20 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
            Matarawy - طلبك عندنا!
          </h1>
          <p className="text-lg md:text-xl text-orange-100 max-w-2xl mx-auto">
            أفضل المطاعم والصيدليات والسوبر ماركت في مصر بين يديك. اطلب الآن واستمتع بأسرع خدمة توصيل.
          </p>
          
          <div className="max-w-2xl mx-auto relative mt-8">
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <Input 
              className="w-full h-14 pr-10 pl-4 bg-white text-gray-900 border-0 rounded-2xl shadow-xl placeholder:text-gray-400 focus-visible:ring-0 focus-visible:ring-offset-0"
              placeholder="ابحث عن مطعم أو وجبة..." 
            />
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 -mt-8 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center justify-center gap-3 p-4 rounded-2xl shadow-sm transition-all ${
                  selectedCategory === cat.id
                    ? "bg-primary text-white scale-105 shadow-lg"
                    : "bg-white text-gray-700 hover:bg-orange-50"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-bold">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Restaurants Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-20">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">
            {selectedCategory === "all" ? "المطاعم المميزة" : categories.find(c => c.id === selectedCategory)?.name}
          </h2>
          <div className="text-primary font-medium hover:underline cursor-pointer">عرض الكل</div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 shadow-sm h-72 flex flex-col gap-4">
                <Skeleton className="w-full h-40 rounded-xl" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRestaurants?.map((restaurant, i) => (
              <motion.div
                key={restaurant.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Link href={`/restaurant/${restaurant.id}`}>
                  <Card className="group cursor-pointer overflow-hidden border-0 shadow-sm hover:shadow-xl transition-all duration-300 rounded-2xl h-full">
                    {/* Image Container */}
                    <div className="relative h-48 overflow-hidden">
                      {/* Using Unsplash for dynamic images, specific images are not provided so using the general restaurant one from notes */}
                      {/* dynamic restaurant interior */}
                      <img 
                        src={restaurant.imageUrl} 
                        alt={restaurant.name}
                        className="w-full h-full object-contain transform group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute top-4 right-4 bg-white px-2 py-1 rounded-lg text-xs font-bold shadow-md flex items-center gap-1">
                        <Clock className="w-3 h-3 text-primary" />
                        <span>30-45 دقيقة</span>
                      </div>
                    </div>
                    
                    <CardContent className="p-5">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary transition-colors">{restaurant.name}</h3>
                        <div className="flex items-center gap-1 bg-green-50 px-2 py-0.5 rounded-md">
                          <span className="text-green-700 font-bold text-sm">{restaurant.rating || "5.0"}</span>
                          <Star className="w-3 h-3 fill-green-700 text-green-700" />
                        </div>
                      </div>
                      
                      <p className="text-gray-500 text-sm line-clamp-2 mb-4">{restaurant.description || "أشهى المأكولات والمشروبات..."}</p>
                      
                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="flex items-center text-gray-400 text-sm gap-2">
                          <MapPin className="w-4 h-4" />
                          <span className="truncate max-w-[150px]">{restaurant.address}</span>
                        </div>
                        <div className="text-sm font-bold text-gray-700">
                          {Number(restaurant.deliveryPrice) === 0 ? "توصيل مجاني" : `توصيل: ${restaurant.deliveryPrice} ج.م`}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
