"""703. Kth Largest Element in a Stream (LeetCode)
Time: O(log k) per add | Space: O(k)
"""
from __future__ import annotations
import heapq


class KthLargest:
    def __init__(self, k: int, nums: list[int]) -> None:
        self.k = k
        self.heap = list(nums)
        heapq.heapify(self.heap)
        while len(self.heap) > k:
            heapq.heappop(self.heap)

    def add(self, val: int) -> int:
        if len(self.heap) < self.k:
            heapq.heappush(self.heap, val)
        elif val > self.heap[0]:
            heapq.heappushpop(self.heap, val)
        return self.heap[0]


def solve(k: int, nums: list[int], adds: list[int]) -> list[int]:
    tracker = KthLargest(k, nums)
    return [tracker.add(v) for v in adds]
