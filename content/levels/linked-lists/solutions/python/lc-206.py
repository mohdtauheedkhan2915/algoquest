"""206. Reverse Linked List (LeetCode)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations
from dataclasses import dataclass


@dataclass
class ListNode:
    val: int = 0
    next: ListNode | None = None


def solve(head: ListNode | None) -> ListNode | None:
    prev: ListNode | None = None
    cur = head
    while cur is not None:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt
    return prev
