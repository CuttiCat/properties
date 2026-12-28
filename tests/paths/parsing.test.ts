import assert from "node:assert/strict"
import { test } from "node:test"
import { formatPropertyPath } from "#/functions/paths/formatting.ts"
import { parsePropertyPath } from "#/functions/paths/parsing.ts"

test("parsePropertyPath parses simple string path", () => {
  assert.deepStrictEqual(parsePropertyPath("name"), ["name"])
  assert.deepStrictEqual(parsePropertyPath("user"), ["user"])
})

test("parsePropertyPath parses nested string path with dot notation", () => {
  assert.deepStrictEqual(parsePropertyPath("user.name"), ["user", "name"])
  assert.deepStrictEqual(parsePropertyPath("user.profile.age"), ["user", "profile", "age"])
})

test("parsePropertyPath parses numeric keys with bracket notation", () => {
  assert.deepStrictEqual(parsePropertyPath("items[0]"), ["items", 0])
  assert.deepStrictEqual(parsePropertyPath("items[1]"), ["items", 1])
  assert.deepStrictEqual(parsePropertyPath("[0]"), [0])
})

test("parsePropertyPath parses mixed string and numeric path", () => {
  assert.deepStrictEqual(parsePropertyPath("users[0].name"), ["users", 0, "name"])
  assert.deepStrictEqual(parsePropertyPath("data.items[2].value"), ["data", "items", 2, "value"])
})

test("parsePropertyPath handles invalid JavaScript identifiers", () => {
  assert.deepStrictEqual(parsePropertyPath('["my-key"]'), ["my-key"])
  assert.deepStrictEqual(parsePropertyPath('["123invalid"]'), ["123invalid"])
  assert.deepStrictEqual(parsePropertyPath('user["my-key"]'), ["user", "my-key"])
})

test("parsePropertyPath handles valid identifiers correctly", () => {
  assert.deepStrictEqual(parsePropertyPath("userName"), ["userName"])
  assert.deepStrictEqual(parsePropertyPath("user_name"), ["user_name"])
  assert.deepStrictEqual(parsePropertyPath("$user"), ["$user"])
  assert.deepStrictEqual(parsePropertyPath("_user"), ["_user"])
})

test("parsePropertyPath handles empty path", () => {
  assert.deepStrictEqual(parsePropertyPath(""), [])
})

test("parsePropertyPath handles single numeric key", () => {
  assert.deepStrictEqual(parsePropertyPath("[0]"), [0])
  assert.deepStrictEqual(parsePropertyPath("[42]"), [42])
})

test("parsePropertyPath handles complex paths", () => {
  assert.deepStrictEqual(parsePropertyPath("level1.level2.level3"), ["level1", "level2", "level3"])
  assert.deepStrictEqual(parsePropertyPath("items[0].nested[1].value"), [
    "items",
    0,
    "nested",
    1,
    "value",
  ])
})

test("parsePropertyPath handles paths starting with numeric key", () => {
  assert.deepStrictEqual(parsePropertyPath("[0].name"), [0, "name"])
  assert.deepStrictEqual(parsePropertyPath("[1].data.value"), [1, "data", "value"])
})

test("parsePropertyPath handles special characters in string keys", () => {
  assert.deepStrictEqual(parsePropertyPath('["key with spaces"]'), ["key with spaces"])
  assert.deepStrictEqual(parsePropertyPath('["key-with-dashes"]'), ["key-with-dashes"])
  assert.deepStrictEqual(parsePropertyPath('["key.with.dots"]'), ["key.with.dots"])
})

test("parsePropertyPath handles very long paths", () => {
  const longPath = Array.from({ length: 20 }, (_, i) => `level${i}`).join(".")
  const result = parsePropertyPath(longPath)
  assert.strictEqual(result.length, 20)
  assert.strictEqual(result[0], "level0")
  assert.strictEqual(result[19], "level19")
})

