"""973. K Closest Points to Origin (LeetCode)
Time: O(n log k) | Space: O(k)
"""
from __future__ import annotations
import heapq


def solve(points: list[list[int]], k: int) -> list[list[int]]:
    max_heap: list[tuple[int, int, int]] = []
    for x, y in points:
        neg_dist = -(x * x + y * y)
        if len(max_heap) < k:
            heapq.heappush(max_heap, (neg_dist, x, y))
        elif neg_dist > max_heap[0][0]:
            heapq.heappushpop(max_heap, (neg_dist, x, y))
    return [[x, y] for _, x, y in max_heap]
