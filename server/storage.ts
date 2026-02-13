import { type DailyLog, type InsertDailyLog } from "@shared/schema";

export interface IStorage {
  // We keep the interface simple since we aren't using the backend for data
  // but the server needs to compile.
  getUser(id: string): Promise<any>;
  getUserByUsername(username: string): Promise<any>;
  createUser(user: any): Promise<any>;
}

export class MemStorage implements IStorage {
  private users: Map<string, any>;

  constructor() {
    this.users = new Map();
  }

  async getUser(id: string): Promise<any> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<any> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: any): Promise<any> {
    const id = "1";
    const user = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }
}

export const storage = new MemStorage();