test("parsePropertyPath handles paths with mixed valid and invalid identifiers", () => {
  assert.deepStrictEqual(parsePropertyPath('valid["invalid-key"].valid2'), [
    "valid",
    "invalid-key",
    "valid2",
  ])
  assert.deepStrictEqual(parsePropertyPath('["123invalid"].valid'), ["123invalid", "valid"])
})

test("parsePropertyPath handles numeric string keys", () => {
  assert.deepStrictEqual(parsePropertyPath('["0"]'), ["0"])
  assert.deepStrictEqual(parsePropertyPath('["123"]'), ["123"])
  assert.deepStrictEqual(parsePropertyPath('user["0"]'), ["user", "0"])
})

test("parsePropertyPath handles keys starting with underscore", () => {
  assert.deepStrictEqual(parsePropertyPath("_private"), ["_private"])
  assert.deepStrictEqual(parsePropertyPath("_private.value"), ["_private", "value"])
})

test("parsePropertyPath handles keys starting with dollar sign", () => {
  assert.deepStrictEqual(parsePropertyPath("$ref"), ["$ref"])
  assert.deepStrictEqual(parsePropertyPath("$ref.target"), ["$ref", "target"])
})

test("parsePropertyPath handles keys with only dollar sign or underscore", () => {
  assert.deepStrictEqual(parsePropertyPath("$"), ["$"])
  assert.deepStrictEqual(parsePropertyPath("_"), ["_"])
  assert.deepStrictEqual(parsePropertyPath("$.value"), ["$", "value"])
  assert.deepStrictEqual(parsePropertyPath("_.value"), ["_", "value"])
})

test("parsePropertyPath handles keys with newlines and tabs", () => {
  assert.deepStrictEqual(parsePropertyPath('["key\\nwith\\nnewlines"]'), ["key\nwith\nnewlines"])
  assert.deepStrictEqual(parsePropertyPath('["key\\twith\\ttabs"]'), ["key\twith\ttabs"])
})

test("parsePropertyPath handles keys with quotes", () => {
  assert.deepStrictEqual(parsePropertyPath('["key\\"with\\"quotes"]'), ['key"with"quotes'])
  assert.deepStrictEqual(parsePropertyPath(`["key'with'quotes"]`), ["key'with'quotes"])
})

test("parsePropertyPath handles keys with backslashes", () => {
  assert.deepStrictEqual(parsePropertyPath('["key\\\\with\\\\backslashes"]'), [
    "key\\with\\backslashes",
  ])
})

test("parsePropertyPath handles very large numeric indices", () => {
  assert.deepStrictEqual(parsePropertyPath("items[999999]"), ["items", 999999])
  assert.deepStrictEqual(parsePropertyPath(`items[${Number.MAX_SAFE_INTEGER}]`), [
    "items",
    Number.MAX_SAFE_INTEGER,
  ])
})

test("parsePropertyPath handles negative numeric indices", () => {
  assert.deepStrictEqual(parsePropertyPath("items[-1]"), ["items", -1])
  assert.deepStrictEqual(parsePropertyPath("items[-100]"), ["items", -100])
})

test("parsePropertyPath handles paths with only numeric keys", () => {
  assert.deepStrictEqual(parsePropertyPath("[0][1][2]"), [0, 1, 2])
  assert.deepStrictEqual(parsePropertyPath("[42][100]"), [42, 100])
})

test("parsePropertyPath handles whitespace", () => {
  assert.deepStrictEqual(parsePropertyPath(" user . name "), ["user", "name"])
  assert.deepStrictEqual(parsePropertyPath("items[ 0 ]"), ["items", 0])
  assert.deepStrictEqual(parsePropertyPath("[ 42 ]"), [42])
})

test("parsePropertyPath handles example from requirements", () => {
  assert.deepStrictEqual(parsePropertyPath("some.object[1]"), ["some", "object", 1])
})

