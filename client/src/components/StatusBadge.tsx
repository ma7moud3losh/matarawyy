import { cn } from "@/lib/utils";

const statusConfig = {
  pending: { label: "قيد الانتظار", class: "bg-yellow-100 text-yellow-800" },
  preparing: { label: "جاري التحضير", class: "bg-blue-100 text-blue-800" },
  delivering: { label: "جاري التوصيل", class: "bg-purple-100 text-purple-800" },
  delivered: { label: "تم التوصيل", class: "bg-green-100 text-green-800" },
  cancelled: { label: "ملغي", class: "bg-red-100 text-red-800" },
};

export function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
  
  return (
    <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-bold", config.class)}>
      {config.label}
    </span>
  );
}
