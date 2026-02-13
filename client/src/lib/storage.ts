import { type InsertDailyLog, type DailyLog } from "@shared/schema";
import { offersStorage } from "@/utils/offersStorage";

export const storage = {
  getLogs: (offerId?: string): DailyLog[] => {
    try {
      const activeOffer = offerId ? offersStorage.getOffers()[offerId] : offersStorage.getActiveOffer();
      if (!activeOffer) return [];
      return activeOffer.logs || [];
    } catch (e) {
      console.error("Failed to load logs", e);
      return [];
    }
  },

  saveLog: (log: InsertDailyLog): DailyLog => {
    const offerIdStr = `offer_${log.offerId}`;
    const targetOffer = offersStorage.getOffers()[offerIdStr];
    if (!targetOffer) throw new Error("Target offer not found");

    const logs = targetOffer.logs || [];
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
    
    targetOffer.logs = updatedLogs;
    offersStorage.saveOffer(targetOffer);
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
