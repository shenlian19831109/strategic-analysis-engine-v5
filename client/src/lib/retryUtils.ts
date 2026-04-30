/**
 * Retry Utilities with Exponential Backoff
 * 
 * Provides robust error recovery mechanisms for API calls
 */

export interface RetryOptions {
  maxAttempts?: number;
  initialDelayMs?: number;
  maxDelayMs?: number;
  backoffMultiplier?: number;
  shouldRetry?: (error: any) => boolean;
}

const DEFAULT_OPTIONS: Required<RetryOptions> = {
  maxAttempts: 3,
  initialDelayMs: 1000,
  maxDelayMs: 30000,
  backoffMultiplier: 2,
  shouldRetry: (error: any) => {
    // Retry on network errors and 5xx server errors
    if (error?.status === 500 || error?.status === 502 || error?.status === 503) {
      return true;
    }
    if (error?.message?.includes('Network') || error?.message?.includes('timeout')) {
      return true;
    }
    return false;
  },
};

/**
 * Execute a function with exponential backoff retry logic
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const config = { ...DEFAULT_OPTIONS, ...options };
  let lastError: any;
  let delay = config.initialDelayMs;

  for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      // Don't retry if we've exhausted attempts or shouldn't retry this error
      if (attempt === config.maxAttempts || !config.shouldRetry(error)) {
        throw error;
      }

      // Calculate delay with exponential backoff
      const jitter = Math.random() * 0.1 * delay; // Add 10% jitter
      const nextDelay = Math.min(delay * config.backoffMultiplier + jitter, config.maxDelayMs);

      console.warn(
        `[Retry] Attempt ${attempt} failed, retrying in ${Math.round(nextDelay)}ms...`,
        error
      );

      // Wait before retrying
      await new Promise((resolve) => setTimeout(resolve, nextDelay));
      delay = nextDelay;
    }
  }

  throw lastError;
}

/**
 * Execute a function with simple retry logic (no backoff)
 */
export async function retrySimple<T>(
  fn: () => Promise<T>,
  maxAttempts: number = 3
): Promise<T> {
  let lastError: any;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt === maxAttempts) {
        throw error;
      }

      console.warn(`[Retry] Attempt ${attempt} failed, retrying...`, error);
      // Wait 500ms between retries
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  throw lastError;
}

/**
 * Circuit breaker pattern for API calls
 */
export class CircuitBreaker {
  private failureCount = 0;
  private lastFailureTime = 0;
  private state: 'closed' | 'open' | 'half-open' = 'closed';

  constructor(
    private failureThreshold: number = 5,
    private resetTimeoutMs: number = 60000
  ) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === 'open') {
      if (Date.now() - this.lastFailureTime > this.resetTimeoutMs) {
        this.state = 'half-open';
        console.log('[CircuitBreaker] Transitioning to half-open state');
      } else {
        throw new Error('Circuit breaker is open');
      }
    }

    try {
      const result = await fn();

      if (this.state === 'half-open') {
        this.state = 'closed';
        this.failureCount = 0;
        console.log('[CircuitBreaker] Circuit closed, resuming normal operation');
      }

      return result;
    } catch (error) {
      this.failureCount++;
      this.lastFailureTime = Date.now();

      if (this.failureCount >= this.failureThreshold) {
        this.state = 'open';
        console.error(
          `[CircuitBreaker] Circuit opened after ${this.failureCount} failures`
        );
      }

      throw error;
    }
  }

  getState() {
    return {
      state: this.state,
      failureCount: this.failureCount,
      lastFailureTime: this.lastFailureTime,
    };
  }

  reset() {
    this.failureCount = 0;
    this.state = 'closed';
    this.lastFailureTime = 0;
  }
}
