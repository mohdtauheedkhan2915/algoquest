"""417. Pacific Atlantic Water Flow (LeetCode) — Boss Gauntlet
Time: O(m * n) | Space: O(m * n)
"""
from __future__ import annotations
from collections import deque


def solve(heights: list[list[int]]) -> list[list[int]]:
    if not heights or not heights[0]:
        return []
    rows, cols = len(heights), len(heights[0])

    def bfs(starts: list[tuple[int, int]]) -> set[tuple[int, int]]:
        visited = set(starts)
        q: deque[tuple[int, int]] = deque(starts)
        while q:
            r, c = q.popleft()
            h = heights[r][c]
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if (
                    0 <= nr < rows
                    and 0 <= nc < cols
                    and (nr, nc) not in visited
                    and heights[nr][nc] >= h
                ):
                    visited.add((nr, nc))
                    q.append((nr, nc))
        return visited

    pacific_starts = [(0, c) for c in range(cols)] + [(r, 0) for r in range(rows)]
    atlantic_starts = [(rows - 1, c) for c in range(cols)] + [(r, cols - 1) for r in range(rows)]

    pac = bfs(pacific_starts)
    atl = bfs(atlantic_starts)
    return [[r, c] for r, c in sorted(pac & atl)]
