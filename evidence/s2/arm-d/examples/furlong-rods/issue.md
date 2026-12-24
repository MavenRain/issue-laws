Furlongs to rods and back loses one

```rust
use oldmeasure::{furlongs_to_rods, rods_to_furlongs};

let rods = furlongs_to_rods(3);
let back = rods_to_furlongs(rods);
// back is 2, I started with 3
```

A furlong is 40 rods and both functions work on integers, so nothing can get lost on the way out. Whatever number of furlongs I start with, `furlongs_to_rods` followed by `rods_to_furlongs` should give me that number back.

I ask this for one direction only. A length of 50 rods is not a whole number of furlongs, so the reverse trip has to round.
