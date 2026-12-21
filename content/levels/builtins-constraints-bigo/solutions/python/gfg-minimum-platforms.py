"""Minimum Platforms (GeeksforGeeks)
Time: O(n log n) | Space: O(n)
"""
from __future__ import annotations


def solve(arr: list[int], dep: list[int]) -> int:
    if not arr:
        return 0
    a = sorted(arr)
    d = sorted(dep)
    i = j = 0
    needed = best = 0
    n = len(a)
    while i < n:
        if a[i] <= d[j]:
            needed += 1
            if needed > best:
                best = needed
            i += 1
        else:
            needed -= 1
            j += 1
    return best
