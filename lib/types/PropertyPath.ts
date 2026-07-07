/**
 * Property path in an object.
 *
 * Represents a sequence of keys for navigating nested properties.
 * Each array element is a string, numeric, or symbol key.
 *
 * @example
 * ```ts
 * const path: PropertyPath = ['user', 'profile', 'name']
 * const numericPath: PropertyPath = ['items', 0, 'id']
 * ```
 */
// biome-ignore lint/suspicious/noExplicitAny: Ok here
export type PropertyPath = (keyof any)[]
