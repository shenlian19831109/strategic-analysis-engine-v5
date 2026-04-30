/**
 * WebSocket Server for Real-time Progress Updates
 * 
 * Manages WebSocket connections and broadcasts progress updates
 */

import { Express } from 'express';
import { WebSocketServer } from 'ws';
import { createServer } from 'http';

export interface ProgressUpdate {
  type: 'progress_update';
  taskId: string;
  agentId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  message?: string;
  timestamp: number;
}

class WebSocketManager {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, Set<any>> = new Map(); // taskId -> Set of WebSocket clients

  /**
   * Initialize WebSocket server
   */
  initialize(app: Express, port: number = 3000): void {
    try {
      const server = createServer(app);

      this.wss = new WebSocketServer({ server });

      this.wss.on('connection', (ws: any) => {
        console.log('[WebSocket] New client connected');

        ws.on('message', (data: any) => {
          try {
            const message = JSON.parse(data.toString());
            this.handleMessage(ws, message);
          } catch (error) {
            console.error('[WebSocket] Failed to parse message:', error);
          }
        });

        ws.on('close', () => {
          console.log('[WebSocket] Client disconnected');
          this.removeClient(ws);
        });

        ws.on('error', (error: any) => {
          console.error('[WebSocket] Error:', error);
        });
      });

      server.listen(port, () => {
        console.log(`[WebSocket] Server listening on port ${port}`);
      });
    } catch (error) {
      console.error('[WebSocket] Failed to initialize:', error);
    }
  }

  /**
   * Handle incoming WebSocket messages
   */
  private handleMessage(ws: any, message: Record<string, any>): void {
    if (message.type === 'subscribe_progress') {
      const taskId = message.taskId as string;

      if (!this.clients.has(taskId)) {
        this.clients.set(taskId, new Set());
      }

      this.clients.get(taskId)!.add(ws);
      console.log(`[WebSocket] Client subscribed to task: ${taskId}`);

      // Send confirmation
      ws.send(
        JSON.stringify({
          type: 'subscribed',
          taskId,
        })
      );
    }
  }

  /**
   * Broadcast progress update to all clients for a task
   */
  broadcastProgressUpdate(update: ProgressUpdate): void {
    const clients = this.clients.get(update.taskId);

    if (clients && clients.size > 0) {
      const message = JSON.stringify(update);

      clients.forEach((client) => {
        if (client.readyState === 1) {
          // WebSocket.OPEN
          client.send(message);
        }
      });

      console.log(
        `[WebSocket] Broadcast to ${clients.size} clients for task ${update.taskId}`
      );
    }
  }

  /**
   * Remove client from all subscriptions
   */
  private removeClient(ws: any): void {
    this.clients.forEach((clients: Set<any>, taskId: string) => {
      clients.delete(ws);

      if (clients.size === 0) {
        this.clients.delete(taskId);
      }
    });
  }

  /**
   * Get number of connected clients for a task
   */
  getClientCount(taskId: string): number {
    return this.clients.get(taskId)?.size || 0;
  }

  /**
   * Shutdown WebSocket server
   */
  shutdown(): void {
    if (this.wss) {
      this.wss.close(() => {
        console.log('[WebSocket] Server shut down');
      });
    }
  }
}

// Singleton instance
let wsManagerInstance: WebSocketManager | null = null;

export function getWebSocketManager(): WebSocketManager {
  if (!wsManagerInstance) {
    wsManagerInstance = new WebSocketManager();
  }
  return wsManagerInstance;
}
