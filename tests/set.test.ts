/** biome-ignore-all lint/suspicious/noExplicitAny: Need any for dynamic property access */

import assert from "node:assert/strict"
import { test } from "node:test"
import { setProperty } from "#/functions/set.ts"

test("setProperty sets simple property", () => {
  const obj: any = { name: "John" }
  setProperty(obj, ["age"], 30, { createMissing: true })
  assert.strictEqual(obj.age, 30)
  assert.strictEqual(obj.name, "John")
})

test("setProperty overwrites existing property", () => {
  const obj = { name: "John", age: 30 }
  setProperty(obj, ["name"], "Jane", { createMissing: true })
  assert.strictEqual(obj.name, "Jane")
  assert.strictEqual(obj.age, 30)
})

test("setProperty sets nested property and create intermediate objects", () => {
  const obj: any = { name: "John" }
  setProperty(obj, ["address", "city"], "NYC", { createMissing: true })
  assert.deepStrictEqual(obj.address, { city: "NYC" })
  assert.strictEqual(obj.name, "John")
})

test("setProperty sets deeply nested property", () => {
  const obj: any = { name: "John" }
  setProperty(obj, ["level1", "level2", "level3", "value"], "deep", { createMissing: true })
  assert.strictEqual(obj.level1.level2.level3.value, "deep")
})

test("setProperty sets array element", () => {
  const obj = { items: ["first", "second"] }
  setProperty(obj, ["items", 0], "updated", { createMissing: true })
  assert.strictEqual(obj.items[0], "updated")
  assert.strictEqual(obj.items[1], "second")
})

test("setProperty creates array when setting numeric key", () => {
  const obj: any = {}
  setProperty(obj, ["items", 0], "first", { createMissing: true })
  assert(Array.isArray(obj.items))
  assert.strictEqual(obj.items[0], "first")
})

test("setProperty creates nested array", () => {
  const obj: any = {}
  setProperty(obj, ["data", "items", 0], "value", { createMissing: true })
  assert(Array.isArray(obj.data.items))
  assert.strictEqual(obj.data.items[0], "value")
})

test("setProperty handles mixed object and array paths", () => {
  const obj: any = {}
  setProperty(obj, ["users", 0, "name"], "John", { createMissing: true })
  assert(Array.isArray(obj.users))
  assert.strictEqual(obj.users[0].name, "John")
})

test("setProperty sets property with string key containing special characters", () => {
  const obj: any = {}
  setProperty(obj, ["my-key"], "value", { createMissing: true })
  assert.strictEqual(obj["my-key"], "value")
})

test("setProperty sets property with numeric string key", () => {
  const obj: any = {}
  setProperty(obj, ["0"], "value", { createMissing: true })
  assert.strictEqual(obj["0"], "value")
})

test("setProperty throws error when path is empty", () => {
  const obj: any = { name: "John" }
  assert.throws(() => setProperty(obj, [], "value" as never, { createMissing: true }), {
    name: "RangeError",
    message: "path must have at least one key, got []",
  })
})

test("setProperty throws error when createMissing is false and intermediate property is missing", () => {
  const obj: any = { name: "John" }
  assert.throws(() => setProperty(obj, ["address", "city"], "NYC", { createMissing: false }), {
    message: 'Property "address" is missing',
  })
})

test("setProperty throws error when createMissing is false and intermediate property is null", () => {
  const obj: any = { address: null }
  assert.throws(() => setProperty(obj, ["address", "city"], "NYC", { createMissing: false }), {
    name: "TypeError",
    message: 'Property "address" must be an object, got null',
  })
})

test("setProperty throws error when createMissing is false and intermediate property is undefined", () => {
  const obj: any = { address: undefined }
  assert.throws(
    () => {
      setProperty(obj, ["address", "city"], "NYC", { createMissing: false })
    },
    {
      name: "TypeError",
      message: 'Property "address" must be an object, got undefined',
    }
  )
})

test("setProperty throws error when createMissing is false and intermediate property is not an object", () => {
  const obj = { name: "John" }
  assert.throws(
    () => {
      setProperty(obj, ["name", "length"], 5 as never, { createMissing: false })
    },
    {
      name: "TypeError",
      message: 'Property "name" must be an object, got string',
    }
  )
})

