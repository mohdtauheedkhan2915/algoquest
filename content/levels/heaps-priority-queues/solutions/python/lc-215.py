"""215. Kth Largest Element in an Array (LeetCode)
Time: O(n log k) | Space: O(k)
"""
from __future__ import annotations
import heapq


def solve(nums: list[int], k: int) -> int:
    heap = nums[:k]
    heapq.heapify(heap)
    for x in nums[k:]:
        if x > heap[0]:
            heapq.heappushpop(heap, x)
    return heap[0]
