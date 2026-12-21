"""46. Permutations (LeetCode)
Time: O(n * n!) | Space: O(n)
"""
from __future__ import annotations


def solve(nums: list[int]) -> list[list[int]]:
    n = len(nums)
    ans: list[list[int]] = []
    path: list[int] = []
    used = [False] * n

    def dfs() -> None:
        if len(path) == n:
            ans.append(path.copy())
            return
        for i in range(n):
            if used[i]:
                continue
            used[i] = True
            path.append(nums[i])
            dfs()
            path.pop()
            used[i] = False

    dfs()
    return ans
