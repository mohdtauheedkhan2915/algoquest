"""Tasks and Deadlines (CSES 1630) — Boss Fight
Time: O(n log n) | Space: O(n) for sorted copy
"""
from __future__ import annotations
import sys


def solve(tasks: list[tuple[int, int]]) -> int:
    ordered = sorted(tasks, key=lambda t: t[0])
    cur_time = 0
    reward = 0
    for duration, deadline in ordered:
        cur_time += duration
        reward += deadline - cur_time
    return reward


if __name__ == "__main__":
    data = list(map(int, sys.stdin.buffer.read().split()))
    n = data[0]
    pairs = [(data[1 + 2 * i], data[2 + 2 * i]) for i in range(n)]
    print(solve(pairs))