test("setProperty sets value when createMissing is false and path exists", () => {
  const obj = {
    user: {
      profile: {
        name: "John",
      },
    },
  }
  setProperty(obj, ["user", "profile", "name"], "Jane", { createMissing: false })
  assert.strictEqual(obj.user.profile.name, "Jane")
})

test("setProperty overwrites non-object with object when createMissing is true", () => {
  const obj: any = { name: "John" }
  setProperty(obj, ["name", "first"], "Jane", { createMissing: true, ignoreNonObjects: true })
  assert.deepStrictEqual(obj.name, { first: "Jane" })
})

test("setProperty overwrites non-array with array when createMissing is true", () => {
  const obj: any = { items: "not-array" }
  setProperty(obj, ["items", 0], "value", { createMissing: true, ignoreNonObjects: true })
  assert(Array.isArray(obj.items))
  assert.strictEqual(obj.items[0], "value")
})

test("setProperty handles setting null value", () => {
  const obj: any = {}
  setProperty(obj, ["value"], null, { createMissing: true })
  assert.strictEqual(obj.value, null)
})

test("setProperty handles setting undefined value", () => {
  const obj: any = {}
  setProperty(obj, ["value"], undefined, { createMissing: true })
  assert.strictEqual(obj.value, undefined)
})

test("setProperty handles setting boolean value", () => {
  const obj: any = {}
  setProperty(obj, ["active"], true, { createMissing: true })
  assert.strictEqual(obj.active, true)
})

test("setProperty handles setting number value", () => {
  const obj: any = {}
  setProperty(obj, ["count"], 42, { createMissing: true })
  assert.strictEqual(obj.count, 42)
})

test("setProperty handles setting object value", () => {
  const obj: any = {}
  const nested = { a: 1, b: 2 }
  setProperty(obj, ["nested"], nested, { createMissing: true })
  assert.deepStrictEqual(obj.nested, nested)
})

test("setProperty handles setting array value", () => {
  const obj: any = {}
  const arr = [1, 2, 3]
  setProperty(obj, ["items"], arr, { createMissing: true })
  assert.deepStrictEqual(obj.items, arr)
})

test("setProperty returns the same object reference", () => {
  const obj: any = { name: "John" }
  const result = setProperty(obj, ["age"], 30, { createMissing: true })
  assert.strictEqual(result, obj)
})

test("setProperty handles complex nested structure with arrays and objects", () => {
  const obj: any = {}
  setProperty(obj, ["users", 0, "profile", "name"], "John", { createMissing: true })
  setProperty(obj, ["users", 0, "profile", "age"], 30, { createMissing: true })
  setProperty(obj, ["users", 1, "profile", "name"], "Jane", { createMissing: true })

  assert(Array.isArray(obj.users))
  assert.strictEqual(obj.users[0].profile.name, "John")
  assert.strictEqual(obj.users[0].profile.age, 30)
  assert.strictEqual(obj.users[1].profile.name, "Jane")
})

test("setProperty handles symbol keys", () => {
  const obj: any = {}
  const sym1 = Symbol("key1")
  const sym2 = Symbol("key2")

  setProperty(obj, [sym1], "value1", { createMissing: true })
  setProperty(obj, ["nested", sym2], "value2", { createMissing: true })

  assert.strictEqual(obj[sym1], "value1")
  assert.strictEqual(obj.nested[sym2], "value2")
})

test("setProperty handles very deep nesting (10+ levels)", () => {
  const obj: any = {}
  const depth = 10
  const path = Array.from({ length: depth }, (_, i) => `level${i}`).concat(["value"])

  setProperty(obj, path, "deep" as never, { createMissing: true })

  let current = obj
  for (let i = 0; i < depth; i++) {
    assert(current[`level${i}`] !== undefined)
    current = current[`level${i}`]
  }
  assert.strictEqual(current.value, "deep")
})

test("setProperty handles large arrays", () => {
  const obj: any = {}
  // Use smaller array size for faster test execution
  setProperty(obj, ["items", 0], "first", { createMissing: true })
  setProperty(obj, ["items", 999], "last", { createMissing: true })

  assert(Array.isArray(obj.items))
  assert.strictEqual(obj.items[0], "first")
  assert.strictEqual(obj.items[999], "last")
  assert.strictEqual(obj.items.length, 1000)
})

