"""23. Merge k Sorted Lists (LeetCode)
Time: O(N log k) | Space: O(k)
"""
from __future__ import annotations
from dataclasses import dataclass
import heapq


@dataclass
class ListNode:
    val: int = 0
    next: ListNode | None = None


def solve(lists: list[ListNode | None]) -> ListNode | None:
    heap: list[tuple[int, int, ListNode]] = []
    for idx, node in enumerate(lists):
        if node is not None:
            heapq.heappush(heap, (node.val, idx, node))

    dummy = tail = ListNode()
    while heap:
        _, idx, node = heapq.heappop(heap)
        tail.next = node
        tail = node
        if node.next is not None:
            heapq.heappush(heap, (node.next.val, idx, node.next))
    return dummy.next
