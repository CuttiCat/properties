import type { PropertyPath } from "@/types/index.js"
import { enumProperties } from "./enum.js"
import { getProperty } from "./get.js"

/**
 * Результат сравнения свойств двух объектов.
 *
 * Содержит массивы путей к свойствам, сгруппированные по типу изменения.
 */
export type PropertiesDiff = {
  /** Пути к свойствам, добавленным в новом объекте */
  added: PropertyPath[]
  /** Пути к свойствам, удалённым из старого объекта */
  removed: PropertyPath[]
  /** Пути к свойствам с изменёнными значениями */
  changed: PropertyPath[]
  /** Пути к свойствам с неизменёнными значениями */
  unchanged: PropertyPath[]
}

/**
 * Вычисляет разницу между двумя объектами по сравнению их свойств по путям.
 *
 * Рекурсивно перечисляет все свойства обоих объектов и сравнивает их значения.
 * Результат содержит пути к свойствам в категориях:
 * - `added` — свойства только в новом объекте
 * - `removed` — свойства только в старом объекте
 * - `changed` — свойства в обоих объектах с разными значениями
 * - `unchanged` — свойства в обоих объектах с одинаковыми значениями
 *
 * Сравнение значений — строгое (`===`). Для объектов и массивов сравниваются ссылки, не содержимое.
 *
 * @param oldObject — старый объект для сравнения
 * @param newObject — новый объект для сравнения
 *
 * @returns Объект с разницей между свойствами
 *
 * @example
 * ```ts
 * const oldUser = { name: 'John', age: 30, address: { city: 'NYC' } }
 * const newUser = {
 *   name: 'John',
 *   age: 31,
 *   address: { city: 'NYC', zip: '10001' },
 *   email: 'john@example.com'
 * }
 *
 * calculatePropertiesDiff(oldUser, newUser)
 * // {
 * //   added: [['email'], ['address', 'zip']],
 * //   removed: [],
 * //   changed: [['age']],
 * //   unchanged: [['name'], ['address', 'city']]
 * // }
 * ```
 */
export function calculatePropertiesDiff(oldObject: object, newObject: object): PropertiesDiff {
  const oldPaths = enumProperties(oldObject)
  const newPaths = enumProperties(newObject)

  const oldPathsSet = new Set(oldPaths.map(path => JSON.stringify(path)))
  const newPathsSet = new Set(newPaths.map(path => JSON.stringify(path)))

  const added: PropertyPath[] = []
  const removed: PropertyPath[] = []
  const changed: PropertyPath[] = []
  const unchanged: PropertyPath[] = []

  // Find added properties
  for (const newPath of newPaths) {
    const pathStr = JSON.stringify(newPath)
    if (!oldPathsSet.has(pathStr)) added.push(newPath)
  }

  // Find removed properties
  for (const oldPath of oldPaths) {
    const pathStr = JSON.stringify(oldPath)
    if (!newPathsSet.has(pathStr)) removed.push(oldPath)
  }

  // Find common properties and compare their values
  for (const path of oldPaths) {
    const pathStr = JSON.stringify(path)

    if (newPathsSet.has(pathStr)) {
      const oldValue = getProperty(oldObject, path)
      const newValue = getProperty(newObject, path)

      // Use strict comparison
      if (oldValue === newValue) unchanged.push(path)
      else changed.push(path)
    }
  }

  return {
    added,
    removed,
    changed,
    unchanged,
  }
}
