# Graphs (BFS, DFS, Topo, Dijkstra, DSU) — 1-Page Mental Model

Every graph interview question maps cleanly to one of **5 reusable templates**—identify the graph shape and edge weights in the first 30 seconds.

:::diagram logic-budget

## The 5-Template Decision Table

| Problem Clue | Reach For | Complexity |
| --- | --- | --- |
| Flood fill / connected components | Iterative DFS or `deque` BFS | O(V + E) |
| Shortest path (unweighted / multi-source) | `deque` BFS (seed all sources at `t=0`!) | O(V + E) |
| Prerequisites / dependency ordering / DAG cycle | **Kahn's Topological Sort** (indegree queue) | O(V + E) |
| Shortest path with non-negative weights | **Dijkstra** (`heapq` + stale-entry skip) | O((V + E) log V) |
| Dynamic connectivity / cycle in undirected graph | **DSU / Union-Find** (path compression + rank) | O(α(N)) ≈ O(1) |

> [!WARNING]
> **Three Classic Python Graph Bugs:**
> 1. `queue.pop(0)` instead of `deque.popleft()` turns BFS into `O(V²)`.
> 2. Recursive DFS crashes with `RecursionError` at depth `1000` on large CSES grids (`1000 × 1000` snake path!). Use an explicit `stack` or `deque`.
> 3. Missing `if d > dist[u]: continue` in Dijkstra lets stale heap entries cause TLE!
