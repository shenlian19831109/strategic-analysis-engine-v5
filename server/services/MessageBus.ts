/**
 * MessageBus - 多智能体系统的事件驱动消息总线
 * 
 * 采用发布-订阅模式，支持智能体间的异步通信。
 */

export interface Message {
  type: string;
  payload: Record<string, any>;
  timestamp: Date;
  sourceAgent?: string;
}

type MessageHandler = (message: Message) => Promise<void>;

export class MessageBus {
  private subscribers: Map<string, Set<MessageHandler>> = new Map();
  private messageHistory: Message[] = [];
  private maxHistorySize = 1000;

  /**
   * 发布消息
   */
  async publish(message: Message): Promise<void> {
    message.timestamp = new Date();
    
    // 保存到历史记录
    this.messageHistory.push(message);
    if (this.messageHistory.length > this.maxHistorySize) {
      this.messageHistory.shift();
    }

    // 获取该消息类型的所有订阅者
    const handlers = this.subscribers.get(message.type);
    if (handlers) {
      // 并行执行所有处理器
      await Promise.all(Array.from(handlers).map(handler => 
        handler(message).catch(error => 
          console.error(`Error in message handler for ${message.type}:`, error)
        )
      ));
    }
  }

  /**
   * 订阅消息
   */
  async subscribe(messageType: string, handler: MessageHandler): Promise<void> {
    if (!this.subscribers.has(messageType)) {
      this.subscribers.set(messageType, new Set());
    }
    this.subscribers.get(messageType)!.add(handler);
    console.log(`[MessageBus] Subscribed to ${messageType}`);
  }

  /**
   * 取消订阅
   */
  async unsubscribe(messageType: string, handler: MessageHandler): Promise<void> {
    const handlers = this.subscribers.get(messageType);
    if (handlers) {
      handlers.delete(handler);
      if (handlers.size === 0) {
        this.subscribers.delete(messageType);
      }
    }
  }

  /**
   * 获取消息历史
   */
  getMessageHistory(messageType?: string): Message[] {
    if (!messageType) {
      return [...this.messageHistory];
    }
    return this.messageHistory.filter(m => m.type === messageType);
  }

  /**
   * 清空消息历史
   */
  clearHistory(): void {
    this.messageHistory = [];
  }

  /**
   * 获取订阅者数量
   */
  getSubscriberCount(messageType: string): number {
    return this.subscribers.get(messageType)?.size ?? 0;
  }
}

// 全局 MessageBus 单例
let messageBusInstance: MessageBus | null = null;

export function getMessageBus(): MessageBus {
  if (!messageBusInstance) {
    messageBusInstance = new MessageBus();
  }
  return messageBusInstance;
}
