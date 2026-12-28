import assert from "node:assert/strict"
import { test } from "node:test"
import { formatPropertyPath } from "#/functions/paths/formatting.ts"

test("formatPropertyPath converts simple string path", () => {
  assert.strictEqual(formatPropertyPath(["name"]), "name")
  assert.strictEqual(formatPropertyPath(["user"]), "user")
})

test("formatPropertyPath converts nested string path with dot notation", () => {
  assert.strictEqual(formatPropertyPath(["user", "name"]), "user.name")
  assert.strictEqual(formatPropertyPath(["user", "profile", "age"]), "user.profile.age")
})

test("formatPropertyPath converts numeric keys with bracket notation", () => {
  assert.strictEqual(formatPropertyPath(["items", 0]), "items[0]")
  assert.strictEqual(formatPropertyPath(["items", 1]), "items[1]")
  assert.strictEqual(formatPropertyPath([0]), "[0]")
})

test("formatPropertyPath converts mixed string and numeric path", () => {
  assert.strictEqual(formatPropertyPath(["users", 0, "name"]), "users[0].name")
  assert.strictEqual(formatPropertyPath(["data", "items", 2, "value"]), "data.items[2].value")
})

test("formatPropertyPath handles invalid JavaScript identifiers", () => {
  assert.strictEqual(formatPropertyPath(["my-key"]), '["my-key"]')
  assert.strictEqual(formatPropertyPath(["123invalid"]), '["123invalid"]')
  assert.strictEqual(formatPropertyPath(["user", "my-key"]), 'user["my-key"]')
})

test("formatPropertyPath handles valid identifiers correctly", () => {
  assert.strictEqual(formatPropertyPath(["userName"]), "userName")
  assert.strictEqual(formatPropertyPath(["user_name"]), "user_name")
  assert.strictEqual(formatPropertyPath(["$user"]), "$user")
  assert.strictEqual(formatPropertyPath(["_user"]), "_user")
})

test("formatPropertyPath handles empty path", () => {
  assert.strictEqual(formatPropertyPath([]), "")
})

test("formatPropertyPath handles single numeric key", () => {
  assert.strictEqual(formatPropertyPath([0]), "[0]")
  assert.strictEqual(formatPropertyPath([42]), "[42]")
})

test("formatPropertyPath handles complex paths", () => {
  assert.strictEqual(formatPropertyPath(["level1", "level2", "level3"]), "level1.level2.level3")
  assert.strictEqual(
    formatPropertyPath(["items", 0, "nested", 1, "value"]),
    "items[0].nested[1].value"
  )
})

test("formatPropertyPath handles paths starting with numeric key", () => {
  assert.strictEqual(formatPropertyPath([0, "name"]), "[0].name")
  assert.strictEqual(formatPropertyPath([1, "data", "value"]), "[1].data.value")
})

test("formatPropertyPath handles special characters in string keys", () => {
  assert.strictEqual(formatPropertyPath(["key with spaces"]), '["key with spaces"]')
  assert.strictEqual(formatPropertyPath(["key-with-dashes"]), '["key-with-dashes"]')
  assert.strictEqual(formatPropertyPath(["key.with.dots"]), '["key.with.dots"]')
})

test("formatPropertyPath handles symbol keys", () => {
  const sym = Symbol("test")
  assert.strictEqual(formatPropertyPath([sym]), `[${String(sym)}]`)
  assert.strictEqual(formatPropertyPath(["user", sym]), `user[${String(sym)}]`)
})

test("formatPropertyPath handles multiple symbols", () => {
  const sym1 = Symbol("key1")
  const sym2 = Symbol("key2")
  assert.strictEqual(formatPropertyPath([sym1, sym2]), `[${String(sym1)}][${String(sym2)}]`)
})

test("formatPropertyPath handles very long paths", () => {
  const longPath = Array.from({ length: 20 }, (_, i) => `level${i}`)
  const result = formatPropertyPath(longPath)
  assert(result.startsWith("level0.level1"))
  assert(result.includes("level19"))
})

