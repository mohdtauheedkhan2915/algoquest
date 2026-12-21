"""Automated test harness for every canonical Python 3 solution in content/.

Works with both:
  - pytest scripts/test-solutions.py -v   (GitHub Actions CI / local pytest)
  - python3 scripts/test-solutions.py      (zero-dependency direct execution)
"""
from __future__ import annotations

import importlib.util
import json
import sys
from pathlib import Path
from typing import Any, Callable

ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT / "content"
LEVELS_DIR = CONTENT_DIR / "levels"


def load_solution(problem_id: str) -> Any:
    matches = list(LEVELS_DIR.glob(f"*/solutions/python/{problem_id}.py"))
    assert len(matches) == 1, f"Expected exactly 1 solution for {problem_id}, found {matches}"
    sol_path = matches[0]
    spec = importlib.util.spec_from_file_location(f"sol_{problem_id.replace('-', '_')}", sol_path)
    assert spec and spec.loader, f"Failed to load module spec for {sol_path}"
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


def test_every_problem_has_python_solution() -> None:
    problem_files = sorted(LEVELS_DIR.glob("*/problems.json"))
    assert problem_files, "No problems.json files discovered under content/levels/"
    for pfile in problem_files:
        problems = json.loads(pfile.read_text(encoding="utf-8"))
        for prob in problems:
            sol_rel = prob["solutions"]["python"]["file"]
            sol_path = pfile.parent / sol_rel
            assert sol_path.exists(), f"Missing Python solution for {prob['id']}: {sol_path}"


# --- Level 1: Hello World & Logic ---

def test_gfg_start_coding() -> None:
    m = load_solution("gfg-start-coding")
    assert m.solve() == "Hello World"


def test_lc_2235() -> None:
    m = load_solution("lc-2235")
    assert m.solve(12, 5) == 17
    assert m.solve(-10, 4) == -6


def test_lc_412() -> None:
    m = load_solution("lc-412")
    assert m.solve(3) == ["1", "2", "Fizz"]
    assert m.solve(15)[-1] == "FizzBuzz"


def test_lc_2469() -> None:
    m = load_solution("lc-2469")
    k, f = m.solve(36.5)
    assert abs(k - 309.65) < 1e-6 and abs(f - 97.7) < 1e-6


def test_lc_1480() -> None:
    m = load_solution("lc-1480")
    assert m.solve([1, 2, 3, 4]) == [1, 3, 6, 10]
    assert m.solve([3, 1, 2, 10, 1]) == [3, 4, 6, 16, 17]


def test_lc_1342() -> None:
    m = load_solution("lc-1342")
    assert m.solve(14) == 6
    assert m.solve(8) == 4
    assert m.solve(0) == 0


def test_lc_1672() -> None:
    m = load_solution("lc-1672")
    assert m.solve([[1, 2, 3], [3, 2, 1]]) == 6
    assert m.solve([[1, 5], [7, 3], [3, 5]]) == 10


def test_lc_231() -> None:
    m = load_solution("lc-231")
    assert m.solve(1) is True
    assert m.solve(16) is True
    assert m.solve(3) is False
    assert m.solve(0) is False
    assert m.solve(-16) is False


def test_lc_9() -> None:
    m = load_solution("lc-9")
    assert m.solve(121) is True
    assert m.solve(-121) is False
    assert m.solve(10) is False
    assert m.solve(0) is True


# --- Level 2: Hashing & Prefix Sums ---

def test_lc_217() -> None:
    m = load_solution("lc-217")
    assert m.solve([1, 2, 3, 1]) is True
    assert m.solve([1, 2, 3, 4]) is False
    assert m.solve([]) is False
    assert m.solve([0, 0]) is True


def test_lc_242() -> None:
    m = load_solution("lc-242")
    assert m.solve("anagram", "nagaram") is True
    assert m.solve("rat", "car") is False
    assert m.solve("a", "ab") is False
    assert m.solve("", "") is True


def test_lc_1() -> None:
    m = load_solution("lc-1")
    assert m.solve([2, 7, 11, 15], 9) == [0, 1]
    assert m.solve([3, 2, 4], 6) == [1, 2]
    assert m.solve([3, 3], 6) == [0, 1]
    assert m.solve([-3, 4, 3, 90], 0) == [0, 2]


def test_lc_303() -> None:
    m = load_solution("lc-303")
    na = m.NumArray([-2, 0, 3, -5, 2, -1])
    assert na.sumRange(0, 2) == 1
    assert na.sumRange(2, 5) == -1
    assert na.sumRange(0, 5) == -3


def test_lc_49() -> None:
    m = load_solution("lc-49")
    res = m.solve(["eat", "tea", "tan", "ate", "nat", "bat"])
    normalized = sorted(sorted(g) for g in res)
    assert normalized == [["ate", "eat", "tea"], ["bat"], ["nat", "tan"]]
    assert m.solve([""]) == [[""]]
    assert m.solve(["a"]) == [["a"]]


def test_lc_238() -> None:
    m = load_solution("lc-238")
    assert m.solve([1, 2, 3, 4]) == [24, 12, 8, 6]
    assert m.solve([-1, 1, 0, -3, 3]) == [0, 0, 9, 0, 0]
    assert m.solve([0, 0, 5]) == [0, 0, 0]


def test_lc_560() -> None:
    m = load_solution("lc-560")
    assert m.solve([1, 1, 1], 2) == 2
    assert m.solve([1, 2, 3], 3) == 2
    assert m.solve([1, -1, 0], 0) == 3
    assert m.solve([0, 0, 0], 0) == 6


def test_lc_974() -> None:
    m = load_solution("lc-974")
    assert m.solve([4, 5, 0, -2, -3, 1], 5) == 7
    assert m.solve([5], 9) == 0


