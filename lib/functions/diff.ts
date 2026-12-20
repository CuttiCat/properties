import { deepEqual } from "@cutticat/objects"
import type { PropertyPath } from "@cutticat/types"
import { getPropertyEntries } from "./enumeration.ts"

/** Paths of the properties of two objects, by what happened to them. */
export type PropertiesDiff = {
  /** Paths only the new object has. */
  added: PropertyPath[]
  /** Paths only the old object has. */
  removed: PropertyPath[]
  /** Paths both have, with different values. */
  changed: PropertyPath[]
  /** Paths both have, with equal values. */
  unchanged: PropertyPath[]
}

/** A property with its path. */
type Entry = {
  path: PropertyPath
  value: unknown
}

/**
 * Compares two objects property by property.
 *
 * Takes the properties of {@link getPropertyEntries}, so `{ tags: [] }` and `{}` do not differ.
 * Compares values by `deepEqual` from `@cutticat/objects`.
 *
 * @param oldObject - Object before the change.
 * @param newObject - Object after the change.
 * @returns The paths by category: added ones in the order of the new object, others in the order of
 *   the old one.
 *
 * @example
 * ```typescript
 * diffProperties(
 *   { name: "John", age: 30, address: { city: "NYC" } },
 *   { name: "John", age: 31, address: { zip: "10001" } }
 * )
 * // {
 * //   added: [["address", "zip"]],
 * //   removed: [["address", "city"]],
 * //   changed: [["age"]],
 * //   unchanged: [["name"]],
 * // }
 * ```
 */
export function diffProperties(oldObject: object, newObject: object): PropertiesDiff {
  const symbolIds = new Map<symbol, number>()
  const oldEntries = indexEntries(oldObject)
  const newEntries = indexEntries(newObject)
  const common = [...oldEntries].filter(([id]) => newEntries.has(id))
  const { changed = [], unchanged = [] } = Object.groupBy(common, ([id, { value }]) =>
    deepEqual(value, newEntries.get(id)!.value) ? "unchanged" : "changed"
  )

  return {
    added: toPaths([...newEntries].filter(([id]) => !oldEntries.has(id))),
    removed: toPaths([...oldEntries].filter(([id]) => !newEntries.has(id))),
    changed: toPaths(changed),
    unchanged: toPaths(unchanged),
  }

  // Helpers

  function indexEntries(object: object): Map<string, Entry> {
    return new Map(getPropertyEntries(object).map(([path, value]) => [toId(path), { path, value }]))
  }

  /** Text that only equal paths share: JSON has no symbols, so each gets a number. */
  function toId(path: Readonly<PropertyPath>): string {
    return JSON.stringify(
      path.map(key => {
        if (typeof key !== "symbol") return key

        const symbolId = symbolIds.get(key) ?? symbolIds.size
        symbolIds.set(key, symbolId)
        return { symbolId }
      })
    )
  }

  function toPaths(entries: readonly [string, Entry][]): PropertyPath[] {
    return entries.map(([, { path }]) => path)
  }
}
