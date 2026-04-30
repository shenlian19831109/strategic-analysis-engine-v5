import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import type { Server as HTTPServer } from "http";
import { WebSocketServer } from "ws";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  
  // Configure WebSocket server
  const wss = new WebSocketServer({ server, path: '/api/ws' });
  
  const wsClients = new Map<string, Set<any>>();
  
  wss.on('connection', (ws: any) => {
    console.log('[WebSocket] New client connected');
    let taskId: string | null = null;
    
    ws.on('message', (data: any) => {
      try {
        const message = JSON.parse(data.toString());
        if (message.type === 'subscribe' && message.taskId) {
          taskId = message.taskId as string;
          if (!wsClients.has(taskId)) {
            wsClients.set(taskId, new Set());
          }
          wsClients.get(taskId)!.add(ws);
          console.log(`[WebSocket] Client subscribed to task ${taskId}`);
        }
      } catch (error) {
        console.error('[WebSocket] Failed to parse message:', error);
      }
    });
    
    ws.on('close', () => {
      console.log('[WebSocket] Client disconnected');
      if (taskId) {
        const clients = wsClients.get(taskId);
        if (clients) {
          clients.delete(ws);
          if (clients.size === 0) {
            wsClients.delete(taskId);
          }
        }
      }
    });
    
    ws.on('error', (error: any) => {
      console.error('[WebSocket] Error:', error);
    });
  });
  
  // Expose broadcast function globally for progress updates
  (global as any).broadcastProgress = (taskId: string | null, update: any) => {
    if (taskId) {
      const clients = wsClients.get(taskId);
      if (clients) {
        clients.forEach((client: any) => {
          if (client.readyState === 1) { // WebSocket.OPEN
            client.send(JSON.stringify(update));
          }
        });
      }
    }
  };
  
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  registerStorageProxy(app);
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server as HTTPServer);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
    console.log(`WebSocket server listening on wss://localhost:${port}/api/ws`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
