"""739. Daily Temperatures (LeetCode)
Time: O(n) | Space: O(n)
"""
from __future__ import annotations


def solve(temperatures: list[int]) -> list[int]:
    ans = [0] * len(temperatures)
    stack: list[int] = []
    for i, temp in enumerate(temperatures):
        while stack and temp > temperatures[stack[-1]]:
            prev = stack.pop()
            ans[prev] = i - prev
        stack.append(i)
    return ans
