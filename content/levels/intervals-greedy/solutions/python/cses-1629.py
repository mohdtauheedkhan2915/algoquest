"""Movie Festival (CSES 1629)
Time: O(n log n) | Space: O(n)
"""
from __future__ import annotations
import sys


def solve(movies: list[tuple[int, int]]) -> int:
    # Sort by (end, start) to maximize remaining free time
    ordered = sorted((e, s) for s, e in movies)
    kept = 0
    last_end = 0
    for e, s in ordered:
        if s >= last_end:
            kept += 1
            last_end = e
    return kept


if __name__ == "__main__":
    data = list(map(int, sys.stdin.buffer.read().split()))
    n = data[0]
    pairs = [(data[1 + 2 * i], data[2 + 2 * i]) for i in range(n)]
    print(solve(pairs))
