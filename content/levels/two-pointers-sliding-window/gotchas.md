# Level-Specific Python Gotchas

### 1. Don't slice substrings inside `while` loops
In *Minimum Window Substring*, saving `ans = s[l:r+1]` every time you improve the best window copies strings repeatedly. Store `(best_len, best_l)` and return `s[best_l : best_l + best_len]` once.

### 2. Skip duplicates symmetrically in `3Sum`
Skipping duplicates *before* checking causes you to miss `[-1, -1, 2]`. Advance duplicate indices for `i` (`if i > 0 and nums[i] == nums[i-1]: continue`) and only skip duplicate `l`/`r` **after** recording a valid triplet.

### 3. Check `need` vs `formed` counts accurately in `Minimum Window Substring`
`formed == len(need)` compares **distinct required characters satisfied**, NOT `sum(need.values())`!
