/** biome-ignore-all lint/suspicious/noExplicitAny: Need any for dynamic property access */

import type { FullyUndefinable } from "@cutticat/types"
import type { Property, PropertyPath } from "@/types/index.js"
import { propertyPathToString } from "./paths/to-string.js"

/**
 * Опции для функции `setProperty`.
 *
 * @property createMissing — если `true`, создаёт промежуточные объекты/массивы при отсутствии.
 *                           Если `false` (по умолчанию), выбрасывает ошибку при отсутствии промежуточных свойств.
 * @property ignoreNonObjects — если `true`, позволяет перезаписывать примитивы объектами/массивами.
 *                              Если `false` (по умолчанию), выбрасывает ошибку при установке свойств на не-объекты.
 */
export type SetPropertyOptions = FullyUndefinable<{
  /**
   * Если `true`, создаёт промежуточные объекты/массивы при отсутствии.
   * Если `false` (по умолчанию), выбрасывает ошибку при отсутствии промежуточных свойств.
   *
   * @default false
   */
  createMissing: boolean
  /**
   * Если `true`, позволяет перезаписывать примитивы объектами/массивами.
   * Если `false` (по умолчанию), выбрасывает ошибку при установке свойств на не-объекты.
   *
   * @default false
   */
  ignoreNonObjects: boolean
}>

/**
 * Устанавливает значение свойства в объекте по пути.
 *
 * Обходит структуру объекта по пути и устанавливает значение в конце пути.
 * Создаёт промежуточные объекты/массивы при отсутствии (в зависимости от опций).
 * Мутирует исходный объект.
 *
 * @template ObjectType — тип объекта для установки свойства
 * @template PathType — путь к свойству (массив ключей)
 * @template ValueType — тип устанавливаемого значения
 *
 * @param object — объект для установки свойства (будет изменён)
 * @param path — путь к свойству (массив ключей)
 * @param value — значение для установки по пути
 * @param options — опции конфигурации
 *
 * @returns Объект с установленным свойством (тот же ссылочный объект)
 *
 * @throws {Error} Если `createMissing` равен `false` и промежуточное свойство отсутствует
 * @throws {Error} Если `ignoreNonObjects` равен `false` и устанавливается свойство на не-объект
 *
 * @example
 * ```ts
 * const user = { name: 'John' }
 *
 * setProperty(user, ['age'], 30, { createMissing: true })
 * // user = { name: 'John', age: 30 }
 *
 * setProperty(user, ['address', 'city'], 'NYC', { createMissing: true })
 * // user = { name: 'John', age: 30, address: { city: 'NYC' } }
 *
 * setProperty(user, ['tags', 0], 'vip', { createMissing: true })
 * // user = { ..., tags: ['vip'] }
 * ```
 */
export function setProperty<
  ObjectType extends object,
  PathType extends PropertyPath,
  ValueType extends Property<ObjectType, PathType>,
>(
  object: ObjectType,
  path: Readonly<PathType>,
  value: ValueType,
  { createMissing = false, ignoreNonObjects = false }: Readonly<SetPropertyOptions> = {}
): ObjectType {
  if (path.length === 0) throwEmptyPathError()

  let initial: any = object

  if (initial == null) {
    if (!createMissing) throwMissingError(0)
    initial = createContainer(path[0]!)
  }

  let previous: any
  let previousKey: PropertyKey | undefined
  let current: any = initial

  for (let i = 0; i < path.length; i++) {
    const currentKey = path[i]!

    if (current == null) {
      if (!createMissing) throwMissingError(i + 1)
      current = createContainer(currentKey)
      if (previous != null && previousKey != null) previous[previousKey] = current
    }

    if (typeof current !== "object") {
      if (!ignoreNonObjects) throwNonObjectError(i + 1)
      current = createContainer(currentKey)
      if (previous != null && previousKey != null) previous[previousKey] = current
    }

    if (i >= path.length - 1) {
      current[currentKey] = value
      break
    }

    const nextKey = path[i + 1]!

    if (!(currentKey in current)) {
      if (!createMissing) throwMissingError(i + 1)
      current[currentKey] = createContainer(nextKey)
    }

    previous = current
    previousKey = currentKey
    current = current[currentKey]
  }

  return initial

  // Helpers

  function throwEmptyPathError(): never {
    throw new Error("Path cannot be empty")
  }

  function throwMissingError(pathLength: number): never {
    throw new Error(`Property "${propertyPathToString(path.slice(0, pathLength))}" is missing`)
  }

  function throwNonObjectError(pathLength: number): never {
    throw new Error(
      `Property "${propertyPathToString(path.slice(0, pathLength))}" is not an object`
    )
  }

  function createContainer(key: PropertyKey): Record<PropertyKey, unknown> | unknown[] {
    return typeof key === "number" ? [] : {}
  }
}
