"""51. N-Queens (LeetCode) — Boss Fight
Time: O(n!) | Space: O(n) auxiliary
"""
from __future__ import annotations


def solve(n: int) -> list[list[str]]:
    ans: list[list[str]] = []
    cols: set[int] = set()
    diag1: set[int] = set()  # r - c
    diag2: set[int] = set()  # r + c
    queens: list[int] = []

    def dfs(r: int) -> None:
        if r == n:
            ans.append(["." * c + "Q" + "." * (n - c - 1) for c in queens])
            return
        for c in range(n):
            if c in cols or (r - c) in diag1 or (r + c) in diag2:
                continue
            cols.add(c)
            diag1.add(r - c)
            diag2.add(r + c)
            queens.append(c)
            dfs(r + 1)
            queens.pop()
            cols.remove(c)
            diag1.remove(r - c)
            diag2.remove(r + c)

    dfs(0)
    return ans