test("parsePropertyPath throws error for unclosed bracket", () => {
  assert.throws(() => parsePropertyPath("items[0"), SyntaxError)
  assert.throws(() => parsePropertyPath("user[name"), SyntaxError)
})

test("parsePropertyPath throws error for empty bracket", () => {
  assert.throws(() => parsePropertyPath("items[]"), SyntaxError)
  assert.throws(() => parsePropertyPath("user[]"), SyntaxError)
})

test("parsePropertyPath throws error for invalid character", () => {
  assert.throws(() => parsePropertyPath("user@name"), SyntaxError)
  assert.throws(() => parsePropertyPath("user#name"), SyntaxError)
})

test("parsePropertyPath throws error for path starting with dot", () => {
  assert.throws(() => parsePropertyPath(".property"), SyntaxError)
  assert.throws(() => parsePropertyPath(".user.name"), SyntaxError)
  assert.throws(() => parsePropertyPath(".[0]"), SyntaxError)
})

test("parsePropertyPath throws error for path ending with dot", () => {
  assert.throws(() => parsePropertyPath("user."), SyntaxError)
  assert.throws(() => parsePropertyPath("user.name."), SyntaxError)
  assert.throws(() => parsePropertyPath("items[0]."), SyntaxError)
})

test("parsePropertyPath ignores multiple consecutive whitespaces", () => {
  assert.deepStrictEqual(parsePropertyPath("user    .    name"), ["user", "name"])
  assert.deepStrictEqual(parsePropertyPath("items[    0    ]"), ["items", 0])
  assert.deepStrictEqual(parsePropertyPath("   user   .   name   "), ["user", "name"])
  assert.deepStrictEqual(parsePropertyPath("[    42    ]"), [42])
})

test("parsePropertyPath handles path with only whitespace", () => {
  assert.deepStrictEqual(parsePropertyPath("   "), [])
  assert.deepStrictEqual(parsePropertyPath("\t\t"), [])
  assert.deepStrictEqual(parsePropertyPath("\n\n"), [])
  assert.deepStrictEqual(parsePropertyPath(" \t\n "), [])
})

test("parsePropertyPath throws error for consecutive dots", () => {
  assert.throws(() => parsePropertyPath("user..name"), SyntaxError)
  assert.throws(() => parsePropertyPath("user...name"), SyntaxError)
  assert.throws(() => parsePropertyPath("..name"), SyntaxError)
})

test("parsePropertyPath throws error for dot after bracket without identifier", () => {
  assert.throws(() => parsePropertyPath("items[0]."), SyntaxError)
  assert.throws(() => parsePropertyPath("[0]."), SyntaxError)
  assert.throws(() => parsePropertyPath('user["key"].'), SyntaxError)
})

test("parsePropertyPath handles zero as numeric key", () => {
  assert.deepStrictEqual(parsePropertyPath("[0]"), [0])
  assert.deepStrictEqual(parsePropertyPath("items[0]"), ["items", 0])
  // In JavaScript, -0 and 0 are technically different values, although -0 === 0 === true
  // The parser correctly parses -0 as negative zero
  const result = parsePropertyPath("items[-0]")
  assert.strictEqual(result.length, 2)
  assert.strictEqual(result[0], "items")
  assert.strictEqual(result[1], -0)
  assert.strictEqual(Object.is(result[1], -0), true) // Verify this is specifically -0
})

test("parsePropertyPath handles very large negative numbers", () => {
  assert.deepStrictEqual(parsePropertyPath(`items[${-Number.MAX_SAFE_INTEGER}]`), [
    "items",
    -Number.MAX_SAFE_INTEGER,
  ])
  assert.deepStrictEqual(parsePropertyPath(`[${-Number.MAX_SAFE_INTEGER}]`), [
    -Number.MAX_SAFE_INTEGER,
  ])
})

