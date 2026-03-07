# Структура @moontalk/properties

> Организация файлов и директорий библиотеки работы со свойствами объектов MoonTalk

## Содержание

- [Обзор](#обзор)
- [Корневая директория](#корневая-директория)
- [Конфигурация](#конфигурация)

## Обзор

`@moontalk/properties` — standalone-библиотека для работы со свойствами объектов по путям (get, set, enum, diff, парсинг путей). Собирается в ESM-модуль через tsdown. Исходники в `lib/`, тесты в `tests/`, артефакты — в `dist/`.

## Корневая директория

```txt
properties/
├── lib/                     # Исходный код библиотеки
├── tests/                   # Тесты
├── documents/               # Документация (SCRIPTS.md, STYLE_GUIDE.md, STRUCTURE.md)
├── dist/                    # Артефакты сборки (генерируется)
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.json            # Конфигурация TypeScript
├── tsconfig.build.json      # Конфигурация для сборки
├── tsdown.config.ts         # Конфигурация tsdown
├── biome.json               # Линтер и форматтер Biome
├── gitflic-ci.yaml
├── .editorconfig
├── .gitignore
├── .cursorignore
├── .gitattributes
├── .npmrc
├── LICENSE.txt
└── README.md
```

## Конфигурация

- **tsconfig.json** — конфигурация TypeScript (включает `lib/` и `tests/`)
- **tsconfig.build.json** — расширяет tsconfig, только `lib/` для сборки
- **tsdown.config.ts** — сборка из `lib/index.ts` в `dist/`, ESM + d.ts
- **biome.json** — форматирование и линтинг
