"""Restaurant Customers (CSES 1619)
Time: O(n log n) | Space: O(n)
"""
from __future__ import annotations
import sys


def solve(intervals: list[tuple[int, int]]) -> int:
    events: list[tuple[int, int]] = []
    for start, end in intervals:
        events.append((start, 1))
        events.append((end, -1))
    # Tuples sort departures (-1) before arrivals (+1) on equal timestamps
    events.sort()
    cur = best = 0
    for _, delta in events:
        cur += delta
        if cur > best:
            best = cur
    return best


if __name__ == "__main__":
    data = list(map(int, sys.stdin.buffer.read().split()))
    n = data[0]
    pairs = [(data[1 + 2 * i], data[2 + 2 * i]) for i in range(n)]
    print(solve(pairs))
