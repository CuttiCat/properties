import type { PropertyPath } from "@cutticat/types"

/** One key with the spaces after it: `name`, `.name`, `[0]`, `["my-key"]`, or `['my-key']`. */
const segmentPattern =
  /(?:(?:(?<dot>\.)\s*)?(?<identifier>[a-z_$][\w$]*)|\[\s*(?:(?<number>-?(?:0|[1-9]\d*)(?:\.\d+)?(?:e[+-]?\d+)?)|(?<string>"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'))\s*\])\s*/iy

/**
 * Parses a property path written as in JavaScript: the inverse of `formatPropertyPath`.
 *
 * Keys are ASCII identifiers after a dot, numbers in brackets, and quoted strings in brackets, in
 * either quotes and with the escapes of JSON. Spaces around them are ignored.
 *
 * @param path - Path to parse.
 * @returns Keys from the root to the property; empty for a blank string.
 * @throws {SyntaxError} When the string is not a property path; tells where it goes wrong.
 *
 * @example
 * ```typescript
 * parsePropertyPath("users[0].name") // ["users", 0, "name"]
 * parsePropertyPath('user["my-key"]') // ["user", "my-key"]
 * parsePropertyPath("user..name")
 * // SyntaxError: path must be like a.b[0]["c"], got "user..name", wrong from position 4
 * ```
 */
export function parsePropertyPath(path: string): PropertyPath {
  const keys: PropertyPath = []
  let position = path.length - path.trimStart().length

  while (position < path.length) {
    segmentPattern.lastIndex = position
    const match = segmentPattern.exec(path)
    const { dot, identifier, number, string } = match?.groups ?? {}

    if (match == null) throw createSyntaxError()
    // The first key goes without a dot, the others with it
    if (identifier != null && (dot != null) !== keys.length > 0) throw createSyntaxError()

    keys.push(identifier ?? (number != null ? Number(number) : unquote(string!)))
    position += match[0].length
  }

  return keys

  // Helpers

  function unquote(literal: string): string {
    try {
      return JSON.parse(literal.startsWith("'") ? toDoubleQuotes(literal) : literal)
    } catch (cause) {
      // The quotes match, but an escape is wrong
      throw createSyntaxError({ cause })
    }
  }

  /** Turns `'it\'s "ok"'` into `"it's \"ok\""`, which JSON reads. */
  function toDoubleQuotes(literal: string): string {
    const content = literal.slice(1, -1).replace(/\\.|"/g, part => {
      switch (part) {
        case '"':
          return '\\"'
        case "\\'":
          return "'"
        default:
          return part
      }
    })

    return `"${content}"`
  }

  function createSyntaxError(options?: Readonly<ErrorOptions>): SyntaxError {
    return new SyntaxError(
      `path must be like a.b[0]["c"], got ${JSON.stringify(path)}, wrong from position ${position}`,
      options
    )
  }
}
