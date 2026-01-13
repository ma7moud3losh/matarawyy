import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { ShoppingBag, LogOut, User, Store, Bike, ListOrdered } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const [location] = useLocation();

  // Use a state to force re-renders when localStorage changes (though useCart should handle it)
  // The cartCount is already derived from items, so it will update when items update.
  const cartCount = items.reduce((a, b) => a + b.quantity, 0);

  // Don't show navbar on login page
  if (location === "/auth") return null;

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <div className="bg-primary w-8 h-8 rounded-lg flex items-center justify-center transform -rotate-3">
                <span className="text-white font-bold text-xl">M</span>
              </div>
              <span className="text-2xl font-bold text-primary tracking-tight">Matarawy</span>
            </Link>

            {user && (
              <>
                <div className="hidden md:flex gap-6 text-sm font-medium text-gray-600">
                  <Link href="/" className="hover:text-primary transition-colors">الرئيسية</Link>
                  {user.role === 'customer' && (
                    <Link href="/orders" className="hover:text-primary transition-colors">طلباتي</Link>
                  )}
                  {user.role === 'restaurant_admin' && (
                    <Link href="/admin" className="hover:text-primary transition-colors">لوحة المطعم</Link>
                  )}
                  {user.role === 'delivery_admin' && (
                    <Link href="/delivery" className="hover:text-primary transition-colors">لوحة التوصيل</Link>
                  )}
                  {user.role === 'super_admin' && (
                    <Link href="/super-admin" className="hover:text-primary transition-colors">لوحة النظام</Link>
                  )}
                </div>
                
                {/* Mobile Menu Links */}
                <div className="md:hidden flex gap-4 text-xs font-bold text-gray-600 border-r pr-4 mr-2">
                  {user.role === 'customer' && (
                    <Link href="/orders" className="hover:text-primary transition-colors">طلباتي</Link>
                  )}
                  {user.role === 'restaurant_admin' && (
                    <Link href="/admin" className="hover:text-primary transition-colors">لوحة المطعم</Link>
                  )}
                  {user.role === 'delivery_admin' && (
                    <Link href="/delivery" className="hover:text-primary transition-colors">لوحة التوصيل</Link>
                  )}
                  {user.role === 'super_admin' && (
                    <Link href="/super-admin" className="hover:text-primary transition-colors">لوحة النظام</Link>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                {user.role === 'customer' && (
                  <Link href="/checkout">
                    <Button variant="ghost" size="icon" className="relative hover:bg-orange-50 hover:text-primary">
                      <ShoppingBag className="h-5 w-5" />
                      {cartCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center border-2 border-white animate-in zoom-in duration-300">
                          {cartCount}
                        </span>
                      )}
                    </Button>
                  </Link>
                )}
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-2 px-2 hover:bg-orange-50 hover:text-primary">
                      <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center text-primary font-bold">
                        {user.name[0]}
                      </div>
                      <span className="hidden sm:block text-sm font-medium">{user.name}</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => logout()}>
                      <LogOut className="h-4 w-4" />
                      تسجيل الخروج
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Link href="/auth">
                <Button className="font-bold">تسجيل الدخول</Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
