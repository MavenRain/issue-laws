Parallel peel shuffles jobs of equal rank

I moved a job runner to the parallel function in heapling and some of our snapshot tests began to fail. After some digging, this is the smallest case I have:

```rust
use heapling::{peel_ranked, peel_ranked_par};

// (rank, job id)
let jobs = vec![(2, 10), (1, 11), (2, 12), (1, 13)];
let a = peel_ranked(&jobs);
let b = peel_ranked_par(&jobs);
// a and b differ, but not on every run
```

What I found so far:

- With one thread I see no difference.
- With two or more threads, about one run in five is different.
- It looks like the chunks are merged in the order in which the threads finish.

The README calls the parallel function a drop-in replacement, and I read that literally: `peel_ranked` and `peel_ranked_par` should give the same result for each input, ties included.

I can send a patch that tags each job with its index before the split. Would you take that?
