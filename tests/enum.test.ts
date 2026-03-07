/** biome-ignore-all lint/suspicious/noExplicitAny: Need any for dynamic property access */

import { test } from "node:test"
import assert from "node:assert"
import { enumProperties } from "@/functions/enum.js"

test("enumProperties: should enumerate simple object properties", () => {
  const obj = { name: "John", age: 30 }
  const result = enumProperties(obj)
  assert.deepStrictEqual(result, [["name"], ["age"]])
})

test("enumProperties: should enumerate nested object properties", () => {
  const obj = {
    user: {
      profile: {
        name: "John",
        age: 30,
      },
    },
  }
  const result = enumProperties(obj)
  assert.deepStrictEqual(result, [
    ["user", "profile", "name"],
    ["user", "profile", "age"],
  ])
})

test("enumProperties: should handle empty object", () => {
  const obj = {}
  const result = enumProperties(obj)
  assert.deepStrictEqual(result, [])
})

test("enumProperties: should handle object with base path", () => {
  const obj = { city: "NYC", zip: "10001" }
  const result = enumProperties(obj, { basePath: ["address"] })
  assert.deepStrictEqual(result, [
    ["address", "city"],
    ["address", "zip"],
  ])
})

test("enumProperties: should handle multiple nested levels", () => {
  const obj = {
    level1: {
      level2: {
        level3: {
          value: "deep",
        },
      },
    },
  }
  const result = enumProperties(obj)
  assert.deepStrictEqual(result, [["level1", "level2", "level3", "value"]])
})

test("enumProperties: should handle mixed property types", () => {
  const obj = {
    string: "text",
    number: 42,
    boolean: true,
    null: null,
    undefined: undefined,
  }
  const result = enumProperties(obj)
  assert.deepStrictEqual(result, [["string"], ["number"], ["boolean"], ["null"], ["undefined"]])
})

test("enumProperties: should handle arrays as objects", () => {
  const obj = {
    items: ["first", "second", "third"],
  }
  const result = enumProperties(obj)
  // Arrays are objects, so their indices become string keys
  assert.deepStrictEqual(result, [
    ["items", "0"],
    ["items", "1"],
    ["items", "2"],
  ])
})

test("enumProperties: should handle nested arrays", () => {
  const obj = {
    matrix: [
      [1, 2],
      [3, 4],
    ],
  }
  const result = enumProperties(obj)
  assert.deepStrictEqual(result, [
    ["matrix", "0", "0"],
    ["matrix", "0", "1"],
    ["matrix", "1", "0"],
    ["matrix", "1", "1"],
  ])
})

test("enumProperties: should handle objects with numeric keys", () => {
  const obj = {
    data: {
      0: "zero",
      1: "one",
      42: "forty-two",
    },
  }
  const result = enumProperties(obj)
  assert.deepStrictEqual(result, [
    ["data", "0"],
    ["data", "1"],
    ["data", "42"],
  ])
})

test("enumProperties: should handle empty string keys", () => {
  const obj = {
    "": "empty-key-value",
    nested: {
      "": "nested-empty",
    },
  }
  const result = enumProperties(obj)
  assert.deepStrictEqual(result, [[""], ["nested", ""]])
})

test("enumProperties: should handle unicode keys", () => {
  const obj = {
    ключ: "value",
    "🔑": "emoji-key",
    nested: {
      中文: "chinese",
    },
  }
  const result = enumProperties(obj)
  assert.deepStrictEqual(result, [["ключ"], ["🔑"], ["nested", "中文"]])
})

test("enumProperties: should handle Date objects", () => {
  const date = new Date("2024-01-01")
  const obj = { createdAt: date }
  const result = enumProperties(obj)
  // Date objects are objects, but Object.entries() returns empty array for Date objects
  // So we get an empty result - Date is treated as a primitive value
  assert.deepStrictEqual(result, [])
})

test("enumProperties: should handle RegExp objects", () => {
  const regex = /test/g
  const obj = { pattern: regex }
  const result = enumProperties(obj)
  // RegExp objects are objects, but Object.entries() returns empty array for RegExp objects
  // So we get an empty result - RegExp is treated as a primitive value
  assert.deepStrictEqual(result, [])
})

test("enumProperties: should handle functions as values", () => {
  const fn = () => "result"
  const obj = { method: fn }
  const result = enumProperties(obj)
  assert.deepStrictEqual(result, [["method"]])
})

test("enumProperties: should handle complex nested structures", () => {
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
  const result = enumProperties(obj)
  assert.deepStrictEqual(result, [
    ["users", "0", "name"],
    ["users", "0", "age"],
    ["users", "1", "name"],
    ["users", "1", "age"],
    ["config", "database", "host"],
    ["config", "database", "port"],
  ])
})

