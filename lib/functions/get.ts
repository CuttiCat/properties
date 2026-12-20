import { isObject } from "@cutticat/objects"
import type { FullyUndefinable, Property, PropertyPath } from "@cutticat/types"
import { createMissingError, createNotObjectError } from "#/internal/errors.ts"

/**
 * Options for {@link getProperty}.
 *
 * @typeParam ThrowsOnMissing - Type of `throwOnMissing`; `true` takes `undefined` for a missing
 *   property out of the result.
 */
export type GetPropertyOptions<ThrowsOnMissing extends boolean = boolean> = FullyUndefinable<{
  /**
   * Throw when the property is missing, to tell it from one that holds `undefined`. Defaults to
   * `false`.
   */
  throwOnMissing: ThrowsOnMissing
}>

/**
 * Gets a property of an object by its path.
 *
 * Reads inherited properties too, but does not go into primitives and functions.
 *
 * @typeParam ObjectType - Type of the object.
 * @typeParam PathType - Type of the path.
 * @typeParam ThrowsOnMissing - Whether a missing property throws.
 * @param object - Object to read.
 * @param path - Keys leading to the property; an empty path gives the object itself.
 * @param options - What to do with a missing property.
 * @returns The value, or `undefined` when there is no such property.
 * @throws {Error} When the property is missing and `throwOnMissing` is set.
 * @throws {TypeError} When a value on the way is not an object and `throwOnMissing` is set.
 *
 * @example
 * ```typescript
 * const user = { name: "John", address: { city: "NYC" } }
 *
 * getProperty(user, ["address", "city"]) // "NYC"
 * getProperty(user, ["age"]) // undefined
 * getProperty(user, ["age"], { throwOnMissing: true })
 * // Error: Property "age" is missing
 * ```
 */
export function getProperty<
  ObjectType extends object,
  const PathType extends Readonly<PropertyPath>,
  ThrowsOnMissing extends boolean = false,
>(
  object: ObjectType,
  path: PathType,
  { throwOnMissing = false as ThrowsOnMissing }: Readonly<GetPropertyOptions<ThrowsOnMissing>> = {}
): ThrowsOnMissing extends true
  ? Property<ObjectType, PathType>
  : Property<ObjectType, PathType> | undefined {
  type Result = ReturnType<typeof getProperty<ObjectType, PathType, ThrowsOnMissing>>
  let current: unknown = object

  for (const [index, key] of path.entries()) {
    if (!isObject(current)) {
      if (throwOnMissing) throw createNotObjectError(path.slice(0, index), current)
      return undefined as Result
    }

    if (!(key in current)) {
      if (throwOnMissing) throw createMissingError(path.slice(0, index + 1))
      return undefined as Result
    }

    current = current[key]
  }

  return current as Result
}
