# @moontalk/properties

Библиотека для работы со свойствами объектов по путям в проекте MoonTalk.

## Содержание

- [Обзор](#обзор)
- [Установка](#установка)
- [Быстрый старт](#быстрый-старт)
- [API](#api)
- [Документация](#документация)
- [Требования](#требования)

## Обзор

Библиотека предоставляет функции для получения, установки, перечисления и сравнения свойств объектов по путям (массивам ключей). Поддерживает вложенные объекты и массивы. Использует типы из `@moontalk/types`.

## Установка

```bash
pnpm i @moontalk/properties
```

## Быстрый старт

```typescript
import {
  getProperty,
  setProperty,
  enumProperties,
  calculatePropertiesDiff,
  propertyPathToString,
  parsePropertyPath,
} from "@moontalk/properties"

const user = { name: "John", address: { city: "NYC" } }

// Получение
getProperty(user, ["name"]) // "John"
getProperty(user, ["address", "city"]) // "NYC"

// Установка
setProperty(user, ["age"], 30, { createMissing: true })
setProperty(user, ["address", "zip"], "10001", { createMissing: true })

// Перечисление путей
enumProperties(user) // [["name"], ["age"], ["address", "city"], ["address", "zip"]]
enumProperties(user, { withValues: true }) // [[["name"], "John"], [["age"], 30], ...]

// Разница между объектами
calculatePropertiesDiff({ a: 1 }, { a: 2, b: 3 })
// { added: [["b"]], removed: [], changed: [["a"]], unchanged: [] }

// Пути: строка ↔ массив
propertyPathToString(["user", "profile", "name"]) // "user.profile.name"
parsePropertyPath("items[0].id") // ["items", 0, "id"]
```

## API

### Функции

- `getProperty(object, path, throwOnMissing?)` — получает значение по пути; при отсутствии возвращает `undefined` или выбрасывает
- `setProperty(object, path, value, options?)` — устанавливает значение по пути; мутирует объект
- `enumProperties(object, options?)` — перечисляет пути ко всем конечным свойствам; опции: `basePath`, `withValues`
- `calculatePropertiesDiff(oldObject, newObject)` — вычисляет разницу (added, removed, changed, unchanged)
- `propertyPathToString(path)` — преобразует путь в строку (`user.profile.name`, `items[0]`)
- `parsePropertyPath(path)` — парсит строку пути в массив ключей

### Типы

- `PropertyPath` — путь к свойству (массив ключей: `(keyof any)[]`)
- `Property<T, Path>` — извлекает тип свойства по пути в объекте
- `SetPropertyOptions` — опции `setProperty` (`createMissing?`, `ignoreNonObjects?`)
- `EnumPropertiesOptions` — опции `enumProperties` (`basePath?`, `withValues?`)
- `EnumPropertiesResult` — результат `enumProperties` (пути или кортежи `[путь, значение]`)
- `PropertiesDiff` — результат `calculatePropertiesDiff` (`added`, `removed`, `changed`, `unchanged`)

## Документация

Подробная документация:

- [Структура проекта](documents/STRUCTURE.md)
- [Скрипты](documents/SCRIPTS.md)
- [Руководство по стилю](documents/STYLE_GUIDE.md) — при использовании в других проектах MoonTalk

Полная документация API доступна в JSDoc-комментариях. Используйте автодополнение IDE для просмотра.

## Требования

- Node.js >= 22.0.0
- pnpm >= 10.17.0
- TypeScript >= 5.9.0
