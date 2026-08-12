# caily_admin

Актуальный код рабочей области тренера (админки) Caily Expert + бэкенд-часть в Strapi.
Снимок из основного репозитория для интеграции.

## Структура

- **`frontend/expert/`** — веб-приложение админки тренера (Vite + React SPA, `getcaily.com/experts`).
  Регистрация/вход, кабинет: список подопечных, отчёт по клиенту, партнёрка, профиль.
- **`backend/cms/`** (`app/`) — Strapi (CMS): данные клиентов + расширение `src/expert-area`
  (регистрация тренера, проверка Kratos-сессии, авторизованный доступ к данным клиентов).
- **`EXPERT-AUTH-HANDOFF.md`** — полное описание авторизации: как связать админку с приложением
  (гейтвей ↔ Strapi ↔ SPA), что задеплоить, env, прокси, проверка. **Читать первым.**

## Быстрый старт

Фронт:
```
cd frontend/expert
yarn install         # или npm i
cp .env.example .env.local   # (создать; см. переменные ниже)
yarn dev             # http://localhost:5173/experts/
```
Переменные фронта (`frontend/expert/.env.local`, в репозиторий НЕ коммитить):
- `VITE_AUTH_GATEWAY_URL` — GraphQL auth-гейтвея (иначе dev-прокси `/api/auth-gateway`);
- `VITE_CMS_GRAPHQL_URL` — GraphQL Strapi (иначе dev-прокси `/api/cms`);
- `VITE_DEMO_MODE=stage` + `STAGE_CMS_TOKEN=...` — demo-режим на реальных stage-данных.

Бэкенд (Strapi):
```
cd backend/cms/app
yarn install
cp .env.example .env   # заполнить, в т.ч. KRATOS_PUBLIC_URL и CORS_ORIGINS
yarn develop
```

## Интеграция

Всё, что нужно, чтобы связать админку с приложением, — в **`EXPERT-AUTH-HANDOFF.md`**:
двухшаговая авторизация (гейтвей → `expertRegisterSelf` в Strapi → запись `expert` = признак «тренер»),
дельта деплоя Strapi, env, nginx-прокси, проверка end-to-end.

> Секреты (`.env`, `.env.local`, токены) в репозиторий не коммитятся — см. `.gitignore`.
