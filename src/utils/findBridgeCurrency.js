// utils/findBridgeCurrency.js

export function findBridgeCurrency(sendCurrency, receiveCurrency, pairs) {
  const from = sendCurrency.toUpperCase();
  const to = receiveCurrency.toUpperCase();

  // 1. Direct pair available — no bridge needed
  const direct = pairs.find(
    (p) =>
      p.currency_from.toUpperCase() === from &&
      p.currency_to.toUpperCase() === to
  );
  if (direct) return null;

  // 2. Build adjacency list for BFS
  const graph = {};
  pairs.forEach((p) => {
    const A = p.currency_from.toUpperCase();
    const B = p.currency_to.toUpperCase();

    if (!graph[A]) graph[A] = [];
    if (!graph[B]) graph[B] = [];

    graph[A].push(B);
    graph[B].push(A);
  });

  // 3. BFS to find shortest route
  const queue = [[from]];
  const visited = new Set([from]);

  while (queue.length > 0) {
    const path = queue.shift();
    const last = path[path.length - 1];

    // Reached target currency
    if (last === to) {
      // Path like NGN → USD → XAF → UGX
      if (path.length >= 3) return path[1]; // first hop
      return null;
    }

    for (const next of graph[last] || []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }

  return null; // No route
}
