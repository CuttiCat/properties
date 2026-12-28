/** biome-ignore-all lint/suspicious/noExplicitAny: Need any for dynamic property access */

import assert from "node:assert/strict"
import { test } from "node:test"
import { getPropertyEntries, getPropertyPaths } from "#/functions/enumeration.ts"
import { setProperty } from "#/functions/set.ts"

test("getPropertyPaths enumerates simple object properties", () => {
  const obj = { name: "John", age: 30 }
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [["name"], ["age"]])
})

test("getPropertyPaths enumerates nested object properties", () => {
  const obj = {
    user: {
      profile: {
        name: "John",
        age: 30,
      },
    },
  }
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [
    ["user", "profile", "name"],
    ["user", "profile", "age"],
  ])
})

test("getPropertyPaths handles empty object", () => {
  const obj = {}
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [])
})

test("getPropertyPaths handles multiple nested levels", () => {
  const obj = {
    level1: {
      level2: {
        level3: {
          value: "deep",
        },
      },
    },
  }
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [["level1", "level2", "level3", "value"]])
})

test("getPropertyPaths handles mixed property types", () => {
  const obj = {
    string: "text",
    number: 42,
    boolean: true,
    null: null,
    undefined: undefined,
  }
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [["string"], ["number"], ["boolean"], ["null"], ["undefined"]])
})

test("getPropertyPaths handles arrays as objects", () => {
  const obj = {
    items: ["first", "second", "third"],
  }
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [
    ["items", 0],
    ["items", 1],
    ["items", 2],
  ])
})

test("getPropertyPaths handles nested arrays", () => {
  const obj = {
    matrix: [
      [1, 2],
      [3, 4],
    ],
  }
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [
    ["matrix", 0, 0],
    ["matrix", 0, 1],
    ["matrix", 1, 0],
    ["matrix", 1, 1],
  ])
})

test("getPropertyPaths handles objects with numeric keys", () => {
  const obj = {
    data: {
      0: "zero",
      1: "one",
      42: "forty-two",
    },
  }
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [
    ["data", "0"],
    ["data", "1"],
    ["data", "42"],
  ])
})

test("getPropertyPaths handles empty string keys", () => {
  const obj = {
    "": "empty-key-value",
    nested: {
      "": "nested-empty",
    },
  }
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [[""], ["nested", ""]])
})

test("getPropertyPaths handles unicode keys", () => {
  const obj = {
    key: "value",
    "🔑": "emoji-key",
    nested: {
      中文: "chinese",
    },
  }
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [["key"], ["🔑"], ["nested", "中文"]])
})

test("getPropertyPaths handles Date objects", () => {
  const date = new Date("2024-01-01")
  const obj = { createdAt: date }
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [["createdAt"]])
})

test("getPropertyPaths handles RegExp objects", () => {
  const regex = /test/g
  const obj = { pattern: regex }
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [["pattern"]])
})

test("getPropertyPaths handles functions as values", () => {
  const fn = () => "result"
  const obj = { method: fn }
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [["method"]])
})

test("getPropertyPaths handles complex nested structures", () => {
  const obj = {
    users: [
      { name: "John", age: 30 },
      { name: "Jane", age: 25 },
    ],
    config: {
      database: {
        host: "localhost",
        port: 5432,
      },
    },
  }
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [
    ["users", 0, "name"],
    ["users", 0, "age"],
    ["users", 1, "name"],
    ["users", 1, "age"],
    ["config", "database", "host"],
    ["config", "database", "port"],
  ])
})

test("getPropertyPaths handles objects with null values", () => {
  const obj = {
    name: "John",
    address: null,
    age: 30,
  }
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [["name"], ["address"], ["age"]])
})

test("getPropertyPaths handles objects with undefined values", () => {
  const obj = {
    name: "John",
    email: undefined,
    age: 30,
  }
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [["name"], ["email"], ["age"]])
})

test("getPropertyPaths preserves order of properties", () => {
  const obj = {
    first: "1",
    second: "2",
    third: "3",
  }
  const result = getPropertyPaths(obj)
  // Note: Object.entries preserves insertion order in modern JavaScript
  assert.deepStrictEqual(result, [["first"], ["second"], ["third"]])
})

test("getPropertyPaths handles very deep nesting", () => {
  const obj: any = {}
  let current = obj
  const depth = 10

  for (let i = 0; i < depth; i++) {
    current[`level${i}`] = {}
    current = current[`level${i}`]
  }
  current.value = "deep"

  const result = getPropertyPaths(obj)
  const expectedPath = Array.from({ length: depth }, (_, i) => `level${i}`).concat(["value"])
  assert.deepStrictEqual(result, [expectedPath])
})

test("getPropertyPaths handles objects with symbol keys", () => {
  const sym1 = Symbol("key1")
  const sym2 = Symbol("key2")
  const obj: any = {
    [sym1]: "value1",
    nested: {
      [sym2]: "value2",
    },
  }
  const result = getPropertyPaths(obj)
  assert.strictEqual(result.length, 2)
  assert.ok(result.some(r => r.length === 1 && r[0] === sym1))
  assert.ok(result.some(r => r.length === 2 && r[0] === "nested" && r[1] === sym2))
})

