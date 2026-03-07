/**
 * Путь к свойству в объекте.
 *
 * Представляет последовательность ключей для навигации по вложенным свойствам.
 * Каждый элемент массива — строковый, числовой или символьный ключ.
 *
 * @example
 * ```ts
 * const path: PropertyPath = ['user', 'profile', 'name']
 * const numericPath: PropertyPath = ['items', 0, 'id']
 * ```
 */
// biome-ignore lint/suspicious/noExplicitAny: Ok here
export type PropertyPath = (keyof any)[]
