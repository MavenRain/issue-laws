Green channel is damaged by packing

I use swatchbox for the palette of a small LED panel. A colour there is three channels of five bits each, packed in one `u16`.

Any colour that goes through `pack_rgb5` and then `unpack_rgb5` should come back unchanged. Red and blue survive, but green does not once it is above 15:

```rust
let word = pack_rgb5((4, 20, 9));
let (r, g, b) = unpack_rgb5(word);
// g is 4 now
```

My guess: the mask for the middle channel is `0x0f` and should be `0x1f`. I have not tried a fix yet.