test("enumProperties: should handle objects with null values", () => {
  const obj = {
    name: "John",
    address: null,
    age: 30,
  }
  const result = enumProperties(obj)
  assert.deepStrictEqual(result, [["name"], ["address"], ["age"]])
})

test("enumProperties: should handle objects with undefined values", () => {
  const obj = {
    name: "John",
    email: undefined,
    age: 30,
  }
  const result = enumProperties(obj)
  assert.deepStrictEqual(result, [["name"], ["email"], ["age"]])
})

test("enumProperties: should preserve order of properties", () => {
  const obj = {
    first: "1",
    second: "2",
    third: "3",
  }
  const result = enumProperties(obj)
  // Note: Object.entries preserves insertion order in modern JavaScript
  assert.deepStrictEqual(result, [["first"], ["second"], ["third"]])
})

test("enumProperties: should handle very deep nesting", () => {
  const obj: any = {}
  let current = obj
  const depth = 10

  for (let i = 0; i < depth; i++) {
    current[`level${i}`] = {}
    current = current[`level${i}`]
  }
  current.value = "deep"

  const result = enumProperties(obj)
  const expectedPath = Array.from({ length: depth }, (_, i) => `level${i}`).concat(["value"])
  assert.deepStrictEqual(result, [expectedPath])
})

test("enumProperties: should handle objects with symbol keys", () => {
  const sym1 = Symbol("key1")
  const sym2 = Symbol("key2")
  const obj: any = {
    [sym1]: "value1",
    nested: {
      [sym2]: "value2",
    },
  }
  const result = enumProperties(obj)
  assert.strictEqual(result.length, 2)
  assert.ok(result.some(r => r.length === 1 && r[0] === sym1))
  assert.ok(result.some(r => r.length === 2 && r[0] === "nested" && r[1] === sym2))
})

test("enumProperties: should handle circular references", () => {
  const obj: any = { name: "test" }
  obj.self = obj

  const result = enumProperties(obj)
  // Циклическая ветка пропускается, остаются только конечные свойства
  assert.deepStrictEqual(result, [["name"]])
})

test("enumProperties: should handle objects with special characters in keys", () => {
  const obj: any = {
    "key-with-dashes": "value1",
    "key.with.dots": "value2",
    "key with spaces": "value3",
  }
  const result = enumProperties(obj)
  assert.deepStrictEqual(result, [["key-with-dashes"], ["key.with.dots"], ["key with spaces"]])
})

test("enumProperties: should handle empty arrays", () => {
  const obj = {
    items: [],
    other: "value",
  }
  const result = enumProperties(obj)
  assert.deepStrictEqual(result, [["other"]])
})

test("enumProperties: should handle objects with only nested objects", () => {
  const obj = {
    level1: {
      level2: {
        level3: {},
      },
    },
  }
  const result = enumProperties(obj)
  // Empty nested objects don't have properties, so no paths are returned
  assert.deepStrictEqual(result, [])
})

test("enumProperties: should return paths with values when withValues is true", () => {
  const obj = { name: "John", age: 30 }
  const result = enumProperties(obj, { withValues: true })
  assert.deepStrictEqual(result, [
    [["name"], "John"],
    [["age"], 30],
  ])
})

test("enumProperties: should return nested paths with values when withValues is true", () => {
  const obj = {
    user: {
      profile: {
        name: "John",
        age: 30,
      },
    },
  }
  const result = enumProperties(obj, { withValues: true })
  assert.deepStrictEqual(result, [
    [["user", "profile", "name"], "John"],
    [["user", "profile", "age"], 30],
  ])
})

test("enumProperties: should return empty array with withValues for empty object", () => {
  const obj = {}
  const result = enumProperties(obj, { withValues: true })
  assert.deepStrictEqual(result, [])
})

test("enumProperties: should combine basePath and withValues", () => {
  const obj = { city: "NYC", zip: "10001" }
  const result = enumProperties(obj, { basePath: ["address"], withValues: true })
  assert.deepStrictEqual(result, [
    [["address", "city"], "NYC"],
    [["address", "zip"], "10001"],
  ])
})

test("enumProperties: should handle mixed property types with withValues", () => {
  const obj = {
    string: "text",
    number: 42,
    boolean: true,
    null: null,
    undefined: undefined,
  }
  const result = enumProperties(obj, { withValues: true })
  assert.deepStrictEqual(result, [
    [["string"], "text"],
    [["number"], 42],
    [["boolean"], true],
    [["null"], null],
    [["undefined"], undefined],
  ])
})

test("enumProperties: should handle circular references with withValues", () => {
  const obj: any = { name: "test" }
  obj.self = obj

  const result = enumProperties(obj, { withValues: true })
  assert.deepStrictEqual(result, [[["name"], "test"]])
})
