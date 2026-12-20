import type { PropertyPath } from "@cutticat/types"

/**
 * Formats a property path as JavaScript would write it: `users[0].name`.
 *
 * `parsePropertyPath` reads the result back, except for symbols: they are only for people to read.
 *
 * @param path - Keys from the root to the property.
 * @returns The path as a string; empty for an empty path.
 *
 * @example
 * ```typescript
 * formatPropertyPath(["users", 0, "name"]) // "users[0].name"
 * formatPropertyPath(["user", "my-key"]) // 'user["my-key"]'
 * formatPropertyPath([Symbol("id")]) // "[Symbol(id)]"
 * ```
 */
export function formatPropertyPath(path: Readonly<PropertyPath>): string {
  return path
    .map((key, index) => {
      switch (typeof key) {
        case "symbol": {
          const globalKey = Symbol.keyFor(key)
          return globalKey != null
            ? `[Symbol.for(${JSON.stringify(globalKey)})]`
            : `[${String(key)}]`
        }

        case "number":
          // NaN and Infinity would read as identifiers; as keys they are the same strings
          return Number.isFinite(key) ? `[${key}]` : `["${key}"]`

        default:
          if (!/^[a-z_$][\w$]*$/i.test(key)) return `[${JSON.stringify(key)}]`
          return index > 0 ? `.${key}` : key
      }
    })
    .join("")
}
