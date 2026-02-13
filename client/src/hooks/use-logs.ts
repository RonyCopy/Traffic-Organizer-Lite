import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { storage } from "@/lib/storage";
import { type InsertDailyLog, type DailyLog } from "@shared/schema";
import { useActiveOffer } from "./useActiveOffer";

export function useLogs() {
  const activeOffer = useActiveOffer();
  return useQuery({
    queryKey: ["logs", activeOffer?.id],
    queryFn: async () => {
      if (!activeOffer) return [];
      // Simulate async delay for realism
      await new Promise(resolve => setTimeout(resolve, 300));
      return storage.getLogs(activeOffer.id);
    },
    enabled: !!activeOffer,
  });
}

export function useCreateLog() {
  const queryClient = useQueryClient();
  const activeOffer = useActiveOffer();
  return useMutation({
    mutationFn: async (data: InsertDailyLog) => {
      if (!activeOffer) throw new Error("No active offer");
      await new Promise(resolve => setTimeout(resolve, 500));
      return storage.saveLog({ ...data, offerId: parseInt(activeOffer.id.replace('offer_', '')) });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["logs", activeOffer?.id] });
    },
  });
}
