Docs: what does with_spans change?

I am writing a small calculator on top of sumlexer, and I cannot work out from the docs what `Lexer::with_spans` is for. The page has one sentence about it and no example.

Two things I would like to read there:

- Are the offsets relative to the current line or to the whole input?
- Is there a cost when I leave it off?

I looked in the tests too, but they all use the default lexer. A short example in the module docs would help a lot. Thanks for the crate, the rest was easy to pick up!
