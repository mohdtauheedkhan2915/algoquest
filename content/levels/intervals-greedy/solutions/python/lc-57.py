"""57. Insert Interval (LeetCode)
Time: O(n) | Space: O(n)
"""
from __future__ import annotations


def solve(intervals: list[list[int]], newInterval: list[int]) -> list[list[int]]:
    res: list[list[int]] = []
    n = len(intervals)
    i = 0
    ns, ne = newInterval[0], newInterval[1]

    while i < n and intervals[i][1] < ns:
        res.append([intervals[i][0], intervals[i][1]])
        i += 1

    while i < n and intervals[i][0] <= ne:
        ns = min(ns, intervals[i][0])
        ne = max(ne, intervals[i][1])
        i += 1
    res.append([ns, ne])

    while i < n:
        res.append([intervals[i][0], intervals[i][1]])
        i += 1
    return res
