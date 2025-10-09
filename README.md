ТЕСТОВОЕ ЗАДАНИЕ NOTIX GAMES

# Notix — Search Demo (Next.js + TypeScript, FSD)

## Запуск

1. Установить зависимости:

```bash
npm i
```

2. Dev‑сервер:

```bash
npm run dev
```

Приложение доступно на `http://localhost:3000` (редирект на `/search`).

3. Production‑сборка и старт:

```bash
npm run build
npm start
```

4. Линт и форматирование:

```bash
npm run lint
npm run format
```

5. Тесты и покрытие:

```bash
npm test
```

## Структура (FSD + App Router)

- `src/app/` — App Router, страницы, layout, middleware, API‑роуты
- `src/features/search` — функционал поиска
    - `ui/` — `SearchInput`, `SearchResults`
    - `model/` — `useCancelableSearch`
- `src/shared/api/http-client.ts` — HTTP‑клиент с типами, разделением ошибок и отменой

Алиасы: `@app`, `@pages`, `@widgets`, `@features`, `@entities`, `@shared` → `tsconfig.json` → `paths`.

## Поиск: дебаунс, отмена и защита от гонок

- В `app/search/page.tsx` поле ввода управляет `query`.
- Через 300 мс тишины `query` переносится в `debounced` и только тогда:
    - Обновляется URL (`?q=`) без создания новой записи истории (`replace`).
    - Вызывается `refetch({ ignoreCache: false })` из `useCancelableSearch`.
- Нажатие Enter делает `push` в историю и `refetch({ ignoreCache: true })`.

### useCancelableSearch

- Создаёт `AbortController` на каждый запрос и отменяет предыдущий (устраняет гонки).
- Кэширует результаты в `Map<string, string[]>` по строке запроса:
    - При повторном вводе того же запроса отдаёт данные мгновенно без запроса.
- Ошибки разделяются типами: `AbortRequestError` (не показывается в UI), `NetworkError`, `HttpError(status)`.
- Возвращает `{ data, isLoading, error, refetch }`.

## HTTP‑клиент (`shared/api/http-client.ts`)

- Унифицированные методы: `get/post/put/patch/delete<T>()` с дженериками.
- Поддержка `AbortSignal`, сериализация JSON, `query`‑параметры.
- Ошибки: `NetworkError`, `AbortRequestError`, `HttpError { status, body }`.

## Тесты

- `SearchInput` — дебаунс, Enter, очистка.
- `useCancelableSearch` — отмена, кэш, обработка HTTP‑ошибок.
- `/search` — дебаунс + URL‑синхронизация.

Покрытие выводится в отчёте `npm test`.
