Is an empty slice allowed?

The docs of sumnibble do not say, and right now an empty slice takes our whole process down:

```rust
use sumnibble::nibble_sum;

let frame: Vec<u8> = Vec::new();
nibble_sum(&frame);
// index out of bounds: the len is 0 but the index is 0
```

I had a quick look at the source. The sum starts from `data[0]`, which explains it.

We read frames from a serial port and cannot promise anything about what is in them. No input should make `nibble_sum` panic. The result for an empty frame is your choice, we throw those away anyway.