def test_lc_128() -> None:
    m = load_solution("lc-128")
    assert m.solve([100, 4, 200, 1, 3, 2]) == 4
    assert m.solve([0, 3, 7, 2, 5, 8, 4, 6, 0, 1]) == 9
    assert m.solve([]) == 0
    assert m.solve([1, 1, 1]) == 1


# --- Level 3: Binary Search ---

def test_lc_704() -> None:
    m = load_solution("lc-704")
    assert m.solve([-1, 0, 3, 5, 9, 12], 9) == 4
    assert m.solve([-1, 0, 3, 5, 9, 12], 2) == -1
    assert m.solve([5], 5) == 0
    assert m.solve([], 1) == -1


def test_lc_35() -> None:
    m = load_solution("lc-35")
    assert m.solve([1, 3, 5, 6], 5) == 2
    assert m.solve([1, 3, 5, 6], 2) == 1
    assert m.solve([1, 3, 5, 6], 7) == 4
    assert m.solve([1, 3, 5, 6], 0) == 0


def test_lc_34() -> None:
    m = load_solution("lc-34")
    assert m.solve([5, 7, 7, 8, 8, 10], 8) == [3, 4]
    assert m.solve([5, 7, 7, 8, 8, 10], 6) == [-1, -1]
    assert m.solve([], 0) == [-1, -1]
    assert m.solve([2, 2, 2], 2) == [0, 2]


def test_lc_74() -> None:
    m = load_solution("lc-74")
    matrix = [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]]
    assert m.solve(matrix, 3) is True
    assert m.solve(matrix, 13) is False
    assert m.solve(matrix, 60) is True
    assert m.solve([], 1) is False


def test_lc_153() -> None:
    m = load_solution("lc-153")
    assert m.solve([3, 4, 5, 1, 2]) == 1
    assert m.solve([4, 5, 6, 7, 0, 1, 2]) == 0
    assert m.solve([11, 13, 15, 17]) == 11
    assert m.solve([2, 1]) == 1
    assert m.solve([7]) == 7


def test_lc_33() -> None:
    m = load_solution("lc-33")
    assert m.solve([4, 5, 6, 7, 0, 1, 2], 0) == 4
    assert m.solve([4, 5, 6, 7, 0, 1, 2], 3) == -1
    assert m.solve([1], 0) == -1
    assert m.solve([3, 1], 1) == 1
    assert m.solve([5, 1, 3], 5) == 0


def test_lc_875() -> None:
    m = load_solution("lc-875")
    assert m.solve([3, 6, 7, 11], 8) == 4
    assert m.solve([30, 11, 23, 4, 20], 5) == 30
    assert m.solve([30, 11, 23, 4, 20], 6) == 23
    assert m.solve([1], 1) == 1


def test_lc_1011() -> None:
    m = load_solution("lc-1011")
    assert m.solve([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5) == 15
    assert m.solve([3, 2, 2, 4, 1, 4], 3) == 6
    assert m.solve([1, 2, 3, 1, 1], 4) == 3


def test_lc_410() -> None:
    m = load_solution("lc-410")
    assert m.solve([7, 2, 5, 10, 8], 2) == 18
    assert m.solve([1, 2, 3, 4, 5], 2) == 9
    assert m.solve([1, 2, 3, 4, 5], 1) == 15
    assert m.solve([1, 2, 3, 4, 5], 5) == 5


# --- Level 4: Arrays, Strings & Simulation ---

def test_lc_1281() -> None:
    m = load_solution("lc-1281")
    assert m.solve(234) == 15
    assert m.solve(4421) == 21


def test_lc_283() -> None:
    m = load_solution("lc-283")
    assert m.solve([0, 1, 0, 3, 12]) == [1, 3, 12, 0, 0]
    assert m.solve([0]) == [0]


def test_lc_26() -> None:
    m = load_solution("lc-26")
    nums = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]
    k = m.solve(nums)
    assert k == 5 and nums[:k] == [0, 1, 2, 3, 4]
    assert m.solve([]) == 0


def test_lc_485() -> None:
    m = load_solution("lc-485")
    assert m.solve([1, 1, 0, 1, 1, 1]) == 3
    assert m.solve([1, 0, 1, 1, 0, 1]) == 2
    assert m.solve([0, 0]) == 0


def test_lc_605() -> None:
    m = load_solution("lc-605")
    assert m.solve([1, 0, 0, 0, 1], 1) is True
    assert m.solve([1, 0, 0, 0, 1], 2) is False
    assert m.solve([0], 1) is True


def test_lc_58() -> None:
    m = load_solution("lc-58")
    assert m.solve("Hello World") == 5
    assert m.solve("   fly me   to   the moon  ") == 4


def test_lc_59() -> None:
    m = load_solution("lc-59")
    assert m.solve(3) == [[1, 2, 3], [8, 9, 4], [7, 6, 5]]
    assert m.solve(1) == [[1]]


def test_lc_189() -> None:
    m = load_solution("lc-189")
    assert m.solve([1, 2, 3, 4, 5, 6, 7], 3) == [5, 6, 7, 1, 2, 3, 4]
    assert m.solve([-1, -100, 3, 99], 2) == [3, 99, -1, -100]
    assert m.solve([1, 2], 5) == [2, 1]


# --- Level 5: Built-ins, Constraints & Big-O ---

def test_lc_349() -> None:
    m = load_solution("lc-349")
    assert sorted(m.solve([1, 2, 2, 1], [2, 2])) == [2]
    assert sorted(m.solve([4, 9, 5], [9, 4, 9, 8, 4])) == [4, 9]


def test_lc_169() -> None:
    m = load_solution("lc-169")
    assert m.solve([3, 2, 3]) == 3
    assert m.solve([2, 2, 1, 1, 1, 2, 2]) == 2


