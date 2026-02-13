import { type InsertDailyLog, type DailyLog } from "@shared/schema";

const STORAGE_KEY = 'operator_system_logs';

export const storage = {
  getLogs: (): DailyLog[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return [];
      return JSON.parse(stored);
    } catch (e) {
      console.error("Failed to load logs", e);
      return [];
    }
  },

  saveLog: (log: InsertDailyLog): DailyLog => {
    const logs = storage.getLogs();
    const newLog: DailyLog = {
      ...log,
      id: Date.now(), // Simple ID generation
      createdAt: new Date(),
      linksCreated: log.linksCreated ?? 0,
      error: log.error ?? null,
      learning: log.learning ?? null,
      nextStep: log.nextStep ?? null,
    };
    
    // Sort by date descending
    const updatedLogs = [newLog, ...logs].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedLogs));
    return newLog;
  },

  clearLogs: () => {
    localStorage.removeItem(STORAGE_KEY);
  }
};
