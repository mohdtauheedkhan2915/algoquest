"""Static Range Sum Queries (CSES 1646)
Time: O(n + q) | Space: O(n)
Queries are 1-indexed inclusive pairs (a, b).
"""
from __future__ import annotations
import sys


def solve(nums: list[int], queries: list[tuple[int, int]]) -> list[int]:
    pref = [0] * (len(nums) + 1)
    for i, x in enumerate(nums, start=1):
        pref[i] = pref[i - 1] + x
    return [pref[b] - pref[a - 1] for a, b in queries]


if __name__ == "__main__":
    data = list(map(int, sys.stdin.buffer.read().split()))
    n, q = data[0], data[1]
    arr = data[2 : 2 + n]
    qs = [(data[2 + n + 2 * i], data[2 + n + 2 * i + 1]) for i in range(q)]
    sys.stdout.write("\n".join(map(str, solve(arr, qs))) + "\n")
