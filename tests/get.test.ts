/** biome-ignore-all lint/suspicious/noExplicitAny: Need any for dynamic property access */

import assert from "node:assert/strict"
import { test } from "node:test"
import { getProperty } from "#/functions/get.ts"

test("getProperty returns property value for simple path", () => {
  const obj = { name: "John", age: 30 }
  assert.strictEqual(getProperty(obj, ["name"]), "John")
  assert.strictEqual(getProperty(obj, ["age"]), 30)
})

test("getProperty returns nested property value", () => {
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

test("getProperty returns undefined for missing property", () => {
  const obj = { name: "John" }
  assert.strictEqual(getProperty(obj, ["age"]), undefined)
  assert.strictEqual(getProperty(obj, ["address", "city"]), undefined)
})

test("getProperty returns undefined for null intermediate property", () => {
  const obj = { user: null }
  assert.strictEqual(getProperty(obj, ["user", "name"]), undefined)
})

test("getProperty returns undefined for undefined intermediate property", () => {
  const obj = { user: undefined }
  assert.strictEqual(getProperty(obj, ["user", "name"]), undefined)
})

test("getProperty returns undefined when intermediate property is not an object", () => {
  const obj = { name: "John" }
  assert.strictEqual(getProperty(obj, ["name", "length"]), undefined)
})

test("getProperty handles numeric keys", () => {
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

test("getProperty handles empty path", () => {
  const obj = { name: "John" }
  assert.strictEqual(getProperty(obj, []), obj)
})

test("getProperty throws error when throwOnMissing is true and property is missing", () => {
  const obj = { name: "John" }

  assert.throws(
    () => {
      getProperty(obj, ["age"], { throwOnMissing: true })
    },
    {
      message: 'Property "age" is missing',
    }
  )
})

test("getProperty throws error when throwOnMissing is true and intermediate property is null", () => {
  const obj = { user: null }

  assert.throws(
    () => {
      getProperty(obj, ["user", "name"], { throwOnMissing: true })
    },
    {
      name: "TypeError",
      message: 'Property "user" must be an object, got null',
    }
  )
})

test("getProperty throws error when throwOnMissing is true and intermediate property is undefined", () => {
  const obj = { user: undefined }

  assert.throws(
    () => {
      getProperty(obj, ["user", "name"], { throwOnMissing: true })
    },
    {
      name: "TypeError",
      message: 'Property "user" must be an object, got undefined',
    }
  )
})

test("getProperty throws error when throwOnMissing is true and intermediate property is not an object", () => {
  const obj = { name: "John" }

  assert.throws(
    () => {
      getProperty(obj, ["name", "length"], { throwOnMissing: true })
    },
    {
      name: "TypeError",
      message: 'Property "name" must be an object, got string',
    }
  )
})

test("getProperty returns value when throwOnMissing is true and property exists", () => {
  const obj = {
    user: {
      profile: {
        name: "John",
      },
    },
  }

  assert.strictEqual(
    getProperty(obj, ["user", "profile", "name"], { throwOnMissing: true }),
    "John"
  )
})

test("getProperty handles complex nested structures", () => {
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

test("getProperty handles arrays", () => {
  const obj = {
    users: [
      { name: "John", age: 30 },
      { name: "Jane", age: 25 },
    ],
  }

  assert.strictEqual(getProperty(obj, ["users", 0, "name"]), "John")
  assert.strictEqual(getProperty(obj, ["users", 1, "age"]), 25)
})

test("getProperty handles mixed types", () => {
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

test("getProperty handles symbol keys", () => {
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

test("getProperty handles very deep nesting (10+ levels)", () => {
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

test("getProperty handles large arrays", () => {
  // Use smaller array size for faster test execution
  const largeArray = Array.from({ length: 1000 }, (_, i) => ({ id: i, value: `item-${i}` }))
  const obj = { items: largeArray }

  assert.strictEqual(getProperty(obj, ["items", 0]), largeArray[0])
  assert.strictEqual(getProperty(obj, ["items", 999]), largeArray[999])
  assert.strictEqual(getProperty(obj, ["items", 1000]), undefined)
})

test("getProperty handles negative array indices", () => {
  const obj = { items: ["first", "second", "third"] }
  // Negative indices don't work with 'in' operator, should return undefined
  assert.strictEqual(getProperty(obj, ["items", -1]), undefined)
})

test("getProperty handles non-integer numeric keys in objects", () => {
  const obj: any = {
    data: {
      1.5: "one-point-five",
      "2.5": "two-point-five",
    },
  }

  assert.strictEqual(getProperty(obj, ["data", 1.5]), "one-point-five")
  assert.strictEqual(getProperty(obj, ["data", "2.5"]), "two-point-five")
})

test("getProperty handles empty string keys", () => {
  const obj: any = {
    "": "empty-key-value",
    nested: {
      "": "nested-empty",
    },
  }

  assert.strictEqual(getProperty(obj, [""]), "empty-key-value")
  assert.strictEqual(getProperty(obj, ["nested", ""]), "nested-empty")
})

test("getProperty handles keys with unicode characters", () => {
  const obj: any = {
    key: "value",
    "🔑": "emoji-key",
    nested: {
      中文: "chinese",
    },
  }

  assert.strictEqual(getProperty(obj, ["key"]), "value")
  assert.strictEqual(getProperty(obj, ["🔑"]), "emoji-key")
  assert.strictEqual(getProperty(obj, ["nested", "中文"]), "chinese")
})

test("getProperty handles prototype properties", () => {
  const obj = Object.create({ inherited: "inherited-value" })
  obj.own = "own-value"

  // 'in' operator checks prototype chain, so inherited properties are accessible
  assert.strictEqual(getProperty(obj, ["inherited"]), "inherited-value")
  assert.strictEqual(getProperty(obj, ["own"]), "own-value")
})

test("getProperty handles Date objects", () => {
  const date = new Date("2024-01-01")
  const obj = { createdAt: date }

  assert.strictEqual(getProperty(obj, ["createdAt"]), date)
  // Date objects are objects, so we can access their properties
  assert.strictEqual(typeof getProperty(obj, ["createdAt", "getTime"]), "function")
})

test("getProperty handles RegExp objects", () => {
  const regex = /test/g
  const obj = { pattern: regex }

  assert.strictEqual(getProperty(obj, ["pattern"]), regex)
  assert.strictEqual(getProperty(obj, ["pattern", "source"]), "test")
})

test("getProperty handles functions as values", () => {
  const fn = () => "result"
  const obj = { method: fn }

  assert.strictEqual(getProperty(obj, ["method"]), fn)
  assert.strictEqual(typeof getProperty(obj, ["method"]), "function")
})

test("getProperty handles circular references safely", () => {
  const obj: any = { name: "test" }
  obj.self = obj

  // Should not throw, but accessing circular reference properties might be problematic
  assert.strictEqual(getProperty(obj, ["self", "name"]), "test")
  assert.strictEqual(getProperty(obj, ["self", "self", "name"]), "test")
})

test("getProperty tells a missing property from one that holds undefined", () => {
  const obj: { name?: string | undefined } = { name: undefined }

  assert.strictEqual(getProperty(obj, ["name"], { throwOnMissing: true }), undefined)
  assert.throws(() => getProperty({}, ["name"], { throwOnMissing: true }), {
    name: "Error",
    message: 'Property "name" is missing',
  })
})

test("getProperty adds undefined to the type unless it throws on missing", () => {
  const user = { name: "John" }
  const name: string = getProperty(user, ["name"], { throwOnMissing: true })
  // @ts-expect-error The property may be missing.
  const maybeName: string = getProperty(user, ["name"])
  // @ts-expect-error An undefined option is the default.
  const defaultName: string = getProperty(user, ["name"], { throwOnMissing: undefined })

  assert.deepStrictEqual([name, maybeName, defaultName], ["John", "John", "John"])
})
