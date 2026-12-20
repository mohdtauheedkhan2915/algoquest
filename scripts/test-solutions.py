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
