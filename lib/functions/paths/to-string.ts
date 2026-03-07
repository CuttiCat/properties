import type { PropertyPath } from "@/types/PropertyPath.js"

/**
 * Преобразует массив пути к свойству в строковое представление.
 *
 * Форматирует путь с точечной нотацией для валидных идентификаторов JavaScript
 * и скобочной нотацией для числовых ключей, символов или невалидных идентификаторов.
 *
 * @param path — путь к свойству для преобразования в строку
 *
 * @returns Строковое представление пути (например, "user.profile.name" или "items[0].id")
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
