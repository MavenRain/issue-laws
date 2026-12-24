Wrap-around is off by one in slot_after

loopring 0.3.1, rustc 1.79, Linux

I step a cursor round a ring of 8 slots. When the cursor is on the last slot, it walks off the end:

```rust
use loopring::slot_after;

let next = slot_after(7, 8);
// next is 8, so buf[next] is out of range
```

The second argument is the number of slots, so the last valid slot is 7. `slot_after(7, 8)` should return `0`.

I think the comparison in there is `>` where it needs `>=`.
