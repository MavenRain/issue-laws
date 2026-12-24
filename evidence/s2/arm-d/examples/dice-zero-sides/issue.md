dice_pool accepts dice with no sides

`dice_pool(3, 0)` must return an error: a die with zero sides cannot be rolled. Today it hands back a pool of three such dice and the mistake only shows up later.

```rust
let pool = tumblebone::dice_pool(3, 0)?; // no error here
let total = pool.roll(&mut rng); // hangs
```
