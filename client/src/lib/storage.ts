import { type InsertDailyLog, type DailyLog } from "@shared/schema";
import { offersStorage } from "@/utils/offersStorage";

export const storage = {
  getLogs: (): DailyLog[] => {
    try {
      const activeOffer = offersStorage.getActiveOffer();
      if (!activeOffer) return [];
      return activeOffer.logs || [];
    } catch (e) {
      console.error("Failed to load logs", e);
      return [];
    }
  },

  saveLog: (log: InsertDailyLog): DailyLog => {
    const activeOffer = offersStorage.getActiveOffer();
    if (!activeOffer) throw new Error("No active offer");

    const logs = storage.getLogs();
    const newLog: DailyLog = {
      ...log,
      id: Date.now(),
      createdAt: new Date(),
      linksCreated: log.linksCreated ?? 0,
      error: log.error ?? null,
      learning: log.learning ?? null,
      nextStep: log.nextStep ?? null,
    };
    
    const updatedLogs = [newLog, ...logs].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    
    activeOffer.logs = updatedLogs;
    offersStorage.saveOffer(activeOffer);
    return newLog;
  },

  clearLogs: () => {
    const activeOffer = offersStorage.getActiveOffer();
    if (activeOffer) {
      activeOffer.logs = [];
      offersStorage.saveOffer(activeOffer);
    }
  }
};
