import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import type { PropertyPath } from "@/types/index.js"

/**
 * Options for enumerating object properties.
 *
 * @template WithValues — when `true`, paths are returned together with values
 */
export type EnumPropertiesOptions<WithValues = false> = FullyUndefinable<{
  /** Base path to start enumeration from (usually an empty array `[]`) */
  basePath: PropertyPath
  /** When `true`, returns `[path, value]` tuples instead of paths only */
  withValues: WithValues
}>

/**
 * Result of property enumeration depending on the `withValues` option.
 *
 * @template WithValues — determines the format of returned data
 */
export type EnumPropertiesResult<WithValues = false> = WithValues extends true
  ? [PropertyPath, unknown][]
  : WithValues extends false
    ? PropertyPath[]
    : [PropertyPath, unknown][] | PropertyPath[]

/**
 * Recursively enumerates all leaf properties of an object and returns an array of paths to them.
 *
 * Traverses the object recursively and returns paths only to leaf properties (primitives),
 * skipping intermediate objects. Paths are represented as arrays of keys from the base path.
 *
 * Supports:
 * - string and symbol keys (via Object.entries + Object.getOwnPropertySymbols);
 * - circular references — branches with cycles are skipped, no stack overflow occurs.
 *
 * @template WithValues — when `true`, returns `[path, value]` tuples
 *
 * @param object — object to enumerate properties from
 * @param options — enumeration options (basePath, withValues)
 *
 * @returns An array of paths or `[path, value]` tuples depending on `withValues`
 *
 * @example
 * ```ts
 * const user = {
 *   name: 'John',
 *   age: 30,
 *   address: { city: 'NYC', zip: '10001' }
 * }
 *
 * enumProperties(user)
 * // [['name'], ['age'], ['address', 'city'], ['address', 'zip']]
 *
 * enumProperties(user.address, { basePath: ['user'] })
 * // [['user', 'city'], ['user', 'zip']]
 *
 * enumProperties(user, { withValues: true })
 * // [
 * //   [['name'], 'John'],
 * //   [['age'], 30],
 * //   [['address', 'city'], 'NYC'],
 * //   [['address', 'zip'], '10001']
 * // ]
 * ```
 */
export function enumProperties<WithValues extends boolean = false>(
  object: object,
  options: DeepReadonly<EnumPropertiesOptions<WithValues>> = {}
): EnumPropertiesResult<WithValues> {
  return impl(object, options, new WeakSet()) as EnumPropertiesResult<WithValues>

  function impl(
    object: object,
    { basePath = [], withValues = false }: DeepReadonly<EnumPropertiesOptions<boolean>> = {},
    visited: WeakSet<object>
  ): EnumPropertiesResult<boolean> {
    if (visited.has(object)) return []

    visited.add(object)

    const stringEntries = Object.entries(object) as [PropertyKey, unknown][]
    const symbolEntries = Object.getOwnPropertySymbols(object).map(
      sym => [sym, object[sym as keyof object]] as [PropertyKey, unknown]
    )
    const allEntries = [...stringEntries, ...symbolEntries]

    return allEntries.flatMap(([key, value]) => {
      const currentPath = [...basePath, key]

      if (typeof value !== "object" || value == null)
        return withValues ? [[currentPath, value]] : [currentPath]

      return impl(
        value,
        {
          basePath: currentPath,
          withValues,
        },
        visited
      )
    }) as EnumPropertiesResult<boolean>
  }
}
