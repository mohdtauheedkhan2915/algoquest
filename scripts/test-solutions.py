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

def test_hr_py_hello_world() -> None:
    m = load_solution("hr-py-hello-world")
    assert m.solve() == "Hello, World!"


def test_hr_py_if_else() -> None:
    m = load_solution("hr-py-if-else")
    assert m.solve(1) == "Weird"
    assert m.solve(3) == "Weird"
    assert m.solve(2) == "Not Weird"
    assert m.solve(4) == "Not Weird"
    assert m.solve(6) == "Weird"
    assert m.solve(20) == "Weird"
    assert m.solve(22) == "Not Weird"
    assert m.solve(100) == "Not Weird"


def test_hr_python_loops() -> None:
    m = load_solution("hr-python-loops")
    assert m.solve(0) == []
    assert m.solve(1) == [0]
    assert m.solve(5) == [0, 1, 4, 9, 16]


def test_abc086_a() -> None:
    m = load_solution("abc086-a")
    assert m.solve(3, 4) == "Even"
    assert m.solve(1, 21) == "Odd"
    assert m.solve(2, 2) == "Even"
    assert m.solve(1, 1) == "Odd"


def test_abc081_a() -> None:
    m = load_solution("abc081-a")
    assert m.solve("101") == 2
    assert m.solve("000") == 0
    assert m.solve("111") == 3


def test_abc081_b() -> None:
    m = load_solution("abc081-b")
    assert m.solve([8, 12, 40]) == 2
    assert m.solve([5, 6, 8, 10]) == 0
    assert m.solve([382253568, 723152896, 37802240, 379425024, 404894720, 471526144]) == 8
    assert m.solve([]) == 0


def test_abc087_b() -> None:
    m = load_solution("abc087-b")
    assert m.solve(2, 2, 2, 100) == 2
    assert m.solve(5, 1, 0, 150) == 0
    assert m.solve(30, 40, 50, 6000) == 213


def test_cses_1068() -> None:
    m = load_solution("cses-1068")
    assert m.solve(1) == [1]
    assert m.solve(3) == [3, 10, 5, 16, 8, 4, 2, 1]
    # Value whose Collatz trajectory exceeds 32-bit signed int (> 2^31 - 1)
    big_seq = m.solve(113383)
    assert big_seq[0] == 113383 and big_seq[-1] == 1
    assert max(big_seq) > 2**31 - 1
    assert all(isinstance(v, int) for v in big_seq)


def test_cses_1083() -> None:
    m = load_solution("cses-1083")
    assert m.solve(5, [2, 3, 1, 5]) == 4
    assert m.solve(2, [1]) == 2
    assert m.solve(2, [2]) == 1
    assert m.solve(10, [1, 2, 3, 4, 5, 6, 7, 8, 9]) == 10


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


def test_cses_1646() -> None:
    m = load_solution("cses-1646")
    assert m.solve([3, 2, 4, 5, 1, 1, 5, 3], [(2, 4), (5, 6), (1, 8), (3, 3)]) == [11, 2, 24, 4]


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


def test_cses_1662() -> None:
    m = load_solution("cses-1662")
    assert m.solve([3, 1, 2, 7, 4]) == 1
    assert m.solve([-1, -1, -1]) == 1
    assert m.solve([5, 0, -5, 5]) == 4
    assert m.solve([]) == 0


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


def test_cses_1620() -> None:
    m = load_solution("cses-1620")
    assert m.solve([3, 2, 5], 7) == 8
    # Large upper bound test (exceeds 10^9)
    assert m.solve([10**9], 10**9) == 10**18


def test_cses_1085() -> None:
    m = load_solution("cses-1085")
    assert m.solve([2, 4, 7, 3, 5], 3) == 8
    assert m.solve([7, 2, 5, 10, 8], 2) == 18
    assert m.solve([1, 2, 3, 4, 5], 1) == 15
    assert m.solve([1, 2, 3, 4, 5], 5) == 5


# --- Level 4: Arrays, Strings & Simulation ---

def test_abc083_b() -> None:
    m = load_solution("abc083-b")
    assert m.solve(20, 2, 5) == 84
    assert m.solve(10, 1, 2) == 13
    assert m.solve(100, 4, 16) == 4554


def test_abc088_b() -> None:
    m = load_solution("abc088-b")
    assert m.solve([3, 1]) == 2
    assert m.solve([2, 7, 4]) == 5
    assert m.solve([20, 18, 2, 18]) == 18


def test_abc085_b() -> None:
    m = load_solution("abc085-b")
    assert m.solve([10, 8, 8, 6]) == 3
    assert m.solve([15, 15, 15]) == 1
    assert m.solve([50, 30, 50, 100, 50, 80, 30]) == 4


def test_cses_1069() -> None:
    m = load_solution("cses-1069")
    assert m.solve("ATTCGGGA") == 3
    assert m.solve("AAAA") == 4
    assert m.solve("A") == 1
    assert m.solve("") == 0


