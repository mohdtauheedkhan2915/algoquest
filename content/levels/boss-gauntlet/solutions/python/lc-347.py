"""347. Top K Frequent Elements (LeetCode) — Boss Gauntlet
Time: O(n) | Space: O(n)
"""
from __future__ import annotations
from collections import Counter


def solve(nums: list[int], k: int) -> list[int]:
    counts = Counter(nums)
    buckets: list[list[int]] = [[] for _ in range(len(nums) + 1)]
    for val, freq in counts.items():
        buckets[freq].append(val)

    res: list[int] = []
    for freq in range(len(nums), 0, -1):
        for val in buckets[freq]:
            res.append(val)
            if len(res) == k:
                return res
    return res
