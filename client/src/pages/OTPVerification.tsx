import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";

export default function OTPVerification() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleSendOTP = async () => {
    setIsSending(true);
    try {
      await apiRequest("POST", "/api/otp/send");
      toast({ title: "تم إرسال الكود", description: "يرجى التحقق من رسائل SMS على هاتفك" });
    } catch (error) {
      toast({ variant: "destructive", title: "خطأ", description: "فشل إرسال كود التحقق" });
    } finally {
      setIsSending(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await apiRequest("POST", "/api/otp/verify", { code });
      toast({ title: "تم بنجاح", description: "تم تفعيل حسابك بنجاح" });
      setLocation("/");
    } catch (error) {
      toast({ variant: "destructive", title: "خطأ", description: "كود التحقق غير صحيح" });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="max-w-md w-full border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center text-primary">تفعيل الحساب</CardTitle>
          <p className="text-center text-gray-500 mt-2">
            تم إرسال كود التحقق إلى رقم هاتفك <br />
            <span className="font-bold text-gray-900">{user.phone}</span>
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleVerify} className="space-y-6">
            <div className="space-y-2">
              <Input
                type="text"
                placeholder="أدخل كود التحقق (6 أرقام)"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="text-center text-2xl tracking-[1em] h-14"
                maxLength={6}
                required
              />
            </div>
            <Button type="submit" className="w-full h-12 text-lg font-bold" disabled={isLoading}>
              {isLoading ? "جاري التحقق..." : "تأكيد الكود"}
            </Button>
            <div className="text-center">
              <Button
                type="button"
                variant="ghost"
                onClick={handleSendOTP}
                disabled={isSending}
                className="text-primary hover:text-primary/80"
              >
                {isSending ? "جاري الإرسال..." : "إعادة إرسال الكود"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
