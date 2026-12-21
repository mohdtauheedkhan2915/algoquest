"""Counting Rooms (CSES 1192)
Time: O(m * n) | Space: O(m * n) — iterative stack avoids RecursionError on 1000x1000 grids
"""
from __future__ import annotations
import sys


def solve(grid: list[str]) -> int:
    if not grid or not grid[0]:
        return 0
    rows, cols = len(grid), len(grid[0])
    board = [list(row) for row in grid]
    rooms = 0

    for r in range(rows):
        for c in range(cols):
            if board[r][c] != ".":
                continue
            rooms += 1
            board[r][c] = "#"
            stack = [(r, c)]
            while stack:
                cr, cc = stack.pop()
                if cr > 0 and board[cr - 1][cc] == ".":
                    board[cr - 1][cc] = "#"
                    stack.append((cr - 1, cc))
                if cr + 1 < rows and board[cr + 1][cc] == ".":
                    board[cr + 1][cc] = "#"
                    stack.append((cr + 1, cc))
                if cc > 0 and board[cr][cc - 1] == ".":
                    board[cr][cc - 1] = "#"
                    stack.append((cr, cc - 1))
                if cc + 1 < cols and board[cr][cc + 1] == ".":
                    board[cr][cc + 1] = "#"
                    stack.append((cr, cc + 1))
    return rooms


if __name__ == "__main__":
    lines = sys.stdin.read().split()
    n = int(lines[0])
    print(solve(lines[2 : 2 + n]))
