import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { storage } from "@/lib/storage";
import { type InsertDailyLog, type DailyLog } from "@shared/schema";

export function useLogs() {
  return useQuery({
    queryKey: ["logs"],
    queryFn: async () => {
      // Simulate async delay for realism
      await new Promise(resolve => setTimeout(resolve, 300));
      return storage.getLogs();
    },
  });
}

export function useCreateLog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertDailyLog) => {
      await new Promise(resolve => setTimeout(resolve, 500));
      return storage.saveLog(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["logs"] });
    },
  });
}
