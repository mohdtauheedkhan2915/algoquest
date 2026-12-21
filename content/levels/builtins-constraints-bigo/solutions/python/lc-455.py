"""455. Assign Cookies (LeetCode)
Time: O(n log n + m log m) | Space: O(n + m)
"""
from __future__ import annotations


def solve(g: list[int], s: list[int]) -> int:
    greed = sorted(g)
    cookies = sorted(s)
    i = j = 0
    while i < len(greed) and j < len(cookies):
        if cookies[j] >= greed[i]:
            i += 1
        j += 1
    return i
