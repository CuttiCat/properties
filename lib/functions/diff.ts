import type { PropertyPath } from "@/types/index.js"
import { enumProperties } from "./enum.js"
import { getProperty } from "./get.js"

/**
 * Result of comparing properties of two objects.
 *
 * Contains arrays of property paths grouped by change type.
 */
export type PropertiesDiff = {
  /** Paths to properties added in the new object */
  added: PropertyPath[]
  /** Paths to properties removed from the old object */
  removed: PropertyPath[]
  /** Paths to properties with changed values */
  changed: PropertyPath[]
  /** Paths to properties with unchanged values */
  unchanged: PropertyPath[]
}

/**
 * Computes the difference between two objects by comparing their properties by path.
 *
 * Recursively enumerates all properties of both objects and compares their values.
 * The result contains property paths in categories:
 * - `added` — properties only in the new object
 * - `removed` — properties only in the old object
 * - `changed` — properties in both objects with different values
 * - `unchanged` — properties in both objects with the same values
 *
 * Value comparison is strict (`===`). For objects and arrays, references are compared, not contents.
 *
 * @param oldObject — old object to compare
 * @param newObject — new object to compare
 *
 * @returns Object with the property difference
 *
 * @example
 * ```ts
 * const oldUser = { name: 'John', age: 30, address: { city: 'NYC' } }
 * const newUser = {
 *   name: 'John',
 *   age: 31,
 *   address: { city: 'NYC', zip: '10001' },
 *   email: 'john@example.com'
 * }
 *
 * calculatePropertiesDiff(oldUser, newUser)
 * // {
 * //   added: [['email'], ['address', 'zip']],
 * //   removed: [],
 * //   changed: [['age']],
 * //   unchanged: [['name'], ['address', 'city']]
 * // }
 * ```
 */
export function calculatePropertiesDiff(oldObject: object, newObject: object): PropertiesDiff {
  const oldPaths = enumProperties(oldObject)
  const newPaths = enumProperties(newObject)

  const oldPathsSet = new Set(oldPaths.map(path => JSON.stringify(path)))
  const newPathsSet = new Set(newPaths.map(path => JSON.stringify(path)))

  const added: PropertyPath[] = []
  const removed: PropertyPath[] = []
  const changed: PropertyPath[] = []
  const unchanged: PropertyPath[] = []

  // Find added properties
  for (const newPath of newPaths) {
    const pathStr = JSON.stringify(newPath)
    if (!oldPathsSet.has(pathStr)) added.push(newPath)
  }

  // Find removed properties
  for (const oldPath of oldPaths) {
    const pathStr = JSON.stringify(oldPath)
    if (!newPathsSet.has(pathStr)) removed.push(oldPath)
  }

  // Find common properties and compare their values
  for (const path of oldPaths) {
    const pathStr = JSON.stringify(path)

    if (newPathsSet.has(pathStr)) {
      const oldValue = getProperty(oldObject, path)
      const newValue = getProperty(newObject, path)

      // Use strict comparison
      if (oldValue === newValue) unchanged.push(path)
      else changed.push(path)
    }
  }

  return {
    added,
    removed,
    changed,
    unchanged,
  }
}
