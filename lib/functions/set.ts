import { isObject } from "@cutticat/objects"
import type { FullyUndefinable, Property, PropertyPath } from "@cutticat/types"
import { createMissingError, createNotObjectError } from "#/internal/errors.ts"
import { formatPropertyPath } from "./paths/formatting.ts"

/** Options for {@link setProperty}. */
export type SetPropertyOptions = FullyUndefinable<{
  /**
   * Create objects in place of missing ones, `null`, and `undefined`: an array for a number key, a
   * plain object for any other. Defaults to `false`.
   */
  createMissing: boolean
  /**
   * Replace primitives and functions on the way with objects, as `createMissing` does. Defaults to
   * `false`.
   */
  ignoreNonObjects: boolean
}>

/**
 * Sets a property of an object by its path. Changes the object, but not when it throws.
 *
 * The property itself is added when missing, whatever the options. An inherited method on the way,
 * such as `constructor`, counts as missing.
 *
 * @typeParam ObjectType - Type of the object.
 * @typeParam PathType - Type of the path.
 * @param object - Object to change.
 * @param path - Keys leading to the property.
 * @param value - Value to set.
 * @param options - What to do when the path leads through something that is not an object.
 * @returns The same object.
 * @throws {RangeError} When the path is empty or has the key `__proto__`.
 * @throws {Error} When an object on the way is missing and `createMissing` is not set.
 * @throws {TypeError} When a value on the way is not an object and the options do not replace it.
 *
 * @example
 * ```typescript
 * setProperty({ name: "John" }, ["name"], "Jane") // { name: "Jane" }
 *
 * const settings: Record<string, unknown> = {}
 * setProperty(settings, ["tags", 0], "vip", { createMissing: true }) // { tags: ["vip"] }
 * setProperty(settings, ["address", "city"], "NYC")
 * // Error: Property "address" is missing
 * ```
 */
export function setProperty<
  ObjectType extends object,
  const PathType extends Readonly<PropertyPath>,
>(
  object: ObjectType,
  path: PathType,
  value: Property<ObjectType, PathType>,
  { createMissing = false, ignoreNonObjects = false }: Readonly<SetPropertyOptions> = {}
): ObjectType {
  // Validate

  if (!isObject(object)) {
    throw createNotObjectError([], object)
  }

  if (path.length === 0) {
    throw new RangeError("path must have at least one key, got []")
  }

  // A key may come from JSON as ["__proto__"], which turns into the same string
  if (path.some(key => String(key) === "__proto__")) {
    throw new RangeError(`path must not have the key "__proto__", got ${formatPropertyPath(path)}`)
  }

  // Set

  let parent: Record<PropertyKey, unknown> = object
  // Below a created object everything is missing and must be created too
  let isCreated = false

  for (const [index, key] of path.slice(0, -1).entries()) {
    const exists =
      Object.hasOwn(parent, key) || (key in parent && typeof parent[key] !== "function")
    const child = exists ? parent[key] : undefined

    if (isObject(child)) {
      parent = child
      continue
    }

    if (!isCreated && !(child == null ? createMissing : ignoreNonObjects)) {
      const currentPath = path.slice(0, index + 1)
      throw exists ? createNotObjectError(currentPath, child) : createMissingError(currentPath)
    }

    const created = (typeof path[index + 1] === "number" ? [] : {}) as Record<PropertyKey, unknown>
    parent[key] = created
    parent = created
    isCreated = true
  }

  parent[path.at(-1)!] = value

  return object
}
