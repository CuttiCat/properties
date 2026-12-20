import type { PropertyPath } from "@cutticat/types"
import { formatPropertyPath } from "#/functions/paths/formatting.ts"

/** The error for a key that is not in its object; the path ends with that key. */
export function createMissingError(path: Readonly<PropertyPath>): Error {
  return new Error(`Property "${formatPropertyPath(path)}" is missing`)
}

/** The error for a value a path cannot lead through; an empty path stands for the root object. */
export function createNotObjectError(path: Readonly<PropertyPath>, value: unknown): TypeError {
  const name = path.length > 0 ? `Property "${formatPropertyPath(path)}"` : "object"
  return new TypeError(`${name} must be an object, got ${value === null ? "null" : typeof value}`)
}
