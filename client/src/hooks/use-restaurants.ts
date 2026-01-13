import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertRestaurant } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useRestaurants() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: restaurants, isLoading } = useQuery({
    queryKey: [api.restaurants.list.path],
    queryFn: async () => {
      const res = await fetch(api.restaurants.list.path);
      if (!res.ok) throw new Error("Failed to fetch restaurants");
      return api.restaurants.list.responses[200].parse(await res.json());
    },
  });

  const createRestaurant = useMutation({
    mutationFn: async (data: InsertRestaurant) => {
      const validated = api.restaurants.create.input.parse(data);
      const res = await fetch(api.restaurants.create.path, {
        method: api.restaurants.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });
      if (!res.ok) throw new Error("Failed to create restaurant");
      return api.restaurants.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.restaurants.list.path] });
      toast({ title: "تم", description: "تم إضافة المطعم بنجاح" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "خطأ", description: "فشل إضافة المطعم" });
    }
  });

  return { restaurants, isLoading, createRestaurant };
}

export function useRestaurant(id: number) {
  return useQuery({
    queryKey: [api.restaurants.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.restaurants.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch restaurant");
      return api.restaurants.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useMenu(restaurantId: number) {
  return useQuery({
    queryKey: [api.menu.list.path, restaurantId],
    queryFn: async () => {
      const url = buildUrl(api.menu.list.path, { id: restaurantId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch menu");
      return api.menu.list.responses[200].parse(await res.json());
    },
    enabled: !!restaurantId,
  });
}

export function useCreateMenuItem(restaurantId: number) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const validated = api.menu.create.input.parse(data);
      const url = buildUrl(api.menu.create.path, { id: restaurantId });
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
      toast({ title: "تم", description: "تم إضافة الصنف بنجاح" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "خطأ", description: "فشل إضافة الصنف" });
    }
  });
}
