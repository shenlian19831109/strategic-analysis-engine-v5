/**
 * WebSocket Client for Real-time Progress Updates
 * 
 * Manages WebSocket connections for real-time agent progress streaming
 */

export type ProgressUpdateCallback = (data: ProgressUpdate) => void;
export type ConnectionStatusCallback = (status: 'connected' | 'disconnected' | 'error') => void;

export interface ProgressUpdate {
  taskId: string;
  agentId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  message?: string;
  timestamp: number;
}

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private messageHandlers: Map<string, ProgressUpdateCallback> = new Map();
  private statusCallbacks: ConnectionStatusCallback[] = [];
  private messageQueue: any[] = [];
  private isConnecting = false;

  constructor(url?: string) {
    // Determine WebSocket URL based on current location
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    this.url = url || `${protocol}//${host}/api/ws`;
  }

  /**
   * Connect to WebSocket server
   */
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        resolve();
        return;
      }

      if (this.isConnecting) {
        // Wait for current connection attempt
        const checkConnection = setInterval(() => {
          if (this.ws?.readyState === WebSocket.OPEN) {
            clearInterval(checkConnection);
            resolve();
          }
        }, 100);
        return;
      }

      this.isConnecting = true;

      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          console.log('[WebSocket] Connected');
          this.reconnectAttempts = 0;
          this.isConnecting = false;
          this.notifyStatusChange('connected');
          this.flushMessageQueue();
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            this.handleMessage(data);
          } catch (error) {
            console.error('[WebSocket] Failed to parse message:', error);
          }
        };

        this.ws.onerror = (error) => {
          console.error('[WebSocket] Error:', error);
          this.notifyStatusChange('error');
          this.isConnecting = false;
          reject(error);
        };

        this.ws.onclose = () => {
          console.log('[WebSocket] Disconnected');
          this.notifyStatusChange('disconnected');
          this.isConnecting = false;
          this.attemptReconnect();
        };
      } catch (error) {
        this.isConnecting = false;
        reject(error);
      }
    });
  }

  /**
   * Subscribe to progress updates for a specific task
   */
  subscribeToProgress(taskId: string, callback: ProgressUpdateCallback): () => void {
    const key = `progress:${taskId}`;
    this.messageHandlers.set(key, callback);

    // Return unsubscribe function
    return () => {
      this.messageHandlers.delete(key);
    };
  }

  /**
   * Subscribe to connection status changes
   */
  onStatusChange(callback: ConnectionStatusCallback): () => void {
    this.statusCallbacks.push(callback);

    // Return unsubscribe function
    return () => {
      this.statusCallbacks = this.statusCallbacks.filter((cb) => cb !== callback);
    };
  }

  /**
   * Send a message through WebSocket
   */
  send(data: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      // Queue message if not connected
      this.messageQueue.push(data);
      console.warn('[WebSocket] Not connected, queuing message');

      // Try to connect if not already connecting
      if (!this.isConnecting) {
        this.connect().catch((error) => {
          console.error('[WebSocket] Failed to reconnect:', error);
        });
      }
    }
  }

  /**
   * Request progress updates for a task
   */
  requestProgressUpdate(taskId: string): void {
    this.send({
      type: 'subscribe_progress',
      taskId,
    });
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  /**
   * Get current connection status
   */
  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  /**
   * Private: Handle incoming messages
   */
  private handleMessage(data: any): void {
    if (data.type === 'progress_update') {
      const key = `progress:${data.taskId}`;
      const callback = this.messageHandlers.get(key);

      if (callback) {
        callback(data as ProgressUpdate);
      } else {
        // Broadcast to all handlers if no specific one
        this.messageHandlers.forEach((cb) => {
          cb(data as ProgressUpdate);
        });
      }
    }
  }

  /**
   * Private: Notify status change to all listeners
   */
  private notifyStatusChange(status: 'connected' | 'disconnected' | 'error'): void {
    this.statusCallbacks.forEach((callback) => {
      callback(status);
    });
  }

  /**
   * Private: Attempt to reconnect with exponential backoff
   */
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[WebSocket] Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

    console.log(
      `[WebSocket] Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`
    );

    setTimeout(() => {
      this.connect().catch((error) => {
        console.error('[WebSocket] Reconnection failed:', error);
      });
    }, delay);
  }

  /**
   * Private: Flush queued messages
   */
  private flushMessageQueue(): void {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift();
      this.send(message);
    }
  }
}

// Singleton instance
let wsClientInstance: WebSocketClient | null = null;

export function getWebSocketClient(): WebSocketClient {
  if (!wsClientInstance) {
    wsClientInstance = new WebSocketClient();
  }
  return wsClientInstance;
}
