import { test } from "node:test"
import assert from "node:assert"
import { parsePropertyPath } from "#/functions/paths/parsing.ts"
import { propertyPathToString } from "#/functions/paths/to-string.ts"

test("parsePropertyPath: should parse simple string path", () => {
  assert.deepStrictEqual(parsePropertyPath("name"), ["name"])
  assert.deepStrictEqual(parsePropertyPath("user"), ["user"])
})

test("parsePropertyPath: should parse nested string path with dot notation", () => {
  assert.deepStrictEqual(parsePropertyPath("user.name"), ["user", "name"])
  assert.deepStrictEqual(parsePropertyPath("user.profile.age"), ["user", "profile", "age"])
})

test("parsePropertyPath: should parse numeric keys with bracket notation", () => {
  assert.deepStrictEqual(parsePropertyPath("items[0]"), ["items", 0])
  assert.deepStrictEqual(parsePropertyPath("items[1]"), ["items", 1])
  assert.deepStrictEqual(parsePropertyPath("[0]"), [0])
})

test("parsePropertyPath: should parse mixed string and numeric path", () => {
  assert.deepStrictEqual(parsePropertyPath("users[0].name"), ["users", 0, "name"])
  assert.deepStrictEqual(parsePropertyPath("data.items[2].value"), ["data", "items", 2, "value"])
})

test("parsePropertyPath: should handle invalid JavaScript identifiers", () => {
  assert.deepStrictEqual(parsePropertyPath('["my-key"]'), ["my-key"])
  assert.deepStrictEqual(parsePropertyPath('["123invalid"]'), ["123invalid"])
  assert.deepStrictEqual(parsePropertyPath('user["my-key"]'), ["user", "my-key"])
})

test("parsePropertyPath: should handle valid identifiers correctly", () => {
  assert.deepStrictEqual(parsePropertyPath("userName"), ["userName"])
  assert.deepStrictEqual(parsePropertyPath("user_name"), ["user_name"])
  assert.deepStrictEqual(parsePropertyPath("$user"), ["$user"])
  assert.deepStrictEqual(parsePropertyPath("_user"), ["_user"])
})

test("parsePropertyPath: should handle empty path", () => {
  assert.deepStrictEqual(parsePropertyPath(""), [])
})

test("parsePropertyPath: should handle single numeric key", () => {
  assert.deepStrictEqual(parsePropertyPath("[0]"), [0])
  assert.deepStrictEqual(parsePropertyPath("[42]"), [42])
})

test("parsePropertyPath: should handle complex paths", () => {
  assert.deepStrictEqual(parsePropertyPath("level1.level2.level3"), ["level1", "level2", "level3"])
  assert.deepStrictEqual(parsePropertyPath("items[0].nested[1].value"), [
    "items",
    0,
    "nested",
    1,
    "value",
  ])
})

test("parsePropertyPath: should handle paths starting with numeric key", () => {
  assert.deepStrictEqual(parsePropertyPath("[0].name"), [0, "name"])
  assert.deepStrictEqual(parsePropertyPath("[1].data.value"), [1, "data", "value"])
})

test("parsePropertyPath: should handle special characters in string keys", () => {
  assert.deepStrictEqual(parsePropertyPath('["key with spaces"]'), ["key with spaces"])
  assert.deepStrictEqual(parsePropertyPath('["key-with-dashes"]'), ["key-with-dashes"])
  assert.deepStrictEqual(parsePropertyPath('["key.with.dots"]'), ["key.with.dots"])
})

test("parsePropertyPath: should handle very long paths", () => {
  const longPath = Array.from({ length: 20 }, (_, i) => `level${i}`).join(".")
  const result = parsePropertyPath(longPath)
  assert.strictEqual(result.length, 20)
  assert.strictEqual(result[0], "level0")
  assert.strictEqual(result[19], "level19")
})

test("parsePropertyPath: should handle paths with mixed valid and invalid identifiers", () => {
  assert.deepStrictEqual(parsePropertyPath('valid["invalid-key"].valid2'), [
    "valid",
    "invalid-key",
    "valid2",
  ])
  assert.deepStrictEqual(parsePropertyPath('["123invalid"].valid'), ["123invalid", "valid"])
})

test("parsePropertyPath: should handle numeric string keys", () => {
  assert.deepStrictEqual(parsePropertyPath('["0"]'), ["0"])
  assert.deepStrictEqual(parsePropertyPath('["123"]'), ["123"])
  assert.deepStrictEqual(parsePropertyPath('user["0"]'), ["user", "0"])
})

