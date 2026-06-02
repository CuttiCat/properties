import type { DeepReadonly, FullyUndefinable } from "@cutticat/types"
import type { PropertyPath } from "@/types/index.js"

/**
 * Опции для перечисления свойств объекта.
 *
 * @template WithValues — если `true`, возвращаются пути вместе со значениями
 */
export type EnumPropertiesOptions<WithValues = false> = FullyUndefinable<{
  /** Базовый путь для начала перечисления (обычно пустой массив `[]`) */
  basePath: PropertyPath
  /** Если `true`, возвращает кортежи `[путь, значение]` вместо только путей */
  withValues: WithValues
}>

/**
 * Результат перечисления свойств в зависимости от опции `withValues`.
 *
 * @template WithValues — определяет формат возвращаемых данных
 */
export type EnumPropertiesResult<WithValues = false> = WithValues extends true
  ? [PropertyPath, unknown][]
  : WithValues extends false
    ? PropertyPath[]
    : [PropertyPath, unknown][] | PropertyPath[]

/**
 * Рекурсивно перечисляет все конечные свойства объекта и возвращает массив путей к ним.
 *
 * Обходит объект рекурсивно и возвращает пути только к конечным свойствам (примитивам),
 * пропуская промежуточные объекты. Пути представлены массивами ключей от базового пути.
 *
 * Поддерживает:
 * - строковые и symbol keys (через Object.entries + Object.getOwnPropertySymbols);
 * - циклические ссылки — ветки с циклами пропускаются, stack overflow не возникает.
 *
 * @template WithValues — если `true`, возвращаются кортежи `[путь, значение]`
 *
 * @param object — объект для перечисления свойств
 * @param options — опции перечисления (basePath, withValues)
 *
 * @returns Массив путей или кортежей `[путь, значение]` в зависимости от `withValues`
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