test("setProperty handles empty string keys", () => {
  const obj: any = {}
  setProperty(obj, [""], "empty-key-value", { createMissing: true })
  setProperty(obj, ["nested", ""], "nested-empty", { createMissing: true })

  assert.strictEqual(obj[""], "empty-key-value")
  assert.strictEqual(obj.nested[""], "nested-empty")
})

test("setProperty handles keys with unicode characters", () => {
  const obj: any = {}
  setProperty(obj, ["key"], "value", { createMissing: true })
  setProperty(obj, ["🔑"], "emoji-key", { createMissing: true })
  setProperty(obj, ["nested", "中文"], "chinese", { createMissing: true })

  assert.strictEqual(obj.key, "value")
  assert.strictEqual(obj["🔑"], "emoji-key")
  assert.strictEqual(obj.nested.中文, "chinese")
})

test("setProperty handles non-integer numeric keys in objects", () => {
  const obj: any = {}
  setProperty(obj, ["data", 1.5], "one-point-five", { createMissing: true })
  setProperty(obj, ["data", "2.5"], "two-point-five", { createMissing: true })

  assert.strictEqual(obj.data[1.5], "one-point-five")
  assert.strictEqual(obj.data["2.5"], "two-point-five")
})

test("setProperty handles setting function values", () => {
  const obj: any = {}
  const fn = () => "result"
  setProperty(obj, ["method"], fn, { createMissing: true })

  assert.strictEqual(obj.method, fn)
  assert.strictEqual(typeof obj.method, "function")
})

test("setProperty handles setting Date objects", () => {
  const obj: any = {}
  const date = new Date("2024-01-01")
  setProperty(obj, ["createdAt"], date, { createMissing: true })

  assert.strictEqual(obj.createdAt, date)
  assert(obj.createdAt instanceof Date)
})

test("setProperty handles setting RegExp objects", () => {
  const obj: any = {}
  const regex = /test/g
  setProperty(obj, ["pattern"], regex, { createMissing: true })

  assert.strictEqual(obj.pattern, regex)
  assert(obj.pattern instanceof RegExp)
})

test("setProperty handles setting nested arrays", () => {
  const obj: any = {}
  const nestedArray = [
    [1, 2],
    [3, 4],
  ]
  setProperty(obj, ["matrix"], nestedArray, { createMissing: true })

  assert.deepStrictEqual(obj.matrix, nestedArray)
  assert(Array.isArray(obj.matrix[0]))
})

test("setProperty handles setting objects with circular references", () => {
  const obj: any = {}
  const circular: any = { name: "circular" }
  circular.self = circular
  setProperty(obj, ["circular"], circular, { createMissing: true })

  assert.strictEqual(obj.circular.name, "circular")
  assert.strictEqual(obj.circular.self, obj.circular)
})

test("setProperty handles createMissing=false with existing but null intermediate", () => {
  const obj: any = { address: null }
  assert.throws(
    () => {
      setProperty(obj, ["address", "city"], "NYC", { createMissing: false })
    },
    {
      name: "TypeError",
      message: 'Property "address" must be an object, got null',
    }
  )
})

test("setProperty handles createMissing=false with existing but undefined intermediate", () => {
  const obj: any = { address: undefined }
  assert.throws(
    () => {
      setProperty(obj, ["address", "city"], "NYC", { createMissing: false })
    },
    {
      name: "TypeError",
      message: 'Property "address" must be an object, got undefined',
    }
  )
})

test("setProperty handles createMissing=false with existing but non-object intermediate", () => {
  const obj: any = { name: "John" }
  assert.throws(
    () => {
      setProperty(obj, ["name", "first"], "Jane", { createMissing: false })
    },
    {
      name: "TypeError",
      message: 'Property "name" must be an object, got string',
    }
  )
})

test("setProperty handles setting string property on array when createMissing=true", () => {
  const obj: any = { items: [1, 2, 3] }
  // Arrays in JavaScript can have string properties, but they won't be converted to objects
  // The array remains an array, and the property is set on it
  setProperty(obj, ["items", "metadata"], "info", { createMissing: true })

  assert(Array.isArray(obj.items))
  assert.strictEqual(obj.items.length, 3)
  assert.strictEqual(obj.items.metadata, "info")
})