test("parsePropertyPath: should handle keys starting with underscore", () => {
  assert.deepStrictEqual(parsePropertyPath("_private"), ["_private"])
  assert.deepStrictEqual(parsePropertyPath("_private.value"), ["_private", "value"])
})

test("parsePropertyPath: should handle keys starting with dollar sign", () => {
  assert.deepStrictEqual(parsePropertyPath("$ref"), ["$ref"])
  assert.deepStrictEqual(parsePropertyPath("$ref.target"), ["$ref", "target"])
})

test("parsePropertyPath: should handle keys with only dollar sign or underscore", () => {
  assert.deepStrictEqual(parsePropertyPath("$"), ["$"])
  assert.deepStrictEqual(parsePropertyPath("_"), ["_"])
  assert.deepStrictEqual(parsePropertyPath("$.value"), ["$", "value"])
  assert.deepStrictEqual(parsePropertyPath("_.value"), ["_", "value"])
})

test("parsePropertyPath: should handle keys with newlines and tabs", () => {
  assert.deepStrictEqual(parsePropertyPath('["key\\nwith\\nnewlines"]'), ["key\nwith\nnewlines"])
  assert.deepStrictEqual(parsePropertyPath('["key\\twith\\ttabs"]'), ["key\twith\ttabs"])
})

test("parsePropertyPath: should handle keys with quotes", () => {
  assert.deepStrictEqual(parsePropertyPath('["key\\"with\\"quotes"]'), ['key"with"quotes'])
  assert.deepStrictEqual(parsePropertyPath(`["key'with'quotes"]`), ["key'with'quotes"])
})

test("parsePropertyPath: should handle keys with backslashes", () => {
  assert.deepStrictEqual(parsePropertyPath('["key\\\\with\\\\backslashes"]'), [
    "key\\with\\backslashes",
  ])
})

test("parsePropertyPath: should handle very large numeric indices", () => {
  assert.deepStrictEqual(parsePropertyPath("items[999999]"), ["items", 999999])
  assert.deepStrictEqual(parsePropertyPath(`items[${Number.MAX_SAFE_INTEGER}]`), [
    "items",
    Number.MAX_SAFE_INTEGER,
  ])
})

test("parsePropertyPath: should handle negative numeric indices", () => {
  assert.deepStrictEqual(parsePropertyPath("items[-1]"), ["items", -1])
  assert.deepStrictEqual(parsePropertyPath("items[-100]"), ["items", -100])
})

test("parsePropertyPath: should handle paths with only numeric keys", () => {
  assert.deepStrictEqual(parsePropertyPath("[0][1][2]"), [0, 1, 2])
  assert.deepStrictEqual(parsePropertyPath("[42][100]"), [42, 100])
})

test("parsePropertyPath: should handle whitespace", () => {
  assert.deepStrictEqual(parsePropertyPath(" user . name "), ["user", "name"])
  assert.deepStrictEqual(parsePropertyPath("items[ 0 ]"), ["items", 0])
  assert.deepStrictEqual(parsePropertyPath("[ 42 ]"), [42])
})

test("parsePropertyPath: should handle example from requirements", () => {
  assert.deepStrictEqual(parsePropertyPath("some.object[1]"), ["some", "object", 1])
})

test("parsePropertyPath: should throw error for unclosed bracket", () => {
  assert.throws(() => parsePropertyPath("items[0"))
  assert.throws(() => parsePropertyPath("user[name"))
})

test("parsePropertyPath: should throw error for empty bracket", () => {
  assert.throws(() => parsePropertyPath("items[]"))
  assert.throws(() => parsePropertyPath("user[]"))
})

test("parsePropertyPath: should throw error for invalid character", () => {
  assert.throws(() => parsePropertyPath("user@name"))
  assert.throws(() => parsePropertyPath("user#name"))
})

test("parsePropertyPath: should throw error for path starting with dot", () => {
  assert.throws(() => parsePropertyPath(".property"))
  assert.throws(() => parsePropertyPath(".user.name"))
  assert.throws(() => parsePropertyPath(".[0]"))
})

test("parsePropertyPath: should throw error for path ending with dot", () => {
  assert.throws(() => parsePropertyPath("user."))
  assert.throws(() => parsePropertyPath("user.name."))
  assert.throws(() => parsePropertyPath("items[0]."))
})

