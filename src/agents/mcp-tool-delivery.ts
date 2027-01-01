import { AsyncLocalStorage } from "node:async_hooks";

type Delivery = "not_sent" | "unknown";
type Call = { posts: number };
const calls = new AsyncLocalStorage<Call>();
const deliveries = new WeakMap<Error, { call: Call; delivery: Delivery }>();

export function withMcpToolDelivery<T>(run: () => T): T {
  return calls.run({ posts: 0 }, run);
}

export function beginMcpToolPost() {
  const call = calls.getStore();
  if (!call) {
    return;
  }
  call.posts++;
  return (error: Error, delivery: Delivery) => deliveries.set(error, { call, delivery });
}

export function readMcpToolDelivery(error: unknown) {
  const evidence = error instanceof Error ? deliveries.get(error) : undefined;
  return evidence && (evidence.call.posts === 1 ? evidence.delivery : "unknown");
}

export function copyMcpToolDelivery(error: unknown, target: Error) {
  const delivery = error instanceof Error ? deliveries.get(error) : undefined;
  if (delivery) {
    deliveries.set(target, delivery);
  }
}
