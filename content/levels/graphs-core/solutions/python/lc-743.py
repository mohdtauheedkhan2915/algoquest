"""743. Network Delay Time (LeetCode)
Time: O((V + E) log V) | Space: O(V + E)
"""
from __future__ import annotations
import heapq


def solve(times: list[list[int]], n: int, k: int) -> int:
    adj: list[list[tuple[int, int]]] = [[] for _ in range(n + 1)]
    for u, v, w in times:
        adj[u].append((v, w))

    inf = float("inf")
    dist = [inf] * (n + 1)
    dist[k] = 0.0
    pq: list[tuple[float, int]] = [(0.0, k)]

    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            nd = d + w
            if nd < dist[v]:
                dist[v] = nd
                heapq.heappush(pq, (nd, v))

    ans = max(dist[1:])
    return -1 if ans == inf else int(ans)
