"""295. Find Median from Data Stream (LeetCode) — Boss Fight
Time: O(log n) addNum, O(1) findMedian | Space: O(n)
"""
from __future__ import annotations
import heapq


class MedianFinder:
    def __init__(self) -> None:
        self.low: list[int] = []   # max-heap (negated)
        self.high: list[int] = []  # min-heap

    def addNum(self, num: int) -> None:
        # Push to low, spill largest of low into high
        heapq.heappush(self.high, -heapq.heappushpop(self.low, -num))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def findMedian(self) -> float:
        if len(self.low) > len(self.high):
            return float(-self.low[0])
        return (-self.low[0] + self.high[0]) / 2.0


def solve(ops: list[tuple[str, int | None]]) -> list[float | None]:
    mf = MedianFinder()
    out: list[float | None] = []
    for op, arg in ops:
        if op == "addNum" and arg is not None:
            mf.addNum(arg)
            out.append(None)
        elif op == "findMedian":
            out.append(mf.findMedian())
    return out