test("parsePropertyPath handles whitespace in various positions", () => {
  assert.deepStrictEqual(parsePropertyPath("  user  .  name  "), ["user", "name"])
  assert.deepStrictEqual(parsePropertyPath("  [  0  ]  "), [0])
  assert.deepStrictEqual(parsePropertyPath("  items  [  0  ]  .  name  "), ["items", 0, "name"])
  assert.deepStrictEqual(parsePropertyPath('  user  [  "key"  ]  '), ["user", "key"])
})

test("parsePropertyPath throws error for bracket with only whitespace", () => {
  assert.throws(() => parsePropertyPath("items[ ]"), SyntaxError)
  assert.throws(() => parsePropertyPath("user[  ]"), SyntaxError)
  assert.throws(() => parsePropertyPath("[   ]"), SyntaxError)
})

test("parsePropertyPath handles empty string in brackets", () => {
  assert.deepStrictEqual(parsePropertyPath('[""]'), [""])
  assert.deepStrictEqual(parsePropertyPath('user[""]'), ["user", ""])
})

test("parsePropertyPath handles complex whitespace scenarios", () => {
  assert.deepStrictEqual(parsePropertyPath("\tuser\t.\tname\t"), ["user", "name"])
  assert.deepStrictEqual(parsePropertyPath("\nuser\n.\nname\n"), ["user", "name"])
  assert.deepStrictEqual(parsePropertyPath("user\r\n.\r\nname"), ["user", "name"])
})

test("parsePropertyPath throws error for invalid bracket sequences", () => {
  assert.throws(() => parsePropertyPath("items][0]"), SyntaxError)
  assert.throws(() => parsePropertyPath("items[0]["), SyntaxError)
  assert.throws(() => parsePropertyPath("][0]"), SyntaxError)
})

test("parsePropertyPath handles paths with whitespace around brackets", () => {
  assert.deepStrictEqual(parsePropertyPath("items [ 0 ] . name"), ["items", 0, "name"])
  assert.deepStrictEqual(parsePropertyPath("[ 0 ] [ 1 ]"), [0, 1])
  assert.deepStrictEqual(parsePropertyPath('user [ "key" ]'), ["user", "key"])
})

test("parsePropertyPath handles round-trip conversion", () => {
  const testCases = [
    ["name"],
    ["user", "name"],
    ["items", 0],
    [0],
    ["some", "object", 1],
    ["user", "my-key"],
    ["key with spaces"],
    ["123invalid"],
    ["$ref"],
    ["_private"],
  ]

  for (const path of testCases) {
    const stringified = formatPropertyPath(path)
    const parsed = parsePropertyPath(stringified)
    assert.deepStrictEqual(parsed, path, `Round-trip failed for ${JSON.stringify(path)}`)
  }
})

test("parsePropertyPath reads keys in single quotes", () => {
  assert.deepStrictEqual(parsePropertyPath("a['b c']"), ["a", "b c"])
  assert.deepStrictEqual(parsePropertyPath(`a['it\\'s "ok"\\n']`), ["a", 'it\'s "ok"\n'])
})

test("parsePropertyPath says where the path goes wrong", () => {
  for (const [path, position] of [
    ["user..name", 4],
    ["items[0", 5],
    ["user name", 5],
    ["[0]name", 3],
    ["  .name", 2],
    ["a[007]", 1],
    ["a['b\"]", 1],
    ['a["\\x"]', 1],
  ] as const) {
    assert.throws(() => parsePropertyPath(path), {
      name: "SyntaxError",
      message: `path must be like a.b[0]["c"], got ${JSON.stringify(path)}, wrong from position ${position}`,
    })
  }
})

test("parsePropertyPath reads back any path formatPropertyPath writes", () => {
  for (const path of [
    [1.5],
    ["a", 1e21, -2.5e-7],
    ["", "__proto__", "é", "🔑"],
    ['q"x', "it's", "b\\c", "b]c", "line\nbreak", "\u2028", "a.b", "Symbol(x)"],
  ]) {
    assert.deepStrictEqual(parsePropertyPath(formatPropertyPath(path)), path)
  }
})
