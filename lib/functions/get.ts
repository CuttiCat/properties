import type { Property, PropertyPath } from "@/types/index.js"
import { propertyPathToString } from "./paths/to-string.js"

/**
 * Получает значение свойства объекта по пути.
 *
 * Обходит структуру объекта по заданному пути и возвращает значение в конце пути.
 * Если путь не существует или промежуточное свойство null/undefined или не объект,
 * возвращает `undefined` (если `throwOnMissing` не `true`).
 *
 * @template ObjectType — тип объекта для извлечения свойства
 * @template PathType — путь к свойству (массив ключей)
 * @template ThrowsOnMissing — выбрасывать ли ошибку при отсутствии свойства
 *
 * @param object — объект для извлечения свойства
 * @param path — путь к свойству (массив ключей)
 * @param throwOnMissing — если `true`, выбрасывает ошибку при отсутствии или невалидности свойства.
 *                         Если `false` (по умолчанию), возвращает `undefined`.
 *
 * @returns Значение свойства по пути или `undefined` при отсутствии (если `throwOnMissing` не `true`)
 *
 * @throws {Error} Если `throwOnMissing` равен `true` и путь отсутствует или невалиден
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
