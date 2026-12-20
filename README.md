# @cutticat/properties

Nested object properties by path: get, set, list, and compare.

## Contents

- [Overview](#overview)
- [Installation](#installation)
- [Quick start](#quick-start)
- [API](#api)
- [Migrating from 1.x](#migrating-from-1x)
- [Documentation](#documentation)
- [Requirements](#requirements)

## Overview

Reads, sets, lists, and compares nested properties of an object by path. A path is an array of keys,
`["users", 0, "name"]`, so a key with a dot needs no escaping. For people and configs there is a
string form, `users[0].name`, and functions to convert both ways.

Types come from `@cutticat/types`: a path known at compile time gives the type of its value.

## Installation

```bash
pnpm i @cutticat/properties
```

## Quick start

```typescript
import {
  diffProperties,
  formatPropertyPath,
  getProperty,
  getPropertyEntries,
  getPropertyPaths,
  parsePropertyPath,
  setProperty,
} from "@cutticat/properties"

const user = { name: "John", tags: ["admin"], address: { city: "NYC" } }

// Get
getProperty(user, ["address", "city"]) // "NYC"
getProperty(user, ["address", "zip"]) // undefined

// Set
const settings: Record<string, unknown> = {}
setProperty(settings, ["theme", "colors", 0], "red", { createMissing: true })
// { theme: { colors: ["red"] } }

// List
getPropertyPaths(user) // [["name"], ["tags", 0], ["address", "city"]]
getPropertyEntries(user) // [[["name"], "John"], [["tags", 0], "admin"], [["address", "city"], "NYC"]]

// Compare
diffProperties({ a: 1 }, { a: 2, b: 3 })
// { added: [["b"]], removed: [], changed: [["a"]], unchanged: [] }

// Path as a string
formatPropertyPath(["users", 0, "my-key"]) // 'users[0]["my-key"]'
parsePropertyPath("users[0].name") // ["users", 0, "name"]
```

## API

### Get and set

- `getProperty(object, path, options?)` — the value, or `undefined` when the property is missing
  - `throwOnMissing` — throw instead
- `setProperty(object, path, value, options?)` — sets the value in place and returns the object.
  Throws when the path leads through something that is not an object, unless told otherwise:
  - `createMissing` — create missing objects: an array for a number key, a plain object for others
  - `ignoreNonObjects` — replace primitives and functions with objects

`setProperty` is safe with a path from user input: it cannot reach `Object.prototype`. When it
throws, the object stays as it was.

### List and compare

- `getPropertyEntries(object)` — `[path, value]` pairs: `Object.entries` in depth
- `getPropertyPaths(object)` — the paths alone: `Object.keys` in depth
- `diffProperties(oldObject, newObject)` — paths by category: `added`, `removed`, `changed`,
  `unchanged`

They go into plain objects and arrays; dates, maps, and class instances are values. **Empty objects
and arrays are not listed**, so `{ tags: [] }` and `{}` do not differ. A value replaced by an object
is `removed`, and what is inside the object is `added`.

### Path as a string

- `formatPropertyPath(path)` — `users[0]["my-key"]`
- `parsePropertyPath(path)` — the inverse; throws a `SyntaxError` with the position. Does not read
  symbols

### Types

- `PropertyPath`, `Property<T, Path>` — a path and the type of the value at it
- `GetPropertyOptions`, `SetPropertyOptions`, `PropertiesDiff`

## Migrating from 1.x

| 1.x | 2.0 |
| --- | --- |
| `enumProperties(object)` | `getPropertyPaths(object)` |
| `enumProperties(object, { withValues: true })` | `getPropertyEntries(object)` |
| `enumProperties(object, { basePath })` | `getPropertyPaths(object).map(path => [...basePath, ...path])` |
| `calculatePropertiesDiff` | `diffProperties` |
| `propertyPathToString` | `formatPropertyPath` |
| `getProperty(object, path, true)` | `getProperty(object, path, { throwOnMissing: true })` |

- Array indexes in listed paths are numbers: `["tags", 0]`, not `["tags", "0"]`
- Dates, maps, and class instances are listed as values, a shared object in every place
- The diff compares values by `deepEqual` from `@cutticat/objects`
- `setProperty` rejects `__proto__` and a `null` root
- Error classes and messages changed: `TypeError`, `RangeError`, `SyntaxError`

## Documentation

See also:

- [Project structure](documents/STRUCTURE.md)
- [Scripts](documents/SCRIPTS.md)
- [Style guide](documents/STYLE_GUIDE.md)
- [Contributing](documents/CONTRIBUTING.md)

Full API documentation is available in JSDoc comments. Use your IDE autocomplete to browse it.

## Requirements

- Node.js >= 24.14.0
- pnpm >= 12.21.0
- TypeScript >= 5.9.0
