"""974. Subarray Sums Divisible by K (LeetCode)
Time: O(n) | Space: O(k)
"""
from __future__ import annotations


def solve(nums: list[int], k: int) -> int:
    freq = [0] * k
    freq[0] = 1
    prefix = 0
    ans = 0
    for x in nums:
        prefix += x
        rem = prefix % k
        ans += freq[rem]
        freq[rem] += 1
    return ans
