"""543. Diameter of Binary Tree (LeetCode)
Time: O(n) | Space: O(h)
"""
from __future__ import annotations
from dataclasses import dataclass


@dataclass
class TreeNode:
    val: int = 0
    left: TreeNode | None = None
    right: TreeNode | None = None


def solve(root: TreeNode | None) -> int:
    best = 0

    def height(node: TreeNode | None) -> int:
        nonlocal best
        if node is None:
            return 0
        lh = height(node.left)
        rh = height(node.right)
        if lh + rh > best:
            best = lh + rh
        return 1 + max(lh, rh)

    height(root)
    return best
