# Fastest Nested JSON Flattener to Dotted CSV

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/c/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/qaz19qpl/json-flattener-20261217/rank.svg)](https://make.fun/c/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/qaz19qpl/json-flattener-20261217/reward.svg)](https://make.fun/c/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the make.fun bounty
[Fastest Nested JSON Flattener to Dotted CSV](https://make.fun/c/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce):
flatten a JSON array of objects into one CSV table with dotted column
names sorted in JavaScript's default string order, arrays kept as compact
JSON, null and missing fields as empty cells, and RFC 4180 quoting with
LF line ends.

`main.ts` (plain JavaScript, Node.js 22 standard library only) reads the
single file in `/input` (or `$MAKEFUN_INPUT_DIR`) and writes the table to
`/output` (or `$MAKEFUN_OUTPUT_DIR`). It parses once with `JSON.parse`,
walks each row recursively into flat cell arrays indexed through a
null-prototype column registry, then joins each row through one reused
cells array.