def test_lc_383() -> None:
    m = load_solution("lc-383")
    assert m.solve("a", "b") is False
    assert m.solve("aa", "ab") is False
    assert m.solve("aa", "aab") is True


def test_lc_409() -> None:
    m = load_solution("lc-409")
    assert m.solve("abccccdd") == 7
    assert m.solve("a") == 1
    assert m.solve("bb") == 2


def test_lc_455() -> None:
    m = load_solution("lc-455")
    assert m.solve([1, 2, 3], [1, 1]) == 1
    assert m.solve([1, 2], [1, 2, 3]) == 2


def test_lc_881() -> None:
    m = load_solution("lc-881")
    assert m.solve([1, 2], 3) == 1
    assert m.solve([3, 2, 2, 1], 3) == 3
    assert m.solve([3, 5, 3, 4], 5) == 4


def test_gfg_minimum_platforms() -> None:
    m = load_solution("gfg-minimum-platforms")
    assert m.solve([900, 940, 950, 1100, 1500, 1800], [910, 1200, 1120, 1130, 1900, 2000]) == 3
    assert m.solve([900, 1100, 1235], [1000, 1200, 1240]) == 1


def test_lc_179() -> None:
    m = load_solution("lc-179")
    assert m.solve([10, 2]) == "210"
    assert m.solve([3, 30, 34, 5, 9]) == "9534330"
    assert m.solve([0, 0]) == "0"


# --- Level 6: Two Pointers & Sliding Window ---

def test_lc_125() -> None:
    m = load_solution("lc-125")
    assert m.solve("A man, a plan, a canal: Panama") is True
    assert m.solve("race a car") is False
    assert m.solve(" ") is True


def test_lc_121() -> None:
    m = load_solution("lc-121")
    assert m.solve([7, 1, 5, 3, 6, 4]) == 5
    assert m.solve([7, 6, 4, 3, 1]) == 0
    assert m.solve([]) == 0


def test_lc_167() -> None:
    m = load_solution("lc-167")
    assert m.solve([2, 7, 11, 15], 9) == [1, 2]
    assert m.solve([2, 3, 4], 6) == [1, 3]
    assert m.solve([-1, 0], -1) == [1, 2]


def test_lc_15() -> None:
    m = load_solution("lc-15")
    assert m.solve([-1, 0, 1, 2, -1, -4]) == [[-1, -1, 2], [-1, 0, 1]]
    assert m.solve([0, 1, 1]) == []
    assert m.solve([0, 0, 0, 0]) == [[0, 0, 0]]


def test_lc_11() -> None:
    m = load_solution("lc-11")
    assert m.solve([1, 8, 6, 2, 5, 4, 8, 3, 7]) == 49
    assert m.solve([1, 1]) == 1


def test_lc_3() -> None:
    m = load_solution("lc-3")
    assert m.solve("abcabcbb") == 3
    assert m.solve("bbbbb") == 1
    assert m.solve("pwwkew") == 3
    assert m.solve("abba") == 2
    assert m.solve("") == 0


def test_lc_42() -> None:
    m = load_solution("lc-42")
    assert m.solve([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]) == 6
    assert m.solve([4, 2, 0, 3, 2, 5]) == 9
    assert m.solve([1, 2]) == 0


def test_lc_76() -> None:
    m = load_solution("lc-76")
    assert m.solve("ADOBECODEBANC", "ABC") == "BANC"
    assert m.solve("a", "a") == "a"
    assert m.solve("a", "aa") == ""


# --- Level 7: Stacks & Queues ---

def test_lc_20() -> None:
    m = load_solution("lc-20")
    assert m.solve("()[]{}") is True
    assert m.solve("([{}])") is True
    assert m.solve("(]") is False
    assert m.solve("(((") is False


def test_lc_155() -> None:
    m = load_solution("lc-155")
    res = m.solve([
        ("push", -2),
        ("push", 0),
        ("push", -3),
        ("getMin", None),
        ("pop", None),
        ("top", None),
        ("getMin", None),
    ])
    assert res == [None, None, None, -3, None, 0, -2]


def test_lc_150() -> None:
    m = load_solution("lc-150")
    assert m.solve(["2", "1", "+", "3", "*"]) == 9
    assert m.solve(["4", "13", "5", "/", "+"]) == 6
    assert m.solve(["10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"]) == 22
    assert m.solve(["-3", "2", "/"]) == -1


def test_lc_739() -> None:
    m = load_solution("lc-739")
    assert m.solve([73, 74, 75, 71, 69, 72, 76, 73]) == [1, 1, 4, 2, 1, 1, 0, 0]
    assert m.solve([30, 40, 50, 60]) == [1, 1, 1, 0]
    assert m.solve([60, 50, 40]) == [0, 0, 0]


def test_lc_853() -> None:
    m = load_solution("lc-853")
    assert m.solve(12, [10, 8, 0, 5, 3], [2, 4, 1, 1, 3]) == 3
    assert m.solve(10, [3], [3]) == 1
    assert m.solve(100, [0, 2, 4], [4, 2, 1]) == 1


def test_gfg_previous_smaller_element() -> None:
    m = load_solution("gfg-previous-smaller-element")
    assert m.solve([1, 6, 2]) == [-1, 1, 1]
    assert m.solve([1, 5, 0, 3, 4, 5]) == [-1, 1, -1, 0, 3, 4]
    assert m.solve([5, 5, 5]) == [-1, -1, -1]


def test_lc_84() -> None:
    m = load_solution("lc-84")
    assert m.solve([2, 1, 5, 6, 2, 3]) == 10
    assert m.solve([2, 4]) == 4
    assert m.solve([0]) == 0
    assert m.solve([5, 5, 5]) == 15


