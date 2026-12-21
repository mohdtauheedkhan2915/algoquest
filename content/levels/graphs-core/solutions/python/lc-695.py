"""695. Max Area of Island (LeetCode)
Time: O(m * n) | Space: O(m * n)
"""
from __future__ import annotations


def solve(grid: list[list[int]]) -> int:
    if not grid or not grid[0]:
        return 0
    rows, cols = len(grid), len(grid[0])
    board = [row[:] for row in grid]
    best = 0

    for r in range(rows):
        for c in range(cols):
            if board[r][c] != 1:
                continue
            board[r][c] = 0
            stack = [(r, c)]
            area = 0
            while stack:
                cr, cc = stack.pop()
                area += 1
                for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nr, nc = cr + dr, cc + dc
                    if 0 <= nr < rows and 0 <= nc < cols and board[nr][nc] == 1:
                        board[nr][nc] = 0
                        stack.append((nr, nc))
            if area > best:
                best = area
    return best
