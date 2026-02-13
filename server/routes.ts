import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // No API routes needed as requested by user (Client-side only)
  // The server exists solely to serve the static frontend bundle via Vite
  
  return httpServer;
}
