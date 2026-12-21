"""416. Partition Equal Subset Sum (LeetCode)
Time: O(n * target) | Space: O(target)
"""
from __future__ import annotations


def solve(nums: list[int]) -> bool:
    total = sum(nums)
    if total % 2 == 1:
        return False
    target = total // 2
    dp = [False] * (target + 1)
    dp[0] = True
    for x in nums:
        for s in range(target, x - 1, -1):
            if dp[s - x]:
                dp[s] = True
        if dp[target]:
            return True
    return dp[target]
