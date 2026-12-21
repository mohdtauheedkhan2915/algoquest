"""1046. Last Stone Weight (LeetCode)
Time: O(n log n) | Space: O(n)
"""
from __future__ import annotations
import heapq


def solve(stones: list[int]) -> int:
    max_heap = [-s for s in stones]
    heapq.heapify(max_heap)
    while len(max_heap) > 1:
        y = -heapq.heappop(max_heap)
        x = -heapq.heappop(max_heap)
        if y != x:
            heapq.heappush(max_heap, -(y - x))
    return -max_heap[0] if max_heap else 0
