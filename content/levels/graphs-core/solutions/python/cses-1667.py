"""Message Route (CSES 1667)
Time: O(V + E) | Space: O(V + E)
"""
from __future__ import annotations
from collections import deque
import sys


def solve(n: int, edges: list[tuple[int, int]]) -> list[int] | None:
    adj: list[list[int]] = [[] for _ in range(n + 1)]
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)

    parent = [0] * (n + 1)
    parent[1] = -1
    q: deque[int] = deque([1])
    while q:
        u = q.popleft()
        if u == n:
            break
        for v in adj[u]:
            if parent[v] == 0:
                parent[v] = u
                q.append(v)

    if parent[n] == 0:
        return None
    path: list[int] = []
    cur = n
    while cur != -1:
        path.append(cur)
        cur = parent[cur]
    path.reverse()
    return path


if __name__ == "__main__":
    data = list(map(int, sys.stdin.buffer.read().split()))
    n, m = data[0], data[1]
    es = [(data[2 + 2 * i], data[3 + 2 * i]) for i in range(m)]
    res = solve(n, es)
    if res is None:
        print("IMPOSSIBLE")
    else:
        print(len(res))
        print(*res)
