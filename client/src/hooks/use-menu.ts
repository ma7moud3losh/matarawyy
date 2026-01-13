import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertMenuItem } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useMenu(restaurantId: number) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: menuItems, isLoading } = useQuery({
    queryKey: [api.menu.list.path, restaurantId],
    queryFn: async () => {
      const url = buildUrl(api.menu.list.path, { id: restaurantId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch menu");
      return api.menu.list.responses[200].parse(await res.json());
    },
    enabled: !!restaurantId,
  });

  const createMenuItem = useMutation({
    mutationFn: async (data: Omit<InsertMenuItem, "restaurantId">) => {
      const url = buildUrl(api.menu.create.path, { id: restaurantId });
      const validated = api.menu.create.input.parse(data);
      const res = await fetch(url, {
        method: api.menu.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      if (!res.ok) throw new Error("Failed to create menu item");
      return api.menu.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.menu.list.path, restaurantId] });
      toast({ title: "تم", description: "تم إضافة الوجبة بنجاح" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "خطأ", description: "فشل إضافة الوجبة" });
    }
  });

  return { menuItems, isLoading, createMenuItem };
}
