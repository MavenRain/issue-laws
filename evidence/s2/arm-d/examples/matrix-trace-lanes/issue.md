Lane version of the trace drops the last cells

The lanes are only there for speed. For every grid, `trace_sum` and `trace_sum_lanes` should return the same number.

They do not when the side of the grid is not a multiple of 4. The lane code adds the diagonal four cells at a time and never comes back for the rest.

```rust
let grid = gridlet::Grid::filled(6, 1);
let plain = gridlet::trace_sum(&grid);
let lanes = gridlet::trace_sum_lanes(&grid);
assert_eq!(plain, lanes); // fails, the lane sum is too small
```

A scalar loop over the remainder would fix it.
