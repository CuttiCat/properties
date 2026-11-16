import { test } from "node:test"
import assert from "node:assert"
import { propertyPathToString } from "#/functions/paths/to-string.ts"

test("propertyPathToString: should convert simple string path", () => {
  assert.strictEqual(propertyPathToString(["name"]), "name")
  assert.strictEqual(propertyPathToString(["user"]), "user")
})

test("propertyPathToString: should convert nested string path with dot notation", () => {
  assert.strictEqual(propertyPathToString(["user", "name"]), "user.name")
  assert.strictEqual(propertyPathToString(["user", "profile", "age"]), "user.profile.age")
})

test("propertyPathToString: should convert numeric keys with bracket notation", () => {
  assert.strictEqual(propertyPathToString(["items", 0]), "items[0]")
  assert.strictEqual(propertyPathToString(["items", 1]), "items[1]")
  assert.strictEqual(propertyPathToString([0]), "[0]")
})

test("propertyPathToString: should convert mixed string and numeric path", () => {
  assert.strictEqual(propertyPathToString(["users", 0, "name"]), "users[0].name")
  assert.strictEqual(propertyPathToString(["data", "items", 2, "value"]), "data.items[2].value")
})

test("propertyPathToString: should handle invalid JavaScript identifiers", () => {
  assert.strictEqual(propertyPathToString(["my-key"]), '["my-key"]')
  assert.strictEqual(propertyPathToString(["123invalid"]), '["123invalid"]')
  assert.strictEqual(propertyPathToString(["user", "my-key"]), 'user["my-key"]')
})

test("propertyPathToString: should handle valid identifiers correctly", () => {
  assert.strictEqual(propertyPathToString(["userName"]), "userName")
  assert.strictEqual(propertyPathToString(["user_name"]), "user_name")
  assert.strictEqual(propertyPathToString(["$user"]), "$user")
  assert.strictEqual(propertyPathToString(["_user"]), "_user")
})

test("propertyPathToString: should handle empty path", () => {
  assert.strictEqual(propertyPathToString([]), "")
})

test("propertyPathToString: should handle single numeric key", () => {
  assert.strictEqual(propertyPathToString([0]), "[0]")
  assert.strictEqual(propertyPathToString([42]), "[42]")
})

test("propertyPathToString: should handle complex paths", () => {
  assert.strictEqual(propertyPathToString(["level1", "level2", "level3"]), "level1.level2.level3")
  assert.strictEqual(
    propertyPathToString(["items", 0, "nested", 1, "value"]),
    "items[0].nested[1].value"
  )
})

test("propertyPathToString: should handle paths starting with numeric key", () => {
  assert.strictEqual(propertyPathToString([0, "name"]), "[0].name")
  assert.strictEqual(propertyPathToString([1, "data", "value"]), "[1].data.value")
})

test("propertyPathToString: should handle special characters in string keys", () => {
  assert.strictEqual(propertyPathToString(["key with spaces"]), '["key with spaces"]')
  assert.strictEqual(propertyPathToString(["key-with-dashes"]), '["key-with-dashes"]')
  assert.strictEqual(propertyPathToString(["key.with.dots"]), '["key.with.dots"]')
})

test("propertyPathToString: should handle symbol keys", () => {
  const sym = Symbol("test")
  assert.strictEqual(propertyPathToString([sym]), `[${String(sym)}]`)
  assert.strictEqual(propertyPathToString(["user", sym]), `user[${String(sym)}]`)
})

test("propertyPathToString: should handle multiple symbols", () => {
  const sym1 = Symbol("key1")
  const sym2 = Symbol("key2")
  assert.strictEqual(propertyPathToString([sym1, sym2]), `[${String(sym1)}][${String(sym2)}]`)
})

test("propertyPathToString: should handle very long paths", () => {
  const longPath = Array.from({ length: 20 }, (_, i) => `level${i}`)
  const result = propertyPathToString(longPath)
  assert(result.startsWith("level0.level1"))
  assert(result.includes("level19"))
})

test("propertyPathToString: should handle paths with mixed valid and invalid identifiers", () => {
  assert.strictEqual(
    propertyPathToString(["valid", "invalid-key", "valid2"]),
    'valid["invalid-key"].valid2'
  )
  assert.strictEqual(propertyPathToString(["123invalid", "valid"]), '["123invalid"].valid')
})

test("propertyPathToString: should handle numeric string keys", () => {
  assert.strictEqual(propertyPathToString(["0"]), '["0"]')
  assert.strictEqual(propertyPathToString(["123"]), '["123"]')
  assert.strictEqual(propertyPathToString(["user", "0"]), 'user["0"]')
})

test("propertyPathToString: should handle keys starting with underscore", () => {
  assert.strictEqual(propertyPathToString(["_private"]), "_private")
  assert.strictEqual(propertyPathToString(["_private", "value"]), "_private.value")
})

test("propertyPathToString: should handle keys starting with dollar sign", () => {
  assert.strictEqual(propertyPathToString(["$ref"]), "$ref")
  assert.strictEqual(propertyPathToString(["$ref", "target"]), "$ref.target")
})

test("propertyPathToString: should handle keys with only dollar sign or underscore", () => {
  assert.strictEqual(propertyPathToString(["$"]), "$")
  assert.strictEqual(propertyPathToString(["_"]), "_")
  assert.strictEqual(propertyPathToString(["$", "value"]), "$.value")
  assert.strictEqual(propertyPathToString(["_", "value"]), "_.value")
})

test("propertyPathToString: should handle keys with newlines and tabs", () => {
  assert.strictEqual(propertyPathToString(["key\nwith\nnewlines"]), '["key\\nwith\\nnewlines"]')
  assert.strictEqual(propertyPathToString(["key\twith\ttabs"]), '["key\\twith\\ttabs"]')
})

test("propertyPathToString: should handle keys with quotes", () => {
  assert.strictEqual(propertyPathToString(['key"with"quotes']), '["key\\"with\\"quotes"]')
  assert.strictEqual(propertyPathToString(["key'with'quotes"]), "[\"key'with'quotes\"]")
})

test("propertyPathToString: should handle keys with backslashes", () => {
  assert.strictEqual(
    propertyPathToString(["key\\with\\backslashes"]),
    '["key\\\\with\\\\backslashes"]'
  )
})

test("propertyPathToString: should handle very large numeric indices", () => {
  assert.strictEqual(propertyPathToString(["items", 999999]), "items[999999]")
  assert.strictEqual(
    propertyPathToString(["items", Number.MAX_SAFE_INTEGER]),
    `items[${Number.MAX_SAFE_INTEGER}]`
  )
})

test("propertyPathToString: should handle negative numeric indices", () => {
  assert.strictEqual(propertyPathToString(["items", -1]), "items[-1]")
  assert.strictEqual(propertyPathToString(["items", -100]), "items[-100]")
})

test("propertyPathToString: should handle floating point numeric keys", () => {
  assert.strictEqual(propertyPathToString(["data", 1.5]), "data[1.5]")
  assert.strictEqual(propertyPathToString(["data", 0.1]), "data[0.1]")
})

test("propertyPathToString: should handle paths with only numeric keys", () => {
  assert.strictEqual(propertyPathToString([0, 1, 2]), "[0][1][2]")
  assert.strictEqual(propertyPathToString([42, 100]), "[42][100]")
})

test("propertyPathToString: should handle paths with only symbols", () => {
  const sym1 = Symbol("a")
  const sym2 = Symbol("b")
  assert.strictEqual(propertyPathToString([sym1, sym2]), `[${String(sym1)}][${String(sym2)}]`)
})
