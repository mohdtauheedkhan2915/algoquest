"""133. Clone Graph (LeetCode)
Time: O(V + E) | Space: O(V)
"""
from __future__ import annotations
from collections import deque


class Node:
    def __init__(self, val: int = 0, neighbors: list[Node] | None = None) -> None:
        self.val = val
        self.neighbors: list[Node] = list(neighbors) if neighbors is not None else []


def solve(node: Node | None) -> Node | None:
    if node is None:
        return None
    clones: dict[Node, Node] = {node: Node(node.val)}
    q: deque[Node] = deque([node])
    while q:
        cur = q.popleft()
        cur_clone = clones[cur]
        for nei in cur.neighbors:
            if nei not in clones:
                clones[nei] = Node(nei.val)
                q.append(nei)
            cur_clone.neighbors.append(clones[nei])
    return clones[node]
