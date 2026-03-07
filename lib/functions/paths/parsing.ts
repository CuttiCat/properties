import type { PropertyPath } from "@/types/PropertyPath.js"

const numberPatternRaw = "-?\\d+"
const numberPatternName = "number"
const numberPattern = `(?<${numberPatternName}>${numberPatternRaw})`

const idPatternRaw = "[a-zA-Z_$][a-zA-Z0-9_$]*"
const idPatternName = "id"
const idPattern = `(?<${idPatternName}>${idPatternRaw})`

const stringPatternRaw = "\"(?:\\\\.|[^\"])*\"|'(?:\\\\.|[^'])*'"
const stringPatternName = "string"
const stringPattern = `(?<${stringPatternName}>${stringPatternRaw})`

const dotPatternRaw = "\\."
const dotPatternName = "dot"
const dotPattern = `(?<${dotPatternName}>${dotPatternRaw})`

const openBracketPatternRaw = "\\["
const openBracketPatternName = "openBracket"
const openBracketPattern = `(?<${openBracketPatternName}>${openBracketPatternRaw})`

const closeBracketPatternRaw = "\\]"
const closeBracketPatternName = "closeBracket"
const closeBracketPattern = `(?<${closeBracketPatternName}>${closeBracketPatternRaw})`

const whitespacePatternRaw = "\\s+"
const whitespacePatternName = "whitespace"
const whitespacePattern = `(?<${whitespacePatternName}>${whitespacePatternRaw})`

const pattern = [
  numberPattern,
  idPattern,
  stringPattern,
  dotPattern,
  openBracketPattern,
  closeBracketPattern,
  whitespacePattern,
].join("|")

const regex = new RegExp(pattern, "y")

type State =
  | "initial"
  | "expecting-id"
  | "expecting-string-or-number"
  | "expecting-close-bracket"
  | "expecting-dot-or-open-bracket"

type Expecting =
  | typeof numberPatternName
  | typeof idPatternName
  | typeof stringPatternName
  | typeof dotPatternName
  | typeof openBracketPatternName
  | typeof closeBracketPatternName
  | typeof whitespacePatternName

/**
 * Парсит строку пути к свойству в массив ключей.
 *
 * Поддерживает точечную нотацию для валидных идентификаторов JavaScript
 * и скобочную нотацию для числовых ключей или невалидных идентификаторов.
 *
 * @param path — строка пути к свойству
 *
 * @returns Массив ключей, представляющий путь
 *
 * @example
 * ```ts
 * parsePropertyPath("user.name") // ["user", "name"]
 * parsePropertyPath("items[0]") // ["items", 0]
 * parsePropertyPath("user[\"my-key\"]") // ["user", "my-key"]
 * parsePropertyPath("some.object[1]") // ["some", "object", 1]
 * ```
 */
export function parsePropertyPath(path: string): PropertyPath {
  const result: PropertyPath = []

  let state: State = "initial"
  let i = 0

  while (i < path.length) {
    regex.lastIndex = i

    const match = regex.exec(path)

    if (match == null || match.index !== i) throwInvalidPath()

    const groups = match.groups ?? {}
    const expecting = stateToExpecting(state)

    for (const [key, value] of Object.entries(groups)) {
      if (value == null) continue
      if (!expecting.includes(key as Expecting)) throwInvalidPath()

      const expectingKey = key as Expecting

      switch (expectingKey) {
        case "id":
          result.push(value)
          state = "expecting-dot-or-open-bracket"
          break

        case "dot":
          state = "expecting-id"
          break

        case "openBracket":
          state = "expecting-string-or-number"
          break

        case "number":
          result.push(Number(value))
          state = "expecting-close-bracket"
          break

        case "string":
          result.push(JSON.parse(value))
          state = "expecting-close-bracket"
          break

        case "closeBracket":
          state = "expecting-dot-or-open-bracket"
          break

        case "whitespace":
          break

        default:
          expectingKey satisfies never
          throw new Error(`Invalid path group: ${key}`)
      }
    }

    i += match[0].length
  }

  switch (state) {
    case "initial":
    case "expecting-dot-or-open-bracket":
      break

    default:
      throwInvalidPath()
  }

  return result

  function throwInvalidPath(): never {
    throw new Error(`Invalid path: ${path}`)
  }
}

function stateToExpecting(state: State): Expecting[] {
  switch (state) {
    case "initial":
      return ["id", "openBracket", "whitespace"]

    case "expecting-id":
      return ["id", "whitespace"]

    case "expecting-string-or-number":
      return ["string", "number", "whitespace"]

    case "expecting-close-bracket":
      return ["closeBracket", "whitespace"]

    case "expecting-dot-or-open-bracket":
      return ["dot", "openBracket", "whitespace"]

    default:
      return []
  }
}