test("setProperty throws error when ignoreNonObjects is false and trying to set property on primitive", () => {
  const obj: any = { name: "John" }
  assert.throws(
    () => {
      setProperty(obj, ["name", "first"], "Jane", { createMissing: true, ignoreNonObjects: false })
    },
    {
      name: "TypeError",
      message: 'Property "name" must be an object, got string',
    }
  )
})

test("setProperty rejects a root that is not an object", () => {
  for (const [root, type] of [
    [null, "null"],
    [undefined, "undefined"],
    ["John", "string"],
  ] as const) {
    assert.throws(() => setProperty(root as any, ["key"], "value", { createMissing: true }), {
      name: "TypeError",
      message: `object must be an object, got ${type}`,
    })
  }
})

test("setProperty rejects __proto__ anywhere in the path", () => {
  const object: Record<string, unknown> = {}

  for (const path of [
    ["__proto__", "polluted"],
    ["a", "__proto__"],
    [["__proto__"] as never, "polluted"],
  ]) {
    assert.throws(() => setProperty(object, path, "yes", { createMissing: true }), {
      name: "RangeError",
      message: /^path must not have the key "__proto__", got /,
    })
  }

  assert.strictEqual(({} as any).polluted, undefined)
  assert.deepStrictEqual(object, {})
})

test("setProperty creates its own object in place of an inherited method", () => {
  const path = ["constructor", "prototype", "polluted"]
  const object: Record<string, unknown> = {}

  assert.throws(() => setProperty(object, path, "yes"), {
    name: "Error",
    message: 'Property "constructor" is missing',
  })
  setProperty(object, path, "yes", { createMissing: true, ignoreNonObjects: true })

  assert.deepStrictEqual(object, { constructor: { prototype: { polluted: "yes" } } })
  assert.strictEqual(({} as any).polluted, undefined)
})

test("setProperty goes through a getter of a class", () => {
  class User {
    #address = { city: "NYC" }
    get address() {
      return this.#address
    }
  }

  assert.strictEqual(setProperty(new User(), ["address", "city"], "LA").address.city, "LA")
})

test("setProperty creates everything below a replaced value", () => {
  const object: any = { name: "John" }
  setProperty(object, ["name", "a", 0], 1, { ignoreNonObjects: true })
  assert.deepStrictEqual(object, { name: { a: [1] } })
})

test("setProperty leaves the object as it was when it throws", () => {
  const object: any = { user: { name: "John" } }

  assert.throws(
    () => setProperty(object, ["user", "name", "first"], 1, { createMissing: true }),
    TypeError
  )
  assert.throws(
    () => setProperty(object, ["user", "age", "x"], 1, { ignoreNonObjects: true }),
    Error
  )
  assert.deepStrictEqual(object, { user: { name: "John" } })
})

test("setProperty replaces null and primitives only with their own options", () => {
  const create = () => ({ user: null, name: "John" }) as any

  assert.deepStrictEqual(setProperty(create(), ["user", "age"], 1, { createMissing: true }).user, {
    age: 1,
  })
  assert.throws(() => setProperty(create(), ["user", "age"], 1, { ignoreNonObjects: true }), {
    name: "TypeError",
    message: 'Property "user" must be an object, got null',
  })
  assert.deepStrictEqual(
    setProperty(create(), ["name", "first"], "J", { ignoreNonObjects: true }).name,
    { first: "J" }
  )
})

test("setProperty adds the property itself without options", () => {
  const object: Record<string, unknown> = {}
  assert.deepStrictEqual(setProperty(object, ["name"], "John"), { name: "John" })
})

test("setProperty checks the type of the value by the path", () => {
  const messages: Record<string, unknown> = {}
  setProperty(messages, "pages.home".split("."), { title: "Hi" }, { createMissing: true })
  assert.deepStrictEqual(messages, { pages: { home: { title: "Hi" } } })

  const user = { address: { zip: 1 } }
  // @ts-expect-error The zip is a number.
  setProperty(user, ["address", "zip"], "10115")
  assert.strictEqual(user.address.zip, "10115")

  const draft: { address?: { city: string } } = {}
  setProperty(draft, ["address", "city"], "NYC", { createMissing: true })
  assert.deepStrictEqual(draft, { address: { city: "NYC" } })
})
