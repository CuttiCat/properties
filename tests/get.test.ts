/** biome-ignore-all lint/suspicious/noExplicitAny: Need any for dynamic property access */

import { test } from "node:test"
import assert from "node:assert"
import { getProperty } from "@/functions/get.js"

test("getProperty: should return property value for simple path", () => {
  const obj = { name: "John", age: 30 }
  assert.strictEqual(getProperty(obj, ["name"]), "John")
  assert.strictEqual(getProperty(obj, ["age"]), 30)
})

test("getProperty: should return nested property value", () => {
  const obj = {
    user: {
      profile: {
        name: "John",
        age: 30,
      },
    },
  }

  assert.strictEqual(getProperty(obj, ["user", "profile", "name"]), "John")
  assert.strictEqual(getProperty(obj, ["user", "profile", "age"]), 30)
  assert.deepStrictEqual(getProperty(obj, ["user", "profile"]), { name: "John", age: 30 })
})

test("getProperty: should return undefined for missing property", () => {
  const obj = { name: "John" }
  assert.strictEqual(getProperty(obj, ["age"]), undefined)
  assert.strictEqual(getProperty(obj, ["address", "city"]), undefined)
})

test("getProperty: should return undefined for null intermediate property", () => {
  const obj = { user: null }
  assert.strictEqual(getProperty(obj, ["user", "name"]), undefined)
})

test("getProperty: should return undefined for undefined intermediate property", () => {
  const obj = { user: undefined }
  assert.strictEqual(getProperty(obj, ["user", "name"]), undefined)
})

test("getProperty: should return undefined when intermediate property is not an object", () => {
  const obj = { name: "John" }
  assert.strictEqual(getProperty(obj, ["name", "length"]), undefined)
})

test("getProperty: should handle numeric keys", () => {
  const obj = {
    items: ["first", "second", "third"],
    data: {
      0: "zero",
      1: "one",
    },
  }

  assert.strictEqual(getProperty(obj, ["items", 0]), "first")
  assert.strictEqual(getProperty(obj, ["items", 1]), "second")
  assert.strictEqual(getProperty(obj, ["data", 0]), "zero")
})

test("getProperty: should handle empty path", () => {
  const obj = { name: "John" }
  assert.strictEqual(getProperty(obj, []), obj)
})

test("getProperty: should throw error when throwOnMissing is true and property is missing", () => {
  const obj = { name: "John" }

  assert.throws(
    () => {
      getProperty(obj, ["age"], true)
    },
    {
      message: 'Property "age" is missing',
    }
  )
})

test("getProperty: should throw error when throwOnMissing is true and intermediate property is null", () => {
  const obj = { user: null }

  assert.throws(
    () => {
      getProperty(obj, ["user", "name"], true)
    },
    {
      message: 'Property "user.name" is missing',
    }
  )
})

test("getProperty: should throw error when throwOnMissing is true and intermediate property is undefined", () => {
  const obj = { user: undefined }

  assert.throws(
    () => {
      getProperty(obj, ["user", "name"], true)
    },
    {
      message: 'Property "user.name" is missing',
    }
  )
})

test("getProperty: should throw error when throwOnMissing is true and intermediate property is not an object", () => {
  const obj = { name: "John" }

  assert.throws(
    () => {
      getProperty(obj, ["name", "length"], true)
    },
    {
      message: 'Property "name.length" is not an object',
    }
  )
})

test("getProperty: should return value when throwOnMissing is true and property exists", () => {
  const obj = {
    user: {
      profile: {
        name: "John",
      },
    },
  }

  assert.strictEqual(getProperty(obj, ["user", "profile", "name"], true), "John")
})

test("getProperty: should handle complex nested structures", () => {
  const obj = {
    level1: {
      level2: {
        level3: {
          level4: {
            value: "deep",
          },
        },
      },
    },
  }

  assert.strictEqual(getProperty(obj, ["level1", "level2", "level3", "level4", "value"]), "deep")
})

test("getProperty: should handle arrays", () => {
  const obj = {
    users: [
      { name: "John", age: 30 },
      { name: "Jane", age: 25 },
    ],
  }

  assert.strictEqual(getProperty(obj, ["users", 0, "name"]), "John")
  assert.strictEqual(getProperty(obj, ["users", 1, "age"]), 25)
})

test("getProperty: should handle mixed types", () => {
  const obj = {
    string: "text",
    number: 42,
    boolean: true,
    null: null,
    undefined: undefined,
    array: [1, 2, 3],
    object: { nested: "value" },
  }

  assert.strictEqual(getProperty(obj, ["string"]), "text")
  assert.strictEqual(getProperty(obj, ["number"]), 42)
  assert.strictEqual(getProperty(obj, ["boolean"]), true)
  assert.strictEqual(getProperty(obj, ["null"]), null)
  assert.strictEqual(getProperty(obj, ["undefined"]), undefined)
  assert.deepStrictEqual(getProperty(obj, ["array"]), [1, 2, 3])
  assert.strictEqual(getProperty(obj, ["object", "nested"]), "value")
})

