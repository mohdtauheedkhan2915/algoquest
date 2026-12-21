"""621. Task Scheduler (LeetCode)
Time: O(n) | Space: O(1) (at most 26 letters)
"""
from __future__ import annotations
from collections import Counter, deque
import heapq


def solve(tasks: list[str], n: int) -> int:
    counts = Counter(tasks)
    max_heap = [-c for c in counts.values()]
    heapq.heapify(max_heap)
    cooldown: deque[tuple[int, int]] = deque()  # (ready_time, rem_neg_count)
    time = 0
    while max_heap or cooldown:
        time += 1
        if max_heap:
            rem = heapq.heappop(max_heap) + 1
            if rem != 0:
                cooldown.append((time + n, rem))
        if cooldown and cooldown[0][0] == time:
            _, ready_rem = cooldown.popleft()
            heapq.heappush(max_heap, ready_rem)
    return time
