"""200. Number of Islands (LeetCode)
Time: O(m * n) | Space: O(m * n)
"""
from __future__ import annotations
from collections import deque


def solve(grid: list[list[str]]) -> int:
    if not grid or not grid[0]:
        return 0
    rows, cols = len(grid), len(grid[0])
    work = [row[:] for row in grid]
    islands = 0

    for r in range(rows):
        for c in range(cols):
            if work[r][c] != "1":
                continue
            islands += 1
            work[r][c] = "0"
            q: deque[tuple[int, int]] = deque([(r, c)])
            while q:
                cr, cc = q.popleft()
                for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nr, nc = cr + dr, cc + dc
                    if 0 <= nr < rows and 0 <= nc < cols and work[nr][nc] == "1":
                        work[nr][nc] = "0"
                        q.append((nr, nc))
    return islands
