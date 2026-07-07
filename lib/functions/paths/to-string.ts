import type { PropertyPath } from "@/types/PropertyPath.js"

/**
 * Converts a property path array to a string representation.
 *
 * Formats the path with dot notation for valid JavaScript identifiers
 * and bracket notation for numeric keys, symbols, or invalid identifiers.
 *
 * @param path — property path to convert to a string
 *
 * @returns String representation of the path (e.g. "user.profile.name" or "items[0].id")
 *
 * @example
 * ```ts
 * propertyPathToString(['user', 'name']) // "user.name"
 * propertyPathToString(['items', 0]) // "items[0]"
 * propertyPathToString(['user', 'my-key']) // "user[\"my-key\"]"
 * propertyPathToString(['user', 'profile', 'age']) // "user.profile.age"
 * ```
 */
export function propertyPathToString(path: Readonly<PropertyPath>): string {
  return path
    .map((key, i) => {
      switch (typeof key) {
        case "string": {
          const isValidIdentifier = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key)

          if (isValidIdentifier) return i === 0 ? key : `.${key}`

          return `[${JSON.stringify(key)}]`
        }

        case "symbol": {
          const globalKey = Symbol.keyFor(key)
          return globalKey != null ? `[Symbol.for("${globalKey}")]` : `[${String(key)}]`
        }

        default:
          return `[${String(key)}]`
      }
    })
    .join("")
}
