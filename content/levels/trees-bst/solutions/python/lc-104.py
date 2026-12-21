"""104. Maximum Depth of Binary Tree (LeetCode)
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
    if root is None:
        return 0
    return 1 + max(solve(root.left), solve(root.right))
