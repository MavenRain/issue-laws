Panic when marking the bit just past the end

Hi, and thanks for flagrow! I hit a crash while I was porting a small scheduler to it.

```rust
fn main() {
    // first argument: the bit, second argument: how many bits the set has
    let set = flagrow::mark_bit(64, 64);
    dbg!(set.is_ok());
}
```

The `dbg!` line is never reached. The output is:

```text
thread 'main' panicked at src/row.rs:41:
index out of bounds: the len is 64 but the index is 64
```

Bits are numbered from zero, so bit 64 is one too far for this set. The function already has a `Result` in its signature, so I expected `mark_bit(64, 64)` to give an `Err` here, not a panic.

Seen on the current main branch.
