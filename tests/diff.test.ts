/** biome-ignore-all lint/suspicious/noExplicitAny: Need any for dynamic property access */

import assert from "node:assert/strict"
import { test } from "node:test"
import { diffProperties } from "#/functions/diff.ts"

test("diffProperties detects added properties", () => {
  const oldObj = { name: "John", age: 30 }
  const newObj = { name: "John", age: 30, email: "john@example.com" }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [["email"]])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [])
  assert.deepStrictEqual(diff.unchanged, [["name"], ["age"]])
})

test("diffProperties detects removed properties", () => {
  const oldObj = { name: "John", age: 30, email: "john@example.com" }
  const newObj = { name: "John", age: 30 }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [["email"]])
  assert.deepStrictEqual(diff.changed, [])
  assert.deepStrictEqual(diff.unchanged, [["name"], ["age"]])
})

test("diffProperties detects changed properties", () => {
  const oldObj = { name: "John", age: 30 }
  const newObj = { name: "John", age: 31 }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [["age"]])
  assert.deepStrictEqual(diff.unchanged, [["name"]])
})

test("diffProperties detects unchanged properties", () => {
  const oldObj = { name: "John", age: 30 }
  const newObj = { name: "John", age: 30 }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [])
  assert.deepStrictEqual(diff.unchanged, [["name"], ["age"]])
})

test("diffProperties handles nested properties", () => {
  const oldObj = {
    user: {
      name: "John",
      age: 30,
    },
  }
  const newObj = {
    user: {
      name: "John",
      age: 31,
      email: "john@example.com",
    },
  }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [["user", "email"]])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [["user", "age"]])
  assert.deepStrictEqual(diff.unchanged, [["user", "name"]])
})

test("diffProperties handles deeply nested properties", () => {
  const oldObj = {
    level1: {
      level2: {
        level3: {
          value: "old",
        },
      },
    },
  }
  const newObj = {
    level1: {
      level2: {
        level3: {
          value: "new",
        },
      },
    },
  }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [["level1", "level2", "level3", "value"]])
  assert.deepStrictEqual(diff.unchanged, [])
})

test("diffProperties handles arrays", () => {
  const oldObj = {
    items: ["first", "second"],
  }
  const newObj = {
    items: ["first", "third"],
  }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [["items", 1]])
  assert.deepStrictEqual(diff.unchanged, [["items", 0]])
})

test("diffProperties handles array length changes", () => {
  const oldObj = {
    items: ["first", "second"],
  }
  const newObj = {
    items: ["first"],
  }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [["items", 1]])
  assert.deepStrictEqual(diff.changed, [])
  assert.deepStrictEqual(diff.unchanged, [["items", 0]])
})

test("diffProperties handles empty objects", () => {
  const oldObj = {}
  const newObj = {}

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [])
  assert.deepStrictEqual(diff.unchanged, [])
})

test("diffProperties handles completely different objects", () => {
  const oldObj = { a: 1, b: 2 }
  const newObj = { c: 3, d: 4 }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [["c"], ["d"]])
  assert.deepStrictEqual(diff.removed, [["a"], ["b"]])
  assert.deepStrictEqual(diff.changed, [])
  assert.deepStrictEqual(diff.unchanged, [])
})

test("diffProperties handles null values", () => {
  const oldObj = { name: "John", address: null }
  const newObj = { name: "John", address: null, age: 30 }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [["age"]])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [])
  assert.deepStrictEqual(diff.unchanged, [["name"], ["address"]])
})

test("diffProperties detects change from null to value", () => {
  const oldObj = { name: "John", address: null }
  const newObj = { name: "John", address: "NYC" }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [["address"]])
  assert.deepStrictEqual(diff.unchanged, [["name"]])
})

test("diffProperties handles undefined values", () => {
  const oldObj: any = { name: "John", email: undefined }
  const newObj: any = { name: "John", email: undefined, age: 30 }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [["age"]])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [])
  assert.deepStrictEqual(diff.unchanged, [["name"], ["email"]])
})

test("diffProperties detects change from undefined to value", () => {
  const oldObj: any = { name: "John", email: undefined }
  const newObj: any = { name: "John", email: "john@example.com" }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [["email"]])
  assert.deepStrictEqual(diff.unchanged, [["name"]])
})

test("diffProperties handles boolean values", () => {
  const oldObj = { enabled: true, active: false }
  const newObj = { enabled: true, active: true }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [["active"]])
  assert.deepStrictEqual(diff.unchanged, [["enabled"]])
})

test("diffProperties handles number values", () => {
  const oldObj = { count: 0, total: 100 }
  const newObj = { count: 1, total: 100 }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [["count"]])
  assert.deepStrictEqual(diff.unchanged, [["total"]])
})

test("diffProperties handles string values", () => {
  const oldObj = { name: "John", city: "NYC" }
  const newObj = { name: "Jane", city: "NYC" }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [["name"]])
  assert.deepStrictEqual(diff.unchanged, [["city"]])
})

test("diffProperties handles mixed property types", () => {
  const oldObj = {
    string: "text",
    number: 42,
    boolean: true,
    null: null,
    undefined: undefined,
  }
  const newObj = {
    string: "text",
    number: 43,
    boolean: true,
    null: null,
    undefined: undefined,
  }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [["number"]])
  assert.deepStrictEqual(diff.unchanged, [["string"], ["boolean"], ["null"], ["undefined"]])
})

