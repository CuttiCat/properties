import { isPlainObject } from "@cutticat/objects"
import type { PropertyPath } from "@cutticat/types"

/**
 * Lists every value nested in an object with its path: `Object.entries` in depth.
 *
 * Goes into plain objects and arrays; a `Date`, a `Map`, or a class instance is a value. Empty
 * objects and arrays are not listed. Takes own enumerable properties, symbol keys included.
 *
 * A shared object is listed in every place it is found, a cycle ends where an object meets itself.
 *
 * @param object - Object to list.
 * @returns Pairs of a path and a value, in the order of the object. Array indexes are numbers.
 *
 * @example
 * ```typescript
 * getPropertyEntries({ name: "John", tags: ["a", "b"], address: { city: "NYC" } })
 * // [
 * //   [["name"], "John"],
 * //   [["tags", 0], "a"],
 * //   [["tags", 1], "b"],
 * //   [["address", "city"], "NYC"],
 * // ]
 * ```
 */
export function getPropertyEntries(object: object): [path: PropertyPath, value: unknown][] {
  // Only the objects around the current one: the same object elsewhere is not a cycle
  const ancestors = new Set<object>()

  return visit(object, [])

  // Helpers

  function visit(
    parent: object,
    basePath: Readonly<PropertyPath>
  ): [path: PropertyPath, value: unknown][] {
    if (ancestors.has(parent)) return []

    ancestors.add(parent)
    const entries = listOwnEntries(parent).flatMap(
      ([key, value]): [path: PropertyPath, value: unknown][] => {
        const path = [...basePath, key]
        return isPlainObject(value) || Array.isArray(value) ? visit(value, path) : [[path, value]]
      }
    )
    ancestors.delete(parent)

    return entries
  }

  /** Own enumerable properties, symbol keys included, with array indexes as numbers. */
  function listOwnEntries(object: object): [key: PropertyKey, value: unknown][] {
    const symbolEntries = Object.getOwnPropertySymbols(object)
      .filter(symbol => Object.prototype.propertyIsEnumerable.call(object, symbol))
      .map((symbol): [symbol, unknown] => [symbol, object[symbol as keyof object]])

    return [
      ...Object.entries(object).map(([key, value]): [string | number, unknown] => [
        Array.isArray(object) && isArrayIndex(key) ? Number(key) : key,
        value,
      ]),
      ...symbolEntries,
    ]
  }

  /** Tells an index from an extra property of an array, such as `007`. */
  function isArrayIndex(key: string): boolean {
    return /^\d+$/.test(key) && String(Number(key)) === key
  }
}

/**
 * Lists the path of every value nested in an object: `Object.keys` in depth.
 *
 * Follows the same rules as {@link getPropertyEntries}.
 *
 * @param object - Object to list.
 * @returns The paths, in the order of the object.
 *
 * @example
 * ```typescript
 * getPropertyPaths({ name: "John", tags: ["a", "b"], address: { city: "NYC" } })
 * // [["name"], ["tags", 0], ["tags", 1], ["address", "city"]]
 * ```
 */
export function getPropertyPaths(object: object): PropertyPath[] {
  return getPropertyEntries(object).map(([path]) => path)
}
