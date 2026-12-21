"""15. 3Sum (LeetCode)
Time: O(n^2) | Space: O(1) extra (excluding output)
"""
from __future__ import annotations


def solve(nums: list[int]) -> list[list[int]]:
    arr = sorted(nums)
    n = len(arr)
    out: list[list[int]] = []
    for i in range(n - 2):
        if arr[i] > 0:
            break
        if i > 0 and arr[i] == arr[i - 1]:
            continue
        l, r = i + 1, n - 1
        while l < r:
            total = arr[i] + arr[l] + arr[r]
            if total == 0:
                out.append([arr[i], arr[l], arr[r]])
                l += 1
                r -= 1
                while l < r and arr[l] == arr[l - 1]:
                    l += 1
                while l < r and arr[r] == arr[r + 1]:
                    r -= 1
            elif total < 0:
                l += 1
            else:
                r -= 1
    return out