def test_cses_1094() -> None:
    m = load_solution("cses-1094")
    assert m.solve([3, 2, 5, 1, 7]) == 5
    assert m.solve([1, 2, 3]) == 0
    assert m.solve([10]) == 0


def test_cses_1070() -> None:
    m = load_solution("cses-1070")
    assert m.solve(1) == [1]
    assert m.solve(2) is None
    assert m.solve(3) is None
    for n in (4, 5, 10):
        perm = m.solve(n)
        assert perm is not None and sorted(perm) == list(range(1, n + 1))
        assert all(abs(perm[i] - perm[i - 1]) > 1 for i in range(1, n))


def test_cses_1071() -> None:
    m = load_solution("cses-1071")
    assert m.solve(2, 3) == 8
    assert m.solve(1, 1) == 1
    assert m.solve(4, 2) == 15
    assert m.solve(3, 1) == 5
    assert m.solve(10**9, 1) == 10**18


def test_abc086_c() -> None:
    m = load_solution("abc086-c")
    assert m.solve([(3, 1, 2), (6, 1, 1)]) is True
    assert m.solve([(2, 100, 100)]) is False
    assert m.solve([(5, 1, 1), (100, 1, 1)]) is False


# --- Level 5: Built-ins, Constraints & Big-O ---

def test_cses_1621() -> None:
    m = load_solution("cses-1621")
    assert m.solve([2, 3, 2, 2, 3]) == 2
    assert m.solve([7]) == 1
    assert m.solve([]) == 0


def test_abc085_c() -> None:
    m = load_solution("abc085-c")
    for n, y in [(9, 45000), (1000, 1234000)]:
        a, b, c = m.solve(n, y)
        assert a >= 0 and b >= 0 and c >= 0
        assert a + b + c == n and 10000 * a + 5000 * b + 1000 * c == y
    assert m.solve(20, 196000) == (-1, -1, -1)


def test_abc049_c() -> None:
    m = load_solution("abc049-c")
    assert m.solve("erasedream") is True
    assert m.solve("dreameraser") is True
    assert m.solve("dreamerer") is False
    assert m.solve("dreamererase") is True


def test_cses_1755() -> None:
    m = load_solution("cses-1755")
    res = m.solve("AAAACACBA")
    assert res == res[::-1] and sorted(res) == sorted("AAAACACBA")
    assert m.solve("ABC") == "NO SOLUTION"
    assert m.solve("A") == "A"


def test_cses_1084() -> None:
    m = load_solution("cses-1084")
    assert m.solve([60, 45, 80, 60], [30, 60, 75], 5) == 2
    assert m.solve([10, 20], [30, 40], 5) == 0


def test_cses_1090() -> None:
    m = load_solution("cses-1090")
    assert m.solve([7, 2, 3, 9], 10) == 3
    assert m.solve([5, 5, 5], 10) == 2
    assert m.solve([10], 10) == 1


def test_cses_1619() -> None:
    m = load_solution("cses-1619")
    assert m.solve([(5, 8), (2, 4), (3, 9)]) == 2
    assert m.solve([(1, 5), (5, 10)]) == 1


def test_cses_1630() -> None:
    m = load_solution("cses-1630")
    assert m.solve([(6, 10), (8, 15), (5, 12)]) == 2
    assert m.solve([(3, 10)]) == 7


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


def test_cses_1645() -> None:
    m = load_solution("cses-1645")
    assert m.solve([2, 5, 1, 4, 8, 3, 2, 5]) == [0, 1, 0, 3, 4, 3, 3, 7]
    assert m.solve([5, 5, 5]) == [0, 0, 0]


def test_lc_84() -> None:
    m = load_solution("lc-84")
    assert m.solve([2, 1, 5, 6, 2, 3]) == 10
    assert m.solve([2, 4]) == 4
    assert m.solve([0]) == 0
    assert m.solve([5, 5, 5]) == 15


TESTED_SOLUTION_IDS = {
    "hr-py-hello-world",
    "hr-py-if-else",
    "hr-python-loops",
    "abc086-a",
    "abc081-a",
    "abc081-b",
    "abc087-b",
    "cses-1068",
    "cses-1083",
    "lc-217",
    "lc-242",
    "lc-1",
    "cses-1646",
    "lc-49",
    "lc-238",
    "lc-560",
    "cses-1662",
    "lc-128",
    "lc-704",
    "lc-35",
    "lc-34",
    "lc-74",
    "lc-153",
    "lc-33",
    "lc-875",
    "cses-1620",
    "cses-1085",
    # Wave 1
    "abc083-b",
    "abc088-b",
    "abc085-b",
    "cses-1069",
    "cses-1094",
    "cses-1070",
    "cses-1071",
    "abc086-c",
    "cses-1621",
    "abc085-c",
    "abc049-c",
    "cses-1755",
    "cses-1084",
    "cses-1090",
    "cses-1619",
    "cses-1630",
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
    "cses-1645",
    "lc-84",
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