# --- Helpers for Linked Lists & Trees ---

def _build_ll(cls: Any, vals: list[int]) -> Any:
    dummy = tail = cls(0)
    for v in vals:
        tail.next = cls(v)
        tail = tail.next
    return dummy.next


def _ll_to_list(head: Any) -> list[int]:
    out: list[int] = []
    while head is not None:
        out.append(head.val)
        head = head.next
    return out


# --- Level 8: Linked Lists ---

def test_lc_206() -> None:
    m = load_solution("lc-206")
    assert _ll_to_list(m.solve(_build_ll(m.ListNode, [1, 2, 3, 4, 5]))) == [5, 4, 3, 2, 1]
    assert _ll_to_list(m.solve(None)) == []


def test_lc_21() -> None:
    m = load_solution("lc-21")
    a = _build_ll(m.ListNode, [1, 2, 4])
    b = _build_ll(m.ListNode, [1, 3, 4])
    assert _ll_to_list(m.solve(a, b)) == [1, 1, 2, 3, 4, 4]
    assert _ll_to_list(m.solve(None, None)) == []


def test_lc_141() -> None:
    m = load_solution("lc-141")
    head = _build_ll(m.ListNode, [3, 2, 0, -4])
    assert m.solve(head) is False
    head.next.next.next.next = head.next
    assert m.solve(head) is True


def test_lc_19() -> None:
    m = load_solution("lc-19")
    assert _ll_to_list(m.solve(_build_ll(m.ListNode, [1, 2, 3, 4, 5]), 2)) == [1, 2, 3, 5]
    assert _ll_to_list(m.solve(_build_ll(m.ListNode, [1]), 1)) == []
    assert _ll_to_list(m.solve(_build_ll(m.ListNode, [1, 2]), 2)) == [2]


def test_lc_143() -> None:
    m = load_solution("lc-143")
    assert _ll_to_list(m.solve(_build_ll(m.ListNode, [1, 2, 3, 4]))) == [1, 4, 2, 3]
    assert _ll_to_list(m.solve(_build_ll(m.ListNode, [1, 2, 3, 4, 5]))) == [1, 5, 2, 4, 3]


def test_lc_138() -> None:
    m = load_solution("lc-138")
    n1, n2 = m.Node(7), m.Node(13)
    n1.next = n2
    n2.random = n1
    cloned = m.solve(n1)
    assert cloned is not None and cloned is not n1
    assert cloned.val == 7 and cloned.next is not None and cloned.next.val == 13
    assert cloned.next.random is cloned


def test_lc_146() -> None:
    m = load_solution("lc-146")
    res = m.solve(2, [
        ("put", 1, 1), ("put", 2, 2), ("get", 1, None),
        ("put", 3, 3), ("get", 2, None), ("put", 4, 4),
        ("get", 1, None), ("get", 3, None), ("get", 4, None),
    ])
    assert res == [None, None, 1, None, -1, None, -1, 3, 4]


# --- Level 9: Recursion & Backtracking ---

def test_lc_78() -> None:
    m = load_solution("lc-78")
    res = sorted(sorted(x) for x in m.solve([1, 2, 3]))
    assert res == [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]


def test_lc_39() -> None:
    m = load_solution("lc-39")
    res = sorted(sorted(x) for x in m.solve([2, 3, 6, 7], 7))
    assert res == [[2, 2, 3], [7]]
    assert m.solve([2], 1) == []


def test_lc_46() -> None:
    m = load_solution("lc-46")
    assert len(m.solve([1, 2, 3])) == 6
    assert m.solve([1]) == [[1]]


def test_lc_17() -> None:
    m = load_solution("lc-17")
    assert sorted(m.solve("23")) == ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]
    assert m.solve("") == []


def test_lc_131() -> None:
    m = load_solution("lc-131")
    res = sorted(m.solve("aab"))
    assert res == [["a", "a", "b"], ["aa", "b"]]


