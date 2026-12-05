import type { AppEvents, IEventBus } from '../contracts/events.contract';

type EventHandler<K extends keyof AppEvents> = (payload: AppEvents[K]) => void;

class TypedEventBus implements IEventBus {
  private listeners = new Map<keyof AppEvents, Set<Function>>();
  private lastPayloads = new Map<keyof AppEvents, unknown>();

  emit<K extends keyof AppEvents>(event: K, payload: AppEvents[K]): void {
    this.lastPayloads.set(event, payload);
    const handlers = this.listeners.get(event);
    if (handlers) {
      handlers.forEach((handler) => {
        (handler as EventHandler<K>)(payload);
      });
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(event, { detail: payload }));
    }
  }

  on<K extends keyof AppEvents>(event: K, handler: EventHandler<K>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    const handlers = this.listeners.get(event)!;
    handlers.add(handler);

    return () => {
      handlers.delete(handler);
      if (handlers.size === 0) {
        this.listeners.delete(event);
      }
    };
  }

  getLast<K extends keyof AppEvents>(event: K): AppEvents[K] | undefined {
    return this.lastPayloads.get(event) as AppEvents[K] | undefined;
  }
}

const globalScope = globalThis as typeof globalThis & {
  __EL_REY_EVENT_BUS__?: IEventBus;
};

export const eventBus: IEventBus =
  globalScope.__EL_REY_EVENT_BUS__ ?? (globalScope.__EL_REY_EVENT_BUS__ = new TypedEventBus());
