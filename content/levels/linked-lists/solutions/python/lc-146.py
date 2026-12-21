"""146. LRU Cache (LeetCode) — Boss Fight
Time: O(1) per get/put | Space: O(capacity)
"""
from __future__ import annotations


class _DNode:
    __slots__ = ("key", "val", "prev", "next")

    def __init__(self, key: int = 0, val: int = 0) -> None:
        self.key = key
        self.val = val
        self.prev: _DNode | None = None
        self.next: _DNode | None = None


class LRUCache:
    def __init__(self, capacity: int) -> None:
        self.cap = capacity
        self.map: dict[int, _DNode] = {}
        self.head = _DNode()  # MRU sentinel
        self.tail = _DNode()  # LRU sentinel
        self.head.next = self.tail
        self.tail.prev = self.head

    def _remove(self, node: _DNode) -> None:
        p, n = node.prev, node.next
        if p is not None and n is not None:
            p.next = n
            n.prev = p

    def _insert_front(self, node: _DNode) -> None:
        first = self.head.next
        node.prev = self.head
        node.next = first
        self.head.next = node
        if first is not None:
            first.prev = node

    def get(self, key: int) -> int:
        node = self.map.get(key)
        if node is None:
            return -1
        self._remove(node)
        self._insert_front(node)
        return node.val

    def put(self, key: int, value: int) -> None:
        node = self.map.get(key)
        if node is not None:
            node.val = value
            self._remove(node)
            self._insert_front(node)
            return
        new_node = _DNode(key, value)
        self.map[key] = new_node
        self._insert_front(new_node)
        if len(self.map) > self.cap:
            lru = self.tail.prev
            if lru is not None and lru is not self.head:
                self._remove(lru)
                del self.map[lru.key]


def solve(capacity: int, ops: list[tuple[str, int, int | None]]) -> list[int | None]:
    cache = LRUCache(capacity)
    out: list[int | None] = []
    for op, k, v in ops:
        if op == "get":
            out.append(cache.get(k))
        elif op == "put" and v is not None:
            cache.put(k, v)
            out.append(None)
    return out
