"""1091. Shortest Path in Binary Matrix (LeetCode)
Time: O(n^2) | Space: O(n^2)
"""
from __future__ import annotations
from collections import deque


def solve(grid: list[list[int]]) -> int:
    n = len(grid)
    if n == 0 or grid[0][0] != 0 or grid[n - 1][n - 1] != 0:
        return -1
    if n == 1:
        return 1

    board = [row[:] for row in grid]
    board[0][0] = 1
    q: deque[tuple[int, int, int]] = deque([(0, 0, 1)])
    dirs = (
        (-1, -1), (-1, 0), (-1, 1),
        (0, -1),           (0, 1),
        (1, -1),  (1, 0),  (1, 1),
    )

    while q:
        r, c, dist = q.popleft()
        for dr, dc in dirs:
            nr, nc = r + dr, c + dc
            if 0 <= nr < n and 0 <= nc < n and board[nr][nc] == 0:
                if nr == n - 1 and nc == n - 1:
                    return dist + 1
                board[nr][nc] = 1
                q.append((nr, nc, dist + 1))
    return -1