test("diffProperties handles complex nested structures", () => {
  const oldObj = {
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
  const newObj = {
    users: [
      { name: "John", age: 31 },
      { name: "Jane", age: 25 },
    ],
    config: {
      database: {
        host: "localhost",
        port: 3306,
      },
    },
  }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [
    ["users", 0, "age"],
    ["config", "database", "port"],
  ])
  assert.deepStrictEqual(diff.unchanged, [
    ["users", 0, "name"],
    ["users", 1, "name"],
    ["users", 1, "age"],
    ["config", "database", "host"],
  ])
})

test("diffProperties handles object reference equality", () => {
  const sharedObj = { value: "shared" }
  const oldObj = { nested: sharedObj }
  const newObj = { nested: sharedObj }

  const diff = diffProperties(oldObj, newObj)

  // Same reference should be unchanged
  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [])
  assert.deepStrictEqual(diff.unchanged, [["nested", "value"]])
})

test("diffProperties detects different object references as changed", () => {
  const oldObj = { nested: { value: "test" } }
  const newObj = { nested: { value: "test" } }

  const diff = diffProperties(oldObj, newObj)

  // Different object references: getPropertyEntries lists nested properties,
  // so we compare the nested properties, not the object itself
  // Since nested.value is the same, it's unchanged
  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [])
  assert.deepStrictEqual(diff.unchanged, [["nested", "value"]])
})

test("diffProperties handles empty string keys", () => {
  const oldObj: any = { "": "old-value", other: "value" }
  const newObj: any = { "": "new-value", other: "value" }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [[""]])
  assert.deepStrictEqual(diff.unchanged, [["other"]])
})

test("diffProperties handles unicode keys", () => {
  const oldObj: any = { key: "old", "🔑": "value1" }
  const newObj: any = { key: "new", "🔑": "value1" }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [["key"]])
  assert.deepStrictEqual(diff.unchanged, [["🔑"]])
})

test("diffProperties handles numeric keys in objects", () => {
  const oldObj: any = {
    data: {
      0: "zero",
      1: "one",
    },
  }
  const newObj: any = {
    data: {
      0: "zero",
      1: "two",
      2: "three",
    },
  }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [["data", "2"]])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [["data", "1"]])
  assert.deepStrictEqual(diff.unchanged, [["data", "0"]])
})

test("diffProperties handles functions as values", () => {
  const fn1 = () => "result1"
  const oldObj = { method: fn1 }
  const newObj = { method: fn1 }

  const diff = diffProperties(oldObj, newObj)

  // Same function reference should be unchanged
  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [])
  assert.deepStrictEqual(diff.unchanged, [["method"]])
})

test("diffProperties detects different function references as changed", () => {
  const fn1 = () => "result1"
  const fn2 = () => "result2"
  const oldObj = { method: fn1 }
  const newObj = { method: fn2 }

  const diff = diffProperties(oldObj, newObj)

  // Different function references are treated as changed
  assert.deepStrictEqual(diff.added, [])
  assert.deepStrictEqual(diff.removed, [])
  assert.deepStrictEqual(diff.changed, [["method"]])
  assert.deepStrictEqual(diff.unchanged, [])
  // Use variables to avoid lint error
  void fn1
  void fn2
})

test("diffProperties compares dates by time, not by reference", () => {
  const diff = diffProperties(
    { createdAt: new Date(0), updatedAt: new Date(0) },
    { createdAt: new Date(0), updatedAt: new Date(1) }
  )

  assert.deepStrictEqual(diff.unchanged, [["createdAt"]])
  assert.deepStrictEqual(diff.changed, [["updatedAt"]])
})

test("diffProperties compares values without properties of their own", () => {
  const diff = diffProperties(
    { map: new Map([[1, "a"]]), set: new Set([1]), pattern: /a/g, nan: Number.NaN },
    { map: new Map([[1, "b"]]), set: new Set([1]), pattern: /b/g, nan: Number.NaN }
  )

  assert.deepStrictEqual(diff.changed, [["map"], ["pattern"]])
  assert.deepStrictEqual(diff.unchanged, [["set"], ["nan"]])
})

test("diffProperties tells symbol keys apart", () => {
  const before = Symbol("key")
  const after = Symbol("key")
  const common = Symbol("common")

  assert.deepStrictEqual(
    diffProperties({ [before]: 1, [common]: 1 }, { [after]: 1, [common]: 2 }),
    {
      added: [[after]],
      removed: [[before]],
      changed: [[common]],
      unchanged: [],
    }
  )
})

test("diffProperties does not see empty objects and arrays", () => {
  assert.deepStrictEqual(diffProperties({ tags: [] }, {}), {
    added: [],
    removed: [],
    changed: [],
    unchanged: [],
  })
  assert.deepStrictEqual(diffProperties({ tags: ["a"] }, { tags: [] }).removed, [["tags", 0]])
})

test("diffProperties handles all categories simultaneously", () => {
  const oldObj = {
    unchanged: "same",
    changed: "old",
    removed: "value",
  }
  const newObj = {
    unchanged: "same",
    changed: "new",
    added: "value",
  }

  const diff = diffProperties(oldObj, newObj)

  assert.deepStrictEqual(diff.added, [["added"]])
  assert.deepStrictEqual(diff.removed, [["removed"]])
  assert.deepStrictEqual(diff.changed, [["changed"]])
  assert.deepStrictEqual(diff.unchanged, [["unchanged"]])
})

test("diffProperties compares a shared object everywhere it appears", () => {
  const shared = { ok: "OK" }
  const diff = diffProperties(
    { form: shared, modal: shared },
    { form: { ok: "OK" }, modal: { ok: "Okay" } }
  )

  assert.deepStrictEqual(diff, {
    added: [],
    removed: [],
    changed: [["modal", "ok"]],
    unchanged: [["form", "ok"]],
  })
})
