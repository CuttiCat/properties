import assert from "node:assert/strict"
import { test } from "node:test"
import { createMissingError, createNotObjectError } from "#/internal/errors.ts"

test("createMissingError names the path", () => {
  assert.strictEqual(createMissingError(["a", 0]).message, 'Property "a[0]" is missing')
})

test("createNotObjectError names the path, or the root for an empty one", () => {
  const { message } = createNotObjectError(["a"], null)
  assert.strictEqual(message, 'Property "a" must be an object, got null')
  assert.strictEqual(createNotObjectError([], 1).message, "object must be an object, got number")
})