test("getProperty: should handle symbol keys", () => {
  const sym1 = Symbol("key1")
  const sym2 = Symbol("key2")
  const obj: any = {
    [sym1]: "value1",
    nested: {
      [sym2]: "value2",
    },
  }

  assert.strictEqual(getProperty(obj, [sym1]), "value1")
  assert.strictEqual(getProperty(obj, ["nested", sym2]), "value2")
})

test("getProperty: should handle very deep nesting (10+ levels)", () => {
  const obj: any = {}
  let current = obj
  const depth = 10

  for (let i = 0; i < depth; i++) {
    current[`level${i}`] = {}
    current = current[`level${i}`]
  }
  current.value = "deep"

  const path = Array.from({ length: depth }, (_, i) => `level${i}`).concat(["value"])
  assert.strictEqual(getProperty(obj, path), "deep")
})

test("getProperty: should handle large arrays", () => {
  // Use smaller array size for faster test execution
  const largeArray = Array.from({ length: 1000 }, (_, i) => ({ id: i, value: `item-${i}` }))
  const obj = { items: largeArray }

  assert.strictEqual(getProperty(obj, ["items", 0]), largeArray[0])
  assert.strictEqual(getProperty(obj, ["items", 999]), largeArray[999])
  assert.strictEqual(getProperty(obj, ["items", 1000]), undefined)
})

test("getProperty: should handle negative array indices", () => {
  const obj = { items: ["first", "second", "third"] }
  // Negative indices don't work with 'in' operator, should return undefined
  assert.strictEqual(getProperty(obj, ["items", -1]), undefined)
})

test("getProperty: should handle non-integer numeric keys in objects", () => {
  const obj: any = {
    data: {
      1.5: "one-point-five",
      "2.5": "two-point-five",
    },
  }

  assert.strictEqual(getProperty(obj, ["data", 1.5]), "one-point-five")
  assert.strictEqual(getProperty(obj, ["data", "2.5"]), "two-point-five")
})

test("getProperty: should handle empty string keys", () => {
  const obj: any = {
    "": "empty-key-value",
    nested: {
      "": "nested-empty",
    },
  }

  assert.strictEqual(getProperty(obj, [""]), "empty-key-value")
  assert.strictEqual(getProperty(obj, ["nested", ""]), "nested-empty")
})

test("getProperty: should handle keys with unicode characters", () => {
  const obj: any = {
    ключ: "value",
    "🔑": "emoji-key",
    nested: {
      中文: "chinese",
    },
  }

  assert.strictEqual(getProperty(obj, ["ключ"]), "value")
  assert.strictEqual(getProperty(obj, ["🔑"]), "emoji-key")
  assert.strictEqual(getProperty(obj, ["nested", "中文"]), "chinese")
})

test("getProperty: should handle prototype properties", () => {
  const obj = Object.create({ inherited: "inherited-value" })
  obj.own = "own-value"

  // 'in' operator checks prototype chain, so inherited properties are accessible
  assert.strictEqual(getProperty(obj, ["inherited"]), "inherited-value")
  assert.strictEqual(getProperty(obj, ["own"]), "own-value")
})

test("getProperty: should handle Date objects", () => {
  const date = new Date("2024-01-01")
  const obj = { createdAt: date }

  assert.strictEqual(getProperty(obj, ["createdAt"]), date)
  // Date objects are objects, so we can access their properties
  assert.strictEqual(typeof getProperty(obj, ["createdAt", "getTime"]), "function")
})

test("getProperty: should handle RegExp objects", () => {
  const regex = /test/g
  const obj = { pattern: regex }

  assert.strictEqual(getProperty(obj, ["pattern"]), regex)
  assert.strictEqual(getProperty(obj, ["pattern", "source"]), "test")
})

test("getProperty: should handle functions as values", () => {
  const fn = () => "result"
  const obj = { method: fn }

  assert.strictEqual(getProperty(obj, ["method"]), fn)
  assert.strictEqual(typeof getProperty(obj, ["method"]), "function")
})

test("getProperty: should handle circular references safely", () => {
  const obj: any = { name: "test" }
  obj.self = obj

  // Should not throw, but accessing circular reference properties might be problematic
  assert.strictEqual(getProperty(obj, ["self", "name"]), "test")
  assert.strictEqual(getProperty(obj, ["self", "self", "name"]), "test")
})
