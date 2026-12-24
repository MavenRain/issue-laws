Divide by zero when the column width is 0

Version: foldcolumn 1.2.0

Our terminal pane can shrink to nothing while the user drags the divider. We then pass a width of zero:

```rust
let rows = foldcolumn::fold_columns(text, 0);
// attempt to divide by zero
```

I do not mind what comes back in that case. An empty list is fine, and so is one long row. What matters to us is that `fold_columns` never panics, whatever text and width it is given.

For now we check the width before each call.
