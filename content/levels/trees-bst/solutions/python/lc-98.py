"""98. Validate Binary Search Tree (LeetCode)
Time: O(n) | Space: O(h)
"""
from __future__ import annotations
from dataclasses import dataclass


@dataclass
class TreeNode:
    val: int = 0
    left: TreeNode | None = None
    right: TreeNode | None = None


def solve(root: TreeNode | None) -> bool:
    def valid(node: TreeNode | None, lo: int | None, hi: int | None) -> bool:
        if node is None:
            return True
        if (lo is not None and node.val <= lo) or (hi is not None and node.val >= hi):
            return False
        return valid(node.left, lo, node.val) and valid(node.right, node.val, hi)

    return valid(root, None, None)
