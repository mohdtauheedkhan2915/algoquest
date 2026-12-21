"""124. Binary Tree Maximum Path Sum (LeetCode) — Boss Fight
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
    best = root.val

    def gain(node: TreeNode | None) -> int:
        nonlocal best
        if node is None:
            return 0
        left = max(0, gain(node.left))
        right = max(0, gain(node.right))
        through = node.val + left + right
        if through > best:
            best = through
        return node.val + (left if left >= right else right)

    gain(root)
    return best