test("formatPropertyPath handles paths with mixed valid and invalid identifiers", () => {
  assert.strictEqual(
    formatPropertyPath(["valid", "invalid-key", "valid2"]),
    'valid["invalid-key"].valid2'
  )
  assert.strictEqual(formatPropertyPath(["123invalid", "valid"]), '["123invalid"].valid')
})

test("formatPropertyPath handles numeric string keys", () => {
  assert.strictEqual(formatPropertyPath(["0"]), '["0"]')
  assert.strictEqual(formatPropertyPath(["123"]), '["123"]')
  assert.strictEqual(formatPropertyPath(["user", "0"]), 'user["0"]')
})

test("formatPropertyPath handles keys starting with underscore", () => {
  assert.strictEqual(formatPropertyPath(["_private"]), "_private")
  assert.strictEqual(formatPropertyPath(["_private", "value"]), "_private.value")
})

test("formatPropertyPath handles keys starting with dollar sign", () => {
  assert.strictEqual(formatPropertyPath(["$ref"]), "$ref")
  assert.strictEqual(formatPropertyPath(["$ref", "target"]), "$ref.target")
})

test("formatPropertyPath handles keys with only dollar sign or underscore", () => {
  assert.strictEqual(formatPropertyPath(["$"]), "$")
  assert.strictEqual(formatPropertyPath(["_"]), "_")
  assert.strictEqual(formatPropertyPath(["$", "value"]), "$.value")
  assert.strictEqual(formatPropertyPath(["_", "value"]), "_.value")
})

test("formatPropertyPath handles keys with newlines and tabs", () => {
  assert.strictEqual(formatPropertyPath(["key\nwith\nnewlines"]), '["key\\nwith\\nnewlines"]')
  assert.strictEqual(formatPropertyPath(["key\twith\ttabs"]), '["key\\twith\\ttabs"]')
})

test("formatPropertyPath handles keys with quotes", () => {
  assert.strictEqual(formatPropertyPath(['key"with"quotes']), '["key\\"with\\"quotes"]')
  assert.strictEqual(formatPropertyPath(["key'with'quotes"]), "[\"key'with'quotes\"]")
})

test("formatPropertyPath handles keys with backslashes", () => {
  assert.strictEqual(
    formatPropertyPath(["key\\with\\backslashes"]),
    '["key\\\\with\\\\backslashes"]'
  )
})

test("formatPropertyPath handles very large numeric indices", () => {
  assert.strictEqual(formatPropertyPath(["items", 999999]), "items[999999]")
  assert.strictEqual(
    formatPropertyPath(["items", Number.MAX_SAFE_INTEGER]),
    `items[${Number.MAX_SAFE_INTEGER}]`
  )
})

test("formatPropertyPath handles negative numeric indices", () => {
  assert.strictEqual(formatPropertyPath(["items", -1]), "items[-1]")
  assert.strictEqual(formatPropertyPath(["items", -100]), "items[-100]")
})

test("formatPropertyPath handles floating point numeric keys", () => {
  assert.strictEqual(formatPropertyPath(["data", 1.5]), "data[1.5]")
  assert.strictEqual(formatPropertyPath(["data", 0.1]), "data[0.1]")
})

test("formatPropertyPath handles paths with only numeric keys", () => {
  assert.strictEqual(formatPropertyPath([0, 1, 2]), "[0][1][2]")
  assert.strictEqual(formatPropertyPath([42, 100]), "[42][100]")
})

test("formatPropertyPath handles paths with only symbols", () => {
  const sym1 = Symbol("a")
  const sym2 = Symbol("b")
  assert.strictEqual(formatPropertyPath([sym1, sym2]), `[${String(sym1)}][${String(sym2)}]`)
})

test("formatPropertyPath quotes keys that only look like numbers or identifiers", () => {
  assert.strictEqual(
    formatPropertyPath([Number.NaN, Number.POSITIVE_INFINITY]),
    '["NaN"]["Infinity"]'
  )
  assert.strictEqual(formatPropertyPath([Symbol.for('a"b')]), '[Symbol.for("a\\"b")]')
})
