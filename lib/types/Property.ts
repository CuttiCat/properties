import type { PropertyPath } from "./PropertyPath.js"

/**
 * Извлекает тип свойства по заданному пути в объекте.
 *
 * Рекурсивный условный тип, обходящий структуру объекта по пути
 * и возвращающий тип конечного свойства.
 *
 * @template T — тип объекта для извлечения свойства
 * @template Path — путь к свойству (массив ключей)
 *
 * @example
 * ```ts
 * type User = { name: string; age: number; address: { city: string } }
 * type Name = Property<User, ['name']> // string
 * type City = Property<User, ['address', 'city']> // string
 * ```
 */
export type Property<T, Path extends PropertyPath> = Path extends [infer Key, ...infer Rest]
  ? Key extends keyof T
    ? Rest extends []
      ? T[Key]
      : Property<T[Key], Rest extends PropertyPath ? Rest : never>
    : never
  : never
