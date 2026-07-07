import type { Property, PropertyPath } from "@/types/index.js"
import { propertyPathToString } from "./paths/to-string.js"

/**
 * Gets an object property value by path.
 *
 * Traverses the object structure along the given path and returns the value at the end.
 * If the path does not exist or an intermediate property is null/undefined or not an object,
 * returns `undefined` (unless `throwOnMissing` is `true`).
 *
 * @template ObjectType — type of the object to extract the property from
 * @template PathType — property path (array of keys)
 * @template ThrowsOnMissing — whether to throw when the property is missing
 *
 * @param object — object to extract the property from
 * @param path — property path (array of keys)
 * @param throwOnMissing — when `true`, throws on missing or invalid properties.
 *                         When `false` (default), returns `undefined`.
 *
 * @returns The property value at the path or `undefined` when missing (unless `throwOnMissing` is `true`)
 *
 * @throws {Error} When `throwOnMissing` is `true` and the path is missing or invalid
 *
 * @example
 * ```ts
 * const user = { name: 'John', address: { city: 'NYC' } }
 *
 * getProperty(user, ['name']) // 'John'
 * getProperty(user, ['address', 'city']) // 'NYC'
 * getProperty(user, ['age']) // undefined
 * getProperty(user, ['email'], true) // throws Error
 * ```
 */
export function getProperty<
  ObjectType extends object,
  PathType extends PropertyPath,
  ThrowsOnMissing extends boolean = false,
>(
  object: ObjectType,
  path: Readonly<PathType>,
  throwOnMissing: ThrowsOnMissing = false as ThrowsOnMissing
): ThrowsOnMissing extends true
  ? Property<ObjectType, PathType>
  : Property<ObjectType, PathType> | undefined {
  // biome-ignore lint/suspicious/noExplicitAny: Ok here
  let current = object as any

  for (let i = 0; i < path.length; i++) {
    if (current == null) {
      if (throwOnMissing)
        throw new Error(`Property "${propertyPathToString(path.slice(0, i + 1))}" is missing`)

      // biome-ignore lint/suspicious/noExplicitAny: Ok here
      return undefined as any
    }

    if (typeof current !== "object") {
      if (throwOnMissing)
        throw new Error(`Property "${propertyPathToString(path.slice(0, i + 1))}" is not an object`)

      // biome-ignore lint/suspicious/noExplicitAny: Ok here
      return undefined as any
    }

    const key = path[i]!

    if (!(key in current)) {
      if (throwOnMissing)
        throw new Error(`Property "${propertyPathToString(path.slice(0, i + 1))}" is missing`)

      // biome-ignore lint/suspicious/noExplicitAny: Ok here
      return undefined as any
    }

    current = current[key]
  }

  return current
}
