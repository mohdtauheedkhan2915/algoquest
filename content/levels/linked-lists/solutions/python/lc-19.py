"""19. Remove Nth Node From End of List (LeetCode)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations
from dataclasses import dataclass


@dataclass
class ListNode:
    val: int = 0
    next: ListNode | None = None


def solve(head: ListNode | None, n: int) -> ListNode | None:
    dummy = ListNode(0, head)
    slow = fast = dummy
    for _ in range(n):
        if fast.next is None:
            return head
        fast = fast.next
    while fast.next is not None:
        slow = slow.next  # type: ignore[assignment]
        fast = fast.next
    if slow.next is not None:
        slow.next = slow.next.next
    return dummy.next
