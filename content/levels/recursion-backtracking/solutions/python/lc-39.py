"""39. Combination Sum (LeetCode)
Time: O(N^(T/M)) | Space: O(T/M)
"""
from __future__ import annotations


def solve(candidates: list[int], target: int) -> list[list[int]]:
    arr = sorted(candidates)
    ans: list[list[int]] = []
    path: list[int] = []

    def dfs(start: int, rem: int) -> None:
        if rem == 0:
            ans.append(path.copy())
            return
        for i in range(start, len(arr)):
            val = arr[i]
            if val > rem:
                break
            path.append(val)
            dfs(i, rem - val)
            path.pop()

    dfs(0, target)
    return ans
