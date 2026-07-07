import type { PropertyPath } from "./PropertyPath.js"

/**
 * Extracts the property type at the given path in an object.
 *
 * Recursive conditional type that traverses the object structure along the path
 * and returns the type of the leaf property.
 *
 * @template T — type of the object to extract the property from
 * @template Path — property path (array of keys)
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