test("parsePropertyPath: should ignore multiple consecutive whitespaces", () => {
  assert.deepStrictEqual(parsePropertyPath("user    .    name"), ["user", "name"])
  assert.deepStrictEqual(parsePropertyPath("items[    0    ]"), ["items", 0])
  assert.deepStrictEqual(parsePropertyPath("   user   .   name   "), ["user", "name"])
  assert.deepStrictEqual(parsePropertyPath("[    42    ]"), [42])
})

test("parsePropertyPath: should handle path with only whitespace", () => {
  assert.deepStrictEqual(parsePropertyPath("   "), [])
  assert.deepStrictEqual(parsePropertyPath("\t\t"), [])
  assert.deepStrictEqual(parsePropertyPath("\n\n"), [])
  assert.deepStrictEqual(parsePropertyPath(" \t\n "), [])
})

test("parsePropertyPath: should throw error for consecutive dots", () => {
  assert.throws(() => parsePropertyPath("user..name"))
  assert.throws(() => parsePropertyPath("user...name"))
  assert.throws(() => parsePropertyPath("..name"))
})

test("parsePropertyPath: should throw error for dot after bracket without identifier", () => {
  assert.throws(() => parsePropertyPath("items[0]."))
  assert.throws(() => parsePropertyPath("[0]."))
  assert.throws(() => parsePropertyPath('user["key"].'))
})

test("parsePropertyPath: should handle zero as numeric key", () => {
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

test("parsePropertyPath: should handle very large negative numbers", () => {
  assert.deepStrictEqual(parsePropertyPath(`items[${-Number.MAX_SAFE_INTEGER}]`), [
    "items",
    -Number.MAX_SAFE_INTEGER,
  ])
  assert.deepStrictEqual(parsePropertyPath(`[${-Number.MAX_SAFE_INTEGER}]`), [
    -Number.MAX_SAFE_INTEGER,
  ])
})

test("parsePropertyPath: should handle whitespace in various positions", () => {
  assert.deepStrictEqual(parsePropertyPath("  user  .  name  "), ["user", "name"])
  assert.deepStrictEqual(parsePropertyPath("  [  0  ]  "), [0])
  assert.deepStrictEqual(parsePropertyPath("  items  [  0  ]  .  name  "), ["items", 0, "name"])
  assert.deepStrictEqual(parsePropertyPath('  user  [  "key"  ]  '), ["user", "key"])
})

test("parsePropertyPath: should throw error for bracket with only whitespace", () => {
  assert.throws(() => parsePropertyPath("items[ ]"))
  assert.throws(() => parsePropertyPath("user[  ]"))
  assert.throws(() => parsePropertyPath("[   ]"))
})

test("parsePropertyPath: should handle empty string in brackets", () => {
  assert.deepStrictEqual(parsePropertyPath('[""]'), [""])
  assert.deepStrictEqual(parsePropertyPath('user[""]'), ["user", ""])
})

test("parsePropertyPath: should handle complex whitespace scenarios", () => {
  assert.deepStrictEqual(parsePropertyPath("\tuser\t.\tname\t"), ["user", "name"])
  assert.deepStrictEqual(parsePropertyPath("\nuser\n.\nname\n"), ["user", "name"])
  assert.deepStrictEqual(parsePropertyPath("user\r\n.\r\nname"), ["user", "name"])
})

test("parsePropertyPath: should throw error for invalid bracket sequences", () => {
  assert.throws(() => parsePropertyPath("items][0]"))
  assert.throws(() => parsePropertyPath("items[0]["))
  assert.throws(() => parsePropertyPath("][0]"))
})

test("parsePropertyPath: should handle paths with whitespace around brackets", () => {
  assert.deepStrictEqual(parsePropertyPath("items [ 0 ] . name"), ["items", 0, "name"])
  assert.deepStrictEqual(parsePropertyPath("[ 0 ] [ 1 ]"), [0, 1])
  assert.deepStrictEqual(parsePropertyPath('user [ "key" ]'), ["user", "key"])
})

test("parsePropertyPath: should handle round-trip conversion", () => {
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
    const stringified = propertyPathToString(path)
    const parsed = parsePropertyPath(stringified)
    assert.deepStrictEqual(parsed, path, `Round-trip failed for ${JSON.stringify(path)}`)
  }
})
