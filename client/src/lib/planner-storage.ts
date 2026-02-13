import { formatDateKey } from "./date-helpers";
import { weeklyTasks } from "./tasks";
import { format, subDays } from "date-fns";
import { offersStorage } from "@/utils/offersStorage";

export interface PlannerTask {
  text: string;
  completed: boolean;
}

export interface DayPlan {
  title?: string;
  tasks: PlannerTask[];
}

export interface PlannerStorage {
  [dateKey: string]: DayPlan;
}

export const plannerStorage = {
  getStorage: (): PlannerStorage => {
    try {
      const activeOffer = offersStorage.getActiveOffer();
      if (!activeOffer) return {};
      return activeOffer.planner || {};
    } catch (e) {
      console.error("Failed to load planner", e);
      return {};
    }
  },

  getDayPlan: (date: Date): DayPlan => {
    const key = formatDateKey(date);
    const storage = plannerStorage.getStorage();
    
    if (storage[key]) {
      return storage[key];
    }

    // Fallback to weekly tasks
    const dayName = format(date, "EEEE") as keyof typeof weeklyTasks;
    const defaultTask = weeklyTasks[dayName];
    
    if (!defaultTask) return { tasks: [] };

    return {
      title: defaultTask.title,
      tasks: defaultTask.subtasks.map(t => ({ text: t, completed: false }))
    };
  },

  saveDayPlan: (date: Date, plan: DayPlan) => {
    const key = formatDateKey(date);
    const storage = plannerStorage.getStorage();
    const activeOffer = offersStorage.getActiveOffer();
    if (!activeOffer) return;

    storage[key] = plan;
    activeOffer.planner = storage;
    offersStorage.saveOffer(activeOffer);
    // Trigger storage event for cross-component sync
    window.dispatchEvent(new Event('storage'));
  },

  toggleTask: (date: Date, taskIndex: number) => {
    const plan = plannerStorage.getDayPlan(date);
    if (plan.tasks[taskIndex]) {
      plan.tasks[taskIndex].completed = !plan.tasks[taskIndex].completed;
      plannerStorage.saveDayPlan(date, plan);
    }
  },

  hasPendingTasks: (date: Date): boolean => {
    const plan = plannerStorage.getDayPlan(date);
    return plan.tasks.some(t => !t.completed);
  },

  getConsecutiveDaysCompleted: (): number => {
    const storage = plannerStorage.getStorage();
    let count = 0;
    
    for (let i = 0; i < 30; i++) {
      const date = subDays(new Date(), i);
      const key = formatDateKey(date);
      const plan = storage[key];
      
      if (plan && plan.tasks.length > 0 && plan.tasks.every(t => t.completed)) {
        count++;
      } else if (i === 0) {
        continue;
      } else {
        break;
      }
    }
    return count;
  }
};
