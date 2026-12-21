"""138. Copy List with Random Pointer (LeetCode)
Time: O(n) | Space: O(n)
"""
from __future__ import annotations


class Node:
    def __init__(self, x: int, nxt: Node | None = None, random: Node | None = None) -> None:
        self.val = x
        self.next = nxt
        self.random = random


def solve(head: Node | None) -> Node | None:
    if head is None:
        return None
    copies: dict[Node, Node] = {}
    cur: Node | None = head
    while cur is not None:
        copies[cur] = Node(cur.val)
        cur = cur.next

    cur = head
    while cur is not None:
        clone = copies[cur]
        clone.next = copies.get(cur.next) if cur.next is not None else None
        clone.random = copies.get(cur.random) if cur.random is not None else None
        cur = cur.next
    return copies[head]
