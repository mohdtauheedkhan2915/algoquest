"""Permutations (CSES 1070)
Time: O(n) | Space: O(n)
"""
from __future__ import annotations


def solve(n: int) -> list[int] | None:
    if n == 1:
        return [1]
    if n in (2, 3):
        return None
    evens = list(range(2, n + 1, 2))
    odds = list(range(1, n + 1, 2))
    return evens + odds


if __name__ == "__main__":
    res = solve(int(input().strip()))
    print("NO SOLUTION" if res is None else " ".join(map(str, res)))
