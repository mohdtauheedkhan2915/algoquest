"""226. Invert Binary Tree (LeetCode)
Time: O(n) | Space: O(h)
"""
from __future__ import annotations
from dataclasses import dataclass


@dataclass
class TreeNode:
    val: int = 0
    left: TreeNode | None = None
    right: TreeNode | None = None


def solve(root: TreeNode | None) -> TreeNode | None:
    if root is None:
        return None
    root.left, root.right = solve(root.right), solve(root.left)
    return root