def test_lc_79() -> None:
    m = load_solution("lc-79")
    board = [["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]]
    assert m.solve(board, "ABCCED") is True
    assert m.solve(board, "SEE") is True
    assert m.solve(board, "ABCB") is False


def test_lc_51() -> None:
    m = load_solution("lc-51")
    assert len(m.solve(4)) == 2
    assert m.solve(1) == [["Q"]]
    assert m.solve(3) == []


# --- Level 10: Trees & BST ---

def test_lc_226() -> None:
    m = load_solution("lc-226")
    T = m.TreeNode
    root = T(4, T(2, T(1), T(3)), T(7, T(6), T(9)))
    inv = m.solve(root)
    assert inv.left.val == 7 and inv.right.val == 2 and inv.left.left.val == 9


def test_lc_104() -> None:
    m = load_solution("lc-104")
    T = m.TreeNode
    assert m.solve(T(3, T(9), T(20, T(15), T(7)))) == 3
    assert m.solve(None) == 0


def test_lc_100() -> None:
    m = load_solution("lc-100")
    T = m.TreeNode
    assert m.solve(T(1, T(2), T(3)), T(1, T(2), T(3))) is True
    assert m.solve(T(1, T(2)), T(1, None, T(2))) is False


def test_lc_543() -> None:
    m = load_solution("lc-543")
    T = m.TreeNode
    assert m.solve(T(1, T(2, T(4), T(5)), T(3))) == 3
    assert m.solve(T(1, T(2))) == 1


def test_lc_102() -> None:
    m = load_solution("lc-102")
    T = m.TreeNode
    assert m.solve(T(3, T(9), T(20, T(15), T(7)))) == [[3], [9, 20], [15, 7]]
    assert m.solve(None) == []


def test_lc_235() -> None:
    m = load_solution("lc-235")
    T = m.TreeNode
    root = T(6, T(2, T(0), T(4, T(3), T(5))), T(8, T(7), T(9)))
    assert m.solve(root, 2, 8).val == 6
    assert m.solve(root, 2, 4).val == 2


def test_lc_98() -> None:
    m = load_solution("lc-98")
    T = m.TreeNode
    assert m.solve(T(2, T(1), T(3))) is True
    assert m.solve(T(5, T(1), T(4, T(3), T(6)))) is False
    assert m.solve(T(5, T(4), T(6, T(3), T(7)))) is False


def test_lc_124() -> None:
    m = load_solution("lc-124")
    T = m.TreeNode
    assert m.solve(T(1, T(2), T(3))) == 6
    assert m.solve(T(-10, T(9), T(20, T(15), T(7)))) == 42
    assert m.solve(T(-3)) == -3


# --- Level 11: Heaps & Priority Queues ---

def test_lc_703() -> None:
    m = load_solution("lc-703")
    assert m.solve(3, [4, 5, 8, 2], [3, 5, 10, 9, 4]) == [4, 5, 5, 8, 8]


def test_lc_1046() -> None:
    m = load_solution("lc-1046")
    assert m.solve([2, 7, 4, 1, 8, 1]) == 1
    assert m.solve([1]) == 1
    assert m.solve([2, 2]) == 0


def test_lc_973() -> None:
    m = load_solution("lc-973")
    assert sorted(m.solve([[1, 3], [-2, 2]], 1)) == [[-2, 2]]
    assert sorted(m.solve([[3, 3], [5, -1], [-2, 4]], 2)) == [[-2, 4], [3, 3]]


def test_lc_215() -> None:
    m = load_solution("lc-215")
    assert m.solve([3, 2, 1, 5, 6, 4], 2) == 5
    assert m.solve([3, 2, 3, 1, 2, 4, 5, 5, 6], 4) == 4


def test_lc_621() -> None:
    m = load_solution("lc-621")
    assert m.solve(["A", "A", "A", "B", "B", "B"], 2) == 8
    assert m.solve(["A", "C", "A", "B", "D", "B"], 1) == 6
    assert m.solve(["A", "A", "A", "B", "B", "B"], 0) == 6


def test_lc_23() -> None:
    m = load_solution("lc-23")
    lists = [
        _build_ll(m.ListNode, [1, 4, 5]),
        _build_ll(m.ListNode, [1, 3, 4]),
        _build_ll(m.ListNode, [2, 6]),
    ]
    assert _ll_to_list(m.solve(lists)) == [1, 1, 2, 3, 4, 4, 5, 6]
    assert _ll_to_list(m.solve([])) == []


def test_lc_295() -> None:
    m = load_solution("lc-295")
    res = m.solve([
        ("addNum", 1), ("addNum", 2), ("findMedian", None),
        ("addNum", 3), ("findMedian", None),
    ])
    assert res == [None, None, 1.5, None, 2.0]


# --- Wave 3 (Stage 1): Graphs ---

def test_lc_200() -> None:
    m = load_solution("lc-200")
    g1 = [
        ["1", "1", "1", "1", "0"],
        ["1", "1", "0", "1", "0"],
        ["1", "1", "0", "0", "0"],
        ["0", "0", "0", "0", "0"],
    ]
    assert m.solve(g1) == 1
    g2 = [
        ["1", "1", "0", "0", "0"],
        ["1", "1", "0", "0", "0"],
        ["0", "0", "1", "0", "0"],
        ["0", "0", "0", "1", "1"],
    ]
    assert m.solve(g2) == 3
    assert m.solve([]) == 0


def test_lc_695() -> None:
    m = load_solution("lc-695")
    grid = [
        [0, 0, 1, 0, 0],
        [0, 1, 1, 1, 0],
        [0, 0, 0, 0, 0],
        [1, 1, 0, 0, 1],
    ]
    assert m.solve(grid) == 4
    assert m.solve([[0, 0]]) == 0


def test_lc_994() -> None:
    m = load_solution("lc-994")
    assert m.solve([[2, 1, 1], [1, 1, 0], [0, 1, 1]]) == 4
    assert m.solve([[2, 1, 1], [0, 1, 1], [1, 0, 1]]) == -1
    assert m.solve([[0, 2]]) == 0


def test_lc_133() -> None:
    m = load_solution("lc-133")
    assert m.solve(None) is None
    n1, n2, n3, n4 = m.Node(1), m.Node(2), m.Node(3), m.Node(4)
    n1.neighbors = [n2, n4]
    n2.neighbors = [n1, n3]
    n3.neighbors = [n2, n4]
    n4.neighbors = [n1, n3]
    c1 = m.solve(n1)
    assert c1 is not None and c1 is not n1 and c1.val == 1
    assert sorted(nei.val for nei in c1.neighbors) == [2, 4]
    assert all(nei is not orig for nei, orig in zip(c1.neighbors, n1.neighbors))


def test_lc_1091() -> None:
    m = load_solution("lc-1091")
    assert m.solve([[0, 1], [1, 0]]) == 2
    assert m.solve([[0, 0, 0], [1, 1, 0], [1, 1, 0]]) == 4
    assert m.solve([[1, 0, 0], [1, 1, 0], [1, 1, 0]]) == -1
    assert m.solve([[0]]) == 1


def test_lc_207() -> None:
    m = load_solution("lc-207")
    assert m.solve(2, [[1, 0]]) is True
    assert m.solve(2, [[1, 0], [0, 1]]) is False
    assert m.solve(4, [[1, 0], [2, 1], [3, 2]]) is True


def test_lc_210() -> None:
    m = load_solution("lc-210")
    order = m.solve(4, [[1, 0], [2, 0], [3, 1], [3, 2]])
    assert len(order) == 4 and order[0] == 0 and order[-1] == 3
    assert m.solve(2, [[1, 0], [0, 1]]) == []


def test_lc_684() -> None:
    m = load_solution("lc-684")
    assert m.solve([[1, 2], [1, 3], [2, 3]]) == [2, 3]
    assert m.solve([[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]) == [1, 4]


def test_lc_743() -> None:
    m = load_solution("lc-743")
    assert m.solve([[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2) == 2
    assert m.solve([[1, 2, 1]], 2, 1) == 1
    assert m.solve([[1, 2, 1]], 2, 2) == -1


def test_lc_127() -> None:
    m = load_solution("lc-127")
    assert m.solve("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]) == 5
    assert m.solve("hit", "cog", ["hot", "dot", "dog", "lot", "log"]) == 0


# --- Wave 3 (Stage 1): Dynamic Programming ---

def test_lc_70() -> None:
    m = load_solution("lc-70")
    assert m.solve(1) == 1 and m.solve(2) == 2 and m.solve(3) == 3 and m.solve(5) == 8


def test_lc_198() -> None:
    m = load_solution("lc-198")
    assert m.solve([1, 2, 3, 1]) == 4
    assert m.solve([2, 7, 9, 3, 1]) == 12
    assert m.solve([0]) == 0


def test_lc_322() -> None:
    m = load_solution("lc-322")
    assert m.solve([1, 2, 5], 11) == 3
    assert m.solve([1, 3, 4], 6) == 2
    assert m.solve([2], 3) == -1
    assert m.solve([1], 0) == 0


def test_lc_416() -> None:
    m = load_solution("lc-416")
    assert m.solve([1, 5, 11, 5]) is True
    assert m.solve([1, 2, 3, 5]) is False
    assert m.solve([2, 2, 1, 1]) is True


def test_lc_62() -> None:
    m = load_solution("lc-62")
    assert m.solve(3, 7) == 28
    assert m.solve(3, 2) == 3
    assert m.solve(1, 1) == 1


def test_lc_1143() -> None:
    m = load_solution("lc-1143")
    assert m.solve("abcde", "ace") == 3
    assert m.solve("abc", "abc") == 3
    assert m.solve("abc", "def") == 0


def test_lc_300() -> None:
    m = load_solution("lc-300")
    assert m.solve([10, 9, 2, 5, 3, 7, 101, 18]) == 4
    assert m.solve([0, 1, 0, 3, 2, 3]) == 4
    assert m.solve([7, 7, 7, 7]) == 1


def test_lc_72() -> None:
    m = load_solution("lc-72")
    assert m.solve("horse", "ros") == 3
    assert m.solve("intention", "execution") == 5
    assert m.solve("", "abc") == 3


# --- Stage 2: Intervals & Greedy ---

def test_lc_53() -> None:
    m = load_solution("lc-53")
    assert m.solve([-2, 1, -3, 4, -1, 2, 1, -5, 4]) == 6
    assert m.solve([-5, -2, -9]) == -2
    assert m.solve([1]) == 1


def test_lc_55() -> None:
    m = load_solution("lc-55")
    assert m.solve([2, 3, 1, 1, 4]) is True
    assert m.solve([3, 2, 1, 0, 4]) is False
    assert m.solve([0]) is True


def test_lc_45() -> None:
    m = load_solution("lc-45")
    assert m.solve([2, 3, 1, 1, 4]) == 2
    assert m.solve([2, 3, 0, 1, 4]) == 2
    assert m.solve([0]) == 0


def test_lc_56() -> None:
    m = load_solution("lc-56")
    assert m.solve([[1, 3], [2, 6], [8, 10], [15, 18]]) == [[1, 6], [8, 10], [15, 18]]
    assert m.solve([[1, 4], [4, 5]]) == [[1, 5]]
    assert m.solve([]) == []


def test_lc_57() -> None:
    m = load_solution("lc-57")
    assert m.solve([[1, 3], [6, 9]], [2, 5]) == [[1, 5], [6, 9]]
    assert m.solve([[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]) == [[1, 2], [3, 10], [12, 16]]
    assert m.solve([], [5, 7]) == [[5, 7]]


def test_gfg_activity_selection() -> None:
    m = load_solution("gfg-activity-selection")
    assert m.solve([1, 3, 0, 5, 8, 5], [2, 4, 6, 7, 9, 9]) == 4
    assert m.solve([10, 12, 20], [20, 25, 30]) == 1


def test_lc_435() -> None:
    m = load_solution("lc-435")
    assert m.solve([[1, 2], [2, 3], [3, 4], [1, 3]]) == 1
    assert m.solve([[1, 2], [1, 2], [1, 2]]) == 2
    assert m.solve([[1, 2], [2, 3]]) == 0


def test_lc_452() -> None:
    m = load_solution("lc-452")
    assert m.solve([[10, 16], [2, 8], [1, 6], [7, 12]]) == 2
    assert m.solve([[1, 2], [3, 4], [5, 6], [7, 8]]) == 4
    assert m.solve([[1, 2], [2, 3], [3, 4], [4, 5]]) == 2
    assert m.solve([[-2147483646, -2147483645], [2147483646, 2147483647]]) == 2


def test_lc_846() -> None:
    m = load_solution("lc-846")
    assert m.solve([1, 2, 3, 6, 2, 3, 4, 7, 8], 3) is True
    assert m.solve([1, 2, 3, 4, 5], 4) is False


def test_lc_763() -> None:
    m = load_solution("lc-763")
    assert m.solve("ababcbacadefegdehijhklij") == [9, 7, 8]
    assert m.solve("eccbbbbdec") == [10]


def test_lc_134() -> None:
    m = load_solution("lc-134")
    assert m.solve([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]) == 3
    assert m.solve([2, 3, 4], [3, 4, 3]) == -1


# --- Stage 2: Tries, Bits & Basic Math ---

def test_lc_136() -> None:
    m = load_solution("lc-136")
    assert m.solve([2, 2, 1]) == 1
    assert m.solve([4, 1, 2, 1, 2]) == 4


def test_lc_191() -> None:
    m = load_solution("lc-191")
    assert m.solve(11) == 3
    assert m.solve(128) == 1
    assert m.solve(0) == 0


def test_lc_338() -> None:
    m = load_solution("lc-338")
    assert m.solve(2) == [0, 1, 1]
    assert m.solve(5) == [0, 1, 1, 2, 1, 2]


def test_lc_190() -> None:
    m = load_solution("lc-190")
    assert m.solve(43261596) == 964176192
    assert m.solve(0) == 0


def test_lc_268() -> None:
    m = load_solution("lc-268")
    assert m.solve([3, 0, 1]) == 2
    assert m.solve([0, 1]) == 2
    assert m.solve([9, 6, 4, 2, 3, 5, 7, 0, 1]) == 8


def test_lc_202() -> None:
    m = load_solution("lc-202")
    assert m.solve(19) is True
    assert m.solve(2) is False


def test_lc_50() -> None:
    m = load_solution("lc-50")
    assert abs(m.solve(2.0, 10) - 1024.0) < 1e-9
    assert abs(m.solve(2.0, -2) - 0.25) < 1e-9
    assert m.solve(5.0, 0) == 1.0


def test_lc_48() -> None:
    m = load_solution("lc-48")
    assert m.solve([[1, 2, 3], [4, 5, 6], [7, 8, 9]]) == [[7, 4, 1], [8, 5, 2], [9, 6, 3]]
    assert m.solve([[1]]) == [[1]]


def test_lc_208() -> None:
    m = load_solution("lc-208")
    t = m.Trie()
    t.insert("apple")
    assert t.search("apple") is True
    assert t.search("app") is False
    assert t.startsWith("app") is True
    t.insert("app")
    assert t.search("app") is True


def test_lc_211() -> None:
    m = load_solution("lc-211")
    wd = m.WordDictionary()
    wd.addWord("bad")
    wd.addWord("dad")
    wd.addWord("mad")
    assert wd.search("pad") is False
    assert wd.search("bad") is True
    assert wd.search(".ad") is True
    assert wd.search("b..") is True
    assert wd.search("b.") is False


def test_lc_212() -> None:
    m = load_solution("lc-212")
    board = [
        ["o", "a", "a", "n"],
        ["e", "t", "a", "e"],
        ["i", "h", "k", "r"],
        ["i", "f", "l", "v"],
    ]
    assert sorted(m.solve(board, ["oath", "pea", "eat", "rain"])) == ["eat", "oath"]
    assert m.solve([["a"]], ["a", "a"]) == ["a"]


# --- Stage 2: Boss Gauntlet ---

def test_lc_54() -> None:
    m = load_solution("lc-54")
    assert m.solve([[1, 2, 3], [4, 5, 6], [7, 8, 9]]) == [1, 2, 3, 6, 9, 8, 7, 4, 5]
    assert m.solve([[1, 2, 3, 4]]) == [1, 2, 3, 4]
    assert m.solve([[1], [2], [3]]) == [1, 2, 3]


def test_lc_73() -> None:
    m = load_solution("lc-73")
    assert m.solve([[1, 1, 1], [1, 0, 1], [1, 1, 1]]) == [[1, 0, 1], [0, 0, 0], [1, 0, 1]]
    assert m.solve([[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]) == [[0, 0, 0, 0], [0, 4, 5, 0], [0, 3, 1, 0]]


def test_lc_36() -> None:
    m = load_solution("lc-36")
    valid = [
        ["5", "3", ".", ".", "7", ".", ".", ".", "."],
        ["6", ".", ".", "1", "9", "5", ".", ".", "."],
        [".", "9", "8", ".", ".", ".", ".", "6", "."],
        ["8", ".", ".", ".", "6", ".", ".", ".", "3"],
        ["4", ".", ".", "8", ".", "3", ".", ".", "1"],
        ["7", ".", ".", ".", "2", ".", ".", ".", "6"],
        [".", "6", ".", ".", ".", ".", "2", "8", "."],
        [".", ".", ".", "4", "1", "9", ".", ".", "5"],
        [".", ".", ".", ".", "8", ".", ".", "7", "9"],
    ]
    assert m.solve(valid) is True
    invalid = [row[:] for row in valid]
    invalid[0][0] = "8"
    assert m.solve(invalid) is False


def test_lc_5() -> None:
    m = load_solution("lc-5")
    assert m.solve("babad") in ("bab", "aba")
    assert m.solve("cbbd") == "bb"
    assert m.solve("a") == "a"


def test_lc_647() -> None:
    m = load_solution("lc-647")
    assert m.solve("abc") == 3
    assert m.solve("aaa") == 6


def test_lc_424() -> None:
    m = load_solution("lc-424")
    assert m.solve("ABAB", 2) == 4
    assert m.solve("AABABBA", 1) == 4


def test_lc_438() -> None:
    m = load_solution("lc-438")
    assert m.solve("cbaebabacd", "abc") == [0, 6]
    assert m.solve("abab", "ab") == [0, 1, 2]
    assert m.solve("a", "ab") == []


def test_lc_347() -> None:
    m = load_solution("lc-347")
    assert sorted(m.solve([1, 1, 1, 2, 2, 3], 2)) == [1, 2]
    assert m.solve([1], 1) == [1]


def test_lc_31() -> None:
    m = load_solution("lc-31")
    assert m.solve([1, 2, 3]) == [1, 3, 2]
    assert m.solve([3, 2, 1]) == [1, 2, 3]
    assert m.solve([1, 1, 5]) == [1, 5, 1]


def test_lc_91() -> None:
    m = load_solution("lc-91")
    assert m.solve("12") == 2
    assert m.solve("226") == 3
    assert m.solve("06") == 0
    assert m.solve("10") == 1


def test_lc_139() -> None:
    m = load_solution("lc-139")
    assert m.solve("leetcode", ["leet", "code"]) is True
    assert m.solve("applepenapple", ["apple", "pen"]) is True
    assert m.solve("catsandog", ["cats", "dog", "sand", "and", "cat"]) is False


def test_lc_417() -> None:
    m = load_solution("lc-417")
    heights = [
        [1, 2, 2, 3, 5],
        [3, 2, 3, 4, 4],
        [2, 4, 5, 3, 1],
        [6, 7, 1, 4, 5],
        [5, 1, 1, 2, 4],
    ]
    assert m.solve(heights) == [[0, 4], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1], [4, 0]]


def test_lc_721() -> None:
    m = load_solution("lc-721")
    accounts = [
        ["John", "johnsmith@mail.com", "john_newyork@mail.com"],
        ["John", "johnsmith@mail.com", "john00@mail.com"],
        ["Mary", "mary@mail.com"],
        ["John", "johnnybravo@mail.com"],
    ]
    res = sorted(m.solve(accounts))
    assert res == sorted([
        ["John", "john00@mail.com", "john_newyork@mail.com", "johnsmith@mail.com"],
        ["Mary", "mary@mail.com"],
        ["John", "johnnybravo@mail.com"],
    ])


TESTED_SOLUTION_IDS = {
    "gfg-start-coding",
    "lc-2235",
    "lc-412",
    "lc-2469",
    "lc-1480",
    "lc-1342",
    "lc-1672",
    "lc-231",
    "lc-9",
    "lc-217",
    "lc-242",
    "lc-1",
    "lc-303",
    "lc-49",
    "lc-238",
    "lc-560",
    "lc-974",
    "lc-128",
    "lc-704",
    "lc-35",
    "lc-34",
    "lc-74",
    "lc-153",
    "lc-33",
    "lc-875",
    "lc-1011",
    "lc-410",
    # Wave 1
    "lc-1281",
    "lc-283",
    "lc-26",
    "lc-485",
    "lc-605",
    "lc-58",
    "lc-59",
    "lc-189",
    "lc-349",
    "lc-169",
    "lc-383",
    "lc-409",
    "lc-455",
    "lc-881",
    "gfg-minimum-platforms",
    "lc-179",
    "lc-125",
    "lc-121",
    "lc-167",
    "lc-15",
    "lc-11",
    "lc-3",
    "lc-42",
    "lc-76",
    "lc-20",
    "lc-155",
    "lc-150",
    "lc-739",
    "lc-853",
    "gfg-previous-smaller-element",
    "lc-84",
    # Wave 2
    "lc-206",
    "lc-21",
    "lc-141",
    "lc-19",
    "lc-143",
    "lc-138",
    "lc-146",
    "lc-78",
    "lc-39",
    "lc-46",
    "lc-17",
    "lc-131",
    "lc-79",
    "lc-51",
    "lc-226",
    "lc-104",
    "lc-100",
    "lc-543",
    "lc-102",
    "lc-235",
    "lc-98",
    "lc-124",
    "lc-703",
    "lc-1046",
    "lc-973",
    "lc-215",
    "lc-621",
    "lc-23",
    "lc-295",
    # Wave 3 (Stage 1): Graphs & DP
    "lc-200",
    "lc-695",
    "lc-994",
    "lc-133",
    "lc-1091",
    "lc-207",
    "lc-210",
    "lc-684",
    "lc-743",
    "lc-127",
    "lc-70",
    "lc-198",
    "lc-322",
    "lc-416",
    "lc-62",
    "lc-1143",
    "lc-300",
    "lc-72",
    # Stage 2: Intervals & Greedy
    "lc-53",
    "lc-55",
    "lc-45",
    "lc-56",
    "lc-57",
    "gfg-activity-selection",
    "lc-435",
    "lc-452",
    "lc-846",
    "lc-763",
    "lc-134",
    # Stage 2: Tries, Bits & Basic Math
    "lc-136",
    "lc-191",
    "lc-338",
    "lc-190",
    "lc-268",
    "lc-202",
    "lc-50",
    "lc-48",
    "lc-208",
    "lc-211",
    "lc-212",
    # Stage 2: Boss Gauntlet
    "lc-54",
    "lc-73",
    "lc-36",
    "lc-5",
    "lc-647",
    "lc-424",
    "lc-438",
    "lc-347",
    "lc-31",
    "lc-91",
    "lc-139",
    "lc-417",
    "lc-721",
}


def test_all_python_solution_files_are_covered() -> None:
    discovered = {p.stem for p in LEVELS_DIR.glob("*/solutions/python/*.py")}
    missing = sorted(discovered - TESTED_SOLUTION_IDS)
    assert not missing, f"Untested Python solution files discovered: {missing}"


if __name__ == "__main__":
    tests: list[tuple[str, Callable[[], None]]] = [
        (name, obj)
        for name, obj in globals().items()
        if name.startswith("test_") and callable(obj)
    ]
    failed = 0
    for name, fn in tests:
        try:
            fn()
            print(f"  PASS  {name}")
        except Exception as exc:
            failed += 1
            print(f"  FAIL  {name}: {exc}")
    if failed:
        print(f"\n❌ {failed}/{len(tests)} test(s) failed.")
        sys.exit(1)
    print(f"\n✅ All {len(tests)}/{len(tests)} Python solution tests passed!")
