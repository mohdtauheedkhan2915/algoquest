"""78. Subsets (LeetCode)
Time: O(n * 2^n) | Space: O(n)
"""
from __future__ import annotations


def solve(nums: list[int]) -> list[list[int]]:
    ans: list[list[int]] = []
    path: list[int] = []

    def dfs(start: int) -> None:
        ans.append(path.copy())
        for i in range(start, len(nums)):
            path.append(nums[i])
            dfs(i + 1)
            path.pop()

    dfs(0)
    return ans