test("getPropertyPaths handles circular references", () => {
  const obj: any = { name: "test" }
  obj.self = obj

  const result = getPropertyPaths(obj)
  // The cyclic branch is skipped; only leaf properties remain
  assert.deepStrictEqual(result, [["name"]])
})

test("getPropertyPaths skips a cycle through nested objects", () => {
  const parent: any = { name: "parent", child: { name: "child" } }
  parent.child.parent = parent

  assert.deepStrictEqual(getPropertyPaths(parent), [["name"], ["child", "name"]])
})

test("getPropertyPaths enumerates a shared object everywhere it appears", () => {
  const shared = { ok: "OK" }
  const obj = { form: shared, modal: { buttons: shared }, list: [shared, shared] }

  assert.deepStrictEqual(getPropertyPaths(obj), [
    ["form", "ok"],
    ["modal", "buttons", "ok"],
    ["list", 0, "ok"],
    ["list", 1, "ok"],
  ])
})

test("getPropertyPaths handles objects with special characters in keys", () => {
  const obj: any = {
    "key-with-dashes": "value1",
    "key.with.dots": "value2",
    "key with spaces": "value3",
  }
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [["key-with-dashes"], ["key.with.dots"], ["key with spaces"]])
})

test("getPropertyPaths handles empty arrays", () => {
  const obj = {
    items: [],
    other: "value",
  }
  const result = getPropertyPaths(obj)
  assert.deepStrictEqual(result, [["other"]])
})

test("getPropertyPaths handles objects with only nested objects", () => {
  const obj = {
    level1: {
      level2: {
        level3: {},
      },
    },
  }
  const result = getPropertyPaths(obj)
  // Empty nested objects don't have properties, so no paths are returned
  assert.deepStrictEqual(result, [])
})

test("getPropertyEntries returns paths with values", () => {
  const obj = { name: "John", age: 30 }
  const result = getPropertyEntries(obj)
  assert.deepStrictEqual(result, [
    [["name"], "John"],
    [["age"], 30],
  ])
})

test("getPropertyEntries returns nested paths with values", () => {
  const obj = {
    user: {
      profile: {
        name: "John",
        age: 30,
      },
    },
  }
  const result = getPropertyEntries(obj)
  assert.deepStrictEqual(result, [
    [["user", "profile", "name"], "John"],
    [["user", "profile", "age"], 30],
  ])
})

test("getPropertyEntries returns empty array for empty object", () => {
  const obj = {}
  const result = getPropertyEntries(obj)
  assert.deepStrictEqual(result, [])
})

test("getPropertyEntries handles mixed property types", () => {
  const obj = {
    string: "text",
    number: 42,
    boolean: true,
    null: null,
    undefined: undefined,
  }
  const result = getPropertyEntries(obj)
  assert.deepStrictEqual(result, [
    [["string"], "text"],
    [["number"], 42],
    [["boolean"], true],
    [["null"], null],
    [["undefined"], undefined],
  ])
})

test("getPropertyEntries handles circular references", () => {
  const obj: any = { name: "test" }
  obj.self = obj

  const result = getPropertyEntries(obj)
  assert.deepStrictEqual(result, [[["name"], "test"]])
})

test("getPropertyEntries lists values that are not plain objects as they are", () => {
  class User {
    name = "John"
  }
  const object = { date: new Date(0), map: new Map([[1, 2]]), user: new User() }

  assert.deepStrictEqual(getPropertyEntries(object), [
    [["date"], object.date],
    [["map"], object.map],
    [["user"], object.user],
  ])
})

test("getPropertyEntries goes into the object itself even when it is a class instance", () => {
  class User {
    address = { city: "NYC" }
  }

  assert.deepStrictEqual(getPropertyEntries(new User()), [[["address", "city"], "NYC"]])
})

test("getPropertyPaths gives array indexes as numbers and other array keys as they are", () => {
  const tags = Object.assign(["a"], { "007": "b", note: "c" })

  assert.deepStrictEqual(getPropertyPaths({ tags }), [
    ["tags", 0],
    ["tags", "007"],
    ["tags", "note"],
  ])
})

test("getPropertyPaths skips symbol keys that are not enumerable", () => {
  const object = Object.defineProperty({ a: 1 }, Symbol("hidden"), { value: 1 })

  assert.deepStrictEqual(getPropertyPaths(object), [["a"]])
})

test("getPropertyEntries gives paths setProperty rebuilds the object from", () => {
  const object = { tags: ["a", "b"], users: [{ name: "John" }], created: new Date(0) }
  const copy = {}

  for (const [path, value] of getPropertyEntries(object)) {
    setProperty(copy, path, value, { createMissing: true })
  }

  assert.deepStrictEqual(copy, object)
})
