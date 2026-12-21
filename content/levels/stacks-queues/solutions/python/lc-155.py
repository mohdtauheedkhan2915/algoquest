"""155. Min Stack (LeetCode)
Time: O(1) per operation | Space: O(n)
"""
from __future__ import annotations


class MinStack:
    def __init__(self) -> None:
        self._stack: list[tuple[int, int]] = []

    def push(self, val: int) -> None:
        cur_min = val if not self._stack else min(val, self._stack[-1][1])
        self._stack.append((val, cur_min))

    def pop(self) -> None:
        self._stack.pop()

    def top(self) -> int:
        return self._stack[-1][0]

    def getMin(self) -> int:
        return self._stack[-1][1]


def solve(ops: list[tuple[str, int | None]]) -> list[int | None]:
    st = MinStack()
    out: list[int | None] = []
    for op, arg in ops:
        if op == "push" and arg is not None:
            st.push(arg)
            out.append(None)
        elif op == "pop":
            st.pop()
            out.append(None)
        elif op == "top":
            out.append(st.top())
        elif op == "getMin":
            out.append(st.getMin())
    return out
