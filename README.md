# Fastest Nested JSON Flattener to Dotted CSV

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/linjiangyu52-coder/makefun-jsonflat-p423-dec17/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/linjiangyu52-coder/makefun-jsonflat-p423-dec17/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the make.fun competition
[Fastest Nested JSON Flattener to Dotted CSV](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce).

`main.ts` (plain JavaScript, run by Node 22) reads the JSON array of objects
from `/input/<id>.in` and writes the deterministic CSV table to
`/output/<id>.out`: nested plain objects flattened with `.` keys, arrays kept
as compact JSON strings, null/missing fields as empty cells, column names
sorted lexicographically (JavaScript default order) for the header, input row
order preserved, and RFC 4180 quoting for fields containing commas, quotes or
newlines, with LF line ends.

Design: two phases. Phase 1 walks each row once, storing interleaved
provisional-column/cell pairs with cells already CSV-escaped. Phase 2 sorts
the column names once, builds a provisional-to-final remap, then materialises
each row by filling a reused dense cell array and joining it; the whole table
is assembled with a single final join.
