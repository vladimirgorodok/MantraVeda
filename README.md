# MantraVeda

[![Build APK](https://github.com/vladimirgorodok/MantraVeda/actions/workflows/build-apk.yml/badge.svg)](https://github.com/vladimirgorodok/MantraVeda/actions/workflows/build-apk.yml)

Мантры, священные тексты и личные практики для внутреннего равновесия.

## Что это

Автономное приложение без привязки к внешним платформам и аккаунтам.
Android-сборка (Capacitor) включает интерфейс внутрь APK.

## Установка (Android)

Готовый APK — на странице релиза:

**[Скачать MantraVeda APK](https://github.com/vladimirgorodok/MantraVeda/releases/latest/download/MantraVeda.apk)** · [все релизы](https://github.com/vladimirgorodok/MantraVeda/releases)

APK собирается автоматически в GitHub Actions при каждом изменении
(workflow `build-apk.yml`) и прикладывается к релизу по тегу `v*`.

## Возможности

- Каталог мантр с текстами (деванагари, транслитерация, перевод).
- Категории и поиск.
- Избранное и плейлисты — локально на устройстве.
- Работает офлайн: каталог сохранён в приложении.
- ИИ-поиск мантр и аудио из Internet Archive (нужен свой ключ ИИ).

## ИИ

Откройте «ИИ Поиск мантр» и укажите OpenAI-совместимый API, модель и ключ
(например, RouterAI: `https://routerai.ru/api/v1`). Ключ хранится только на
устройстве. Предложенные мантры можно сохранить в каталог.
Поиск аудио — напрямую в Internet Archive (CORS разрешён), аудио можно
подставить в мантру.

## Разработка

```bash
npm install
npm run dev        # http://localhost:3000
```

## Сборка сайта

```bash
npm run build      # статика в out/
```

## Сборка APK

```bash
npm run android
```

Готовый файл:

```
cap-android/android/app/build/outputs/apk/debug/app-debug.apk
```

## Значки и сплэш

Исходники в `assets/`: `icon.png` (с фоном), `foreground.png` (символ),
`splash.png`. Из них `android/make_graphics.py` рисует adaptive-значок (safe zone и themed-icon на Android 13+), круглый значок и сплэши для всех ориентаций с логотипом и названием.

## Технологии

Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/ui, Capacitor 7.

## Лицензия

MIT — см. [LICENSE](LICENSE).
