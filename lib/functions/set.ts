/** biome-ignore-all lint/suspicious/noExplicitAny: Need any for dynamic property access */

import type { FullyUndefinable } from "@cutticat/types"
import type { Property, PropertyPath } from "@/types/index.js"
import { propertyPathToString } from "./paths/to-string.js"

/**
 * Options for the `setProperty` function.
 *
 * @property createMissing — when `true`, creates intermediate objects/arrays when missing.
 *                           When `false` (default), throws if intermediate properties are missing.
 * @property ignoreNonObjects — when `true`, allows overwriting primitives with objects/arrays.
 *                              When `false` (default), throws when setting properties on non-objects.
 */
export type SetPropertyOptions = FullyUndefinable<{
  /**
   * When `true`, creates intermediate objects/arrays when missing.
   * When `false` (default), throws if intermediate properties are missing.
   *
   * @default false
   */
  createMissing: boolean
  /**
   * When `true`, allows overwriting primitives with objects/arrays.
   * When `false` (default), throws when setting properties on non-objects.
   *
   * @default false
   */
  ignoreNonObjects: boolean
}>

/**
 * Sets a property value on an object by path.
 *
 * Traverses the object structure along the path and sets the value at the end.
 * Creates intermediate objects/arrays when missing (depending on options).
 * Mutates the original object.
 *
 * @template ObjectType — type of the object to set the property on
 * @template PathType — property path (array of keys)
 * @template ValueType — type of the value to set
 *
 * @param object — object to set the property on (will be mutated)
 * @param path — property path (array of keys)
 * @param value — value to set at the path
 * @param options — configuration options
 *
 * @returns The object with the property set (same reference)
 *
 * @throws {Error} When `createMissing` is `false` and an intermediate property is missing
 * @throws {Error} When `ignoreNonObjects` is `false` and a property is set on a non-object
 *
 * @example
 * ```ts
 * const user = { name: 'John' }
 *
 * setProperty(user, ['age'], 30, { createMissing: true })
 * // user = { name: 'John', age: 30 }
 *
 * setProperty(user, ['address', 'city'], 'NYC', { createMissing: true })
 * // user = { name: 'John', age: 30, address: { city: 'NYC' } }
 *
 * setProperty(user, ['tags', 0], 'vip', { createMissing: true })
 * // user = { ..., tags: ['vip'] }
 * ```
 */
export function setProperty<
  ObjectType extends object,
  PathType extends PropertyPath,
  ValueType extends Property<ObjectType, PathType>,
>(
  object: ObjectType,
  path: Readonly<PathType>,
  value: ValueType,
  { createMissing = false, ignoreNonObjects = false }: Readonly<SetPropertyOptions> = {}
): ObjectType {
  if (path.length === 0) throwEmptyPathError()

  let initial: any = object

  if (initial == null) {
    if (!createMissing) throwMissingError(0)
    initial = createContainer(path[0]!)
  }

  let previous: any
  let previousKey: PropertyKey | undefined
  let current: any = initial

  for (let i = 0; i < path.length; i++) {
    const currentKey = path[i]!

    if (current == null) {
      if (!createMissing) throwMissingError(i + 1)
      current = createContainer(currentKey)
      if (previous != null && previousKey != null) previous[previousKey] = current
    }

    if (typeof current !== "object") {
      if (!ignoreNonObjects) throwNonObjectError(i + 1)
      current = createContainer(currentKey)
      if (previous != null && previousKey != null) previous[previousKey] = current
    }

    if (i >= path.length - 1) {
      current[currentKey] = value
      break
    }

    const nextKey = path[i + 1]!

    if (!(currentKey in current)) {
      if (!createMissing) throwMissingError(i + 1)
      current[currentKey] = createContainer(nextKey)
    }

    previous = current
    previousKey = currentKey
    current = current[currentKey]
  }

  return initial

  // Helpers

  function throwEmptyPathError(): never {
    throw new Error("Path cannot be empty")
  }

  function throwMissingError(pathLength: number): never {
    throw new Error(`Property "${propertyPathToString(path.slice(0, pathLength))}" is missing`)
  }

  function throwNonObjectError(pathLength: number): never {
    throw new Error(
      `Property "${propertyPathToString(path.slice(0, pathLength))}" is not an object`
    )
  }

  function createContainer(key: PropertyKey): Record<PropertyKey, unknown> | unknown[] {
    return typeof key === "number" ? [] : {}
  }
}
