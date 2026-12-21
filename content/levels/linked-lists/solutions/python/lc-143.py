"""143. Reorder List (LeetCode)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations
from dataclasses import dataclass


@dataclass
class ListNode:
    val: int = 0
    next: ListNode | None = None


def solve(head: ListNode | None) -> ListNode | None:
    if head is None or head.next is None:
        return head

    # 1. Find middle
    slow = fast = head
    while fast.next is not None and fast.next.next is not None:
        slow = slow.next  # type: ignore[assignment]
        fast = fast.next.next

    # 2. Split and reverse second half
    second = slow.next
    slow.next = None
    prev: ListNode | None = None
    cur = second
    while cur is not None:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt

    # 3. Interleave first half (head) and reversed second half (prev)
    p1, p2 = head, prev
    while p2 is not None:
        n1, n2 = p1.next, p2.next
        p1.next = p2
        p2.next = n1
        p1 = n1  # type: ignore[assignment]
        p2 = n2
    return head
