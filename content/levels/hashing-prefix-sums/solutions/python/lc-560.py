"""560. Subarray Sum Equals K (LeetCode)
Time: O(n) avg | Space: O(n)
"""
from __future__ import annotations


def solve(nums: list[int], k: int) -> int:
    counts: dict[int, int] = {0: 1}
    prefix = 0
    ans = 0
    for x in nums:
        prefix += x
        ans += counts.get(prefix - k, 0)
        counts[prefix] = counts.get(prefix, 0) + 1
    return ans
