# Caily Expert — авторизация тренера: хендофф

Цель: партнёр (тренер) регистрируется/входит в веб-аппе **getcaily.com/experts** тем же способом, что и пользователи мобильного приложения (через auth-гейтвей), и помечается признаком «тренер». Данные кабинета читаются из Strapi с разграничением «каждый тренер видит только своих клиентов».

Репозиторий-источник: **atls/caily** (код ниже уже написан в нём). Этот репозиторий (`caily_admin`) — снимок актуальной админки + бэкенд-части для интеграции.

---

## 1. Архитектура (2 бэкенд-сервиса + SPA)

| Компонент | Где | Что делает |
|---|---|---|
| **Auth-гейтвей** | `https://stage.gateway.balkaninvest.team/graphql` (хост `89.169.184.79`) | Ory Kratos + gRPC. `registerUserByUsername(username,password) → {sessionToken, accountId}`, `loginUserByUsername → {sessionToken}`. **Общий с мобилкой.** Принимает ТОЛЬКО username/password — роль туда не передать. |
| **Strapi (CMS)** | `https://stage.cms.balkaninvest.team/graphql` (тот же хост `89.169.184.79`) | Хранит данные клиентов (profiles, meals, weight, water, activity). В этом репо — `backend/cms/app`. |
| **Expert SPA** | статикой на getcaily-VM `158.160.108.134`, отдаётся под `getcaily.com/experts` | Vite, `base:'/experts/'`. В этом репо — `frontend/expert`. |

---

## 2. Как работает поток (код уже написан)

1. SPA регистрирует/логинит через **гейтвей** → `sessionToken` (кладётся в `localStorage`).
2. SPA шлёт в **Strapi** мутацию `expertRegisterSelf(displayName)` с заголовком **`X-Session-Token`**.
3. Strapi валидирует сессию: `GET {KRATOS_PUBLIC_URL}/sessions/whoami` с `X-Session-Token` → берёт `identity.id`.
4. По `identity.id` создаёт (идемпотентно) запись `expert` (коллекция `api::expert.expert`) с `kratosIdentityId`, `inviteCode`, `referralCode`. **Наличие этой записи = признак «тренер».**
5. `requireExpert` гейтит кабинет: обычный юзер мобилки с тем же гейтвей-аккаунтом получит `EXPERT_NOT_REGISTERED`.
6. Данные клиентов кабинет читает через expert-area резолверы с проверкой владения (`requireOwnedProfile`).

**Ключевые файлы:**
- Фронт: `frontend/expert/src/app/auth-context.tsx` (`register()`/`login()`), `.../shared/api/auth-gateway.ts`, `.../shared/api/expert-api.ts` (`registerExpertSelf`), `.../shared/api/session.ts`, `.../shared/api/endpoints.ts`.
- Бэк: `backend/cms/app/src/expert-area/controller/resolver.ts`, `.../service/authz.ts`, `.../service/create-expert.ts`, `.../controller/schema.ts`, `.../config/constants.ts`.

---

## 3. Дельта деплоя: что есть в коде, но НЕ развёрнуто на живом Strapi

Проверено интроспекцией: на `stage.cms.balkaninvest.team` мутаций `expertRegisterSelf`/`expertMe` **нет** — крутится старая сборка. Нужно смёрджить + передеплоить `backend/cms/app`. Состав:

**Новые таблицы (аддитивно, ничего не ломают):**
- `api::expert.expert` → таблица `experts`: `displayName`, `kratosIdentityId` (unique, private), `inviteCode` (unique), `referralCode` (unique), `partnerBalanceMinor` (int, заглушка), `profiles` (oneToMany→profile). Путь: `src/api/expert/`.
- `api::payout-request.payout-request` → таблица `payout_requests`: `expert` (relation), `amountMinor`, `details`, `status` (enum), `adminNotes`. Путь: `src/api/payout-request/`.

**Правки существующих таблиц:**
- `profile` (`src/api/profile/content-types/profile/schema.json`) — 2 **nullable** поля: `expert` (manyToOne) и `waterGoalMl` (int, дневная норма воды; отчёт сравнивает факт с целью, дефолт 2000 в коде если пусто). Аддитивно.
- `activity-record` — `duration` меняется `time → integer` (минуты) + миграция `database/migrations/2026.07.06T00.00.00.activity-duration-to-minutes.js`. **⚠️ ЕДИНСТВЕННОЕ, что трогает данные мобилки.**

**Код (без базы):**
- `src/expert-area/` — GraphQL-расширение: `expertMe`, `expertRegisterSelf`, `expertRegenerateInviteCode`, `joinExpertByCode`, `expertClientRawData`, `expertClientsRawData`, `createPayoutRequest`, `myPayoutRequests`, `updateClientPlan` + авторизация через Kratos whoami (`authz.ts`).
- `src/index.ts` — регистрирует расширение: `extensionService.use(expertAreaGraphQLExtension)`.

**⚠️ Рекомендация — разбить на 2 захода:**
- **Заход 1 (безопасный):** только экспертная фича (новые таблицы + nullable-поля на profile + expert-area). Ноль влияния на мобилку. `duration`-миграцию временно ИСКЛЮЧИТЬ (убрать миграцию + оставить `activity-record.duration` типа `time`).
- **Заход 2 (отдельно):** `duration time→integer` + скоординированное обновление мобильного клиента (иначе сломает мобилку, ожидающую `time`).

---

## 4. Env на Strapi-деплое

```
KRATOS_PUBLIC_URL=<внутренний публичный URL Kratos, тот же, что у гейтвея>   # для /sessions/whoami; дефолт в коде http://localhost:4433
CORS_ORIGINS=...,https://getcaily.com                                        # только если SPA ходит в Strapi кросс-доменно (см. §5; при nginx-прокси НЕ нужно)
```
Детали в `backend/cms/app/src/expert-area/config/constants.ts`: заголовок `X-Session-Token`, кэш whoami 30с, таймаут 5с. Strapi и Kratos на одном хосте `89.169.184.79` — whoami достижим внутри.

---

## 5. Фронт/инфра (SPA на getcaily-VM)

Эндпоинты SPA (`frontend/expert/src/shared/api/endpoints.ts`):
```
cmsGraphQLEndpoint  = VITE_CMS_GRAPHQL_URL  ?? '/api/cms'
authGatewayEndpoint = VITE_AUTH_GATEWAY_URL ?? '/api/auth-gateway'
```
CORS проверен: Strapi отдаёт `Access-Control-Allow-Origin: http://localhost:3000` (не getcaily), гейтвей браузеру CORS не шлёт вовсе. Значит прямые кросс-доменные запросы из браузера заблокируются.

**Вариант A (рекомендую) — nginx same-origin прокси на getcaily-VM.** Добавить в nginx (server-блок getcaily.com):
```
location = /api/cms          { proxy_pass https://stage.cms.balkaninvest.team/graphql; proxy_ssl_server_name on; proxy_set_header Host stage.cms.balkaninvest.team; }
location = /api/auth-gateway { proxy_pass https://stage.gateway.balkaninvest.team/graphql; proxy_ssl_server_name on; proxy_set_header Host stage.gateway.balkaninvest.team; }
```
SPA ходит на свой origin `/api/*`, CORS не нужен, build-time env не нужен. Затем собрать SPA **без** `VITE_DEMO_MODE` и выложить.

**Вариант B** — задать `VITE_CMS_GRAPHQL_URL`/`VITE_AUTH_GATEWAY_URL` при сборке; требует, чтобы оба бэка отдавали CORS для `getcaily.com` (сейчас не отдают).

Сборка+деплой SPA:
```
cd frontend/expert
yarn build            # demo OFF: без VITE_DEMO_MODE
# dist → /var/www/caily/dist/experts/ на 158.160.108.134 (tar over ssh, nginx reload)
```

---

## 6. Проверка end-to-end

1. Strapi с expert-area задеплоен, `KRATOS_PUBLIC_URL` выставлен, миграции прогнаны (заход 1 — без duration).
2. Прокси `/api/cms` + `/api/auth-gateway` на VM (или CORS).
3. SPA пересобран demo-off и выложен.
4. `getcaily.com/experts/auth` → «Зарегистрироваться» с новым email+паролем.
5. Ожидаемо: гейтвей вернул сессию → `expertRegisterSelf` создал запись → редирект в кабинет «Подопечные».
6. В **Strapi admin → коллекция «expert»** появилась строка с `inviteCode`/`referralCode`/`kratosIdentityId` — это и есть отметка «тренер».
7. Негатив: обычный гейтвей-юзер без `expertRegisterSelf` → `expertMe` = null / `EXPERT_NOT_REGISTERED`.

Проверка сервисов вручную (curl):
```
# гейтвей жив (есть registerUserByUsername):
curl -s -X POST https://stage.gateway.balkaninvest.team/graphql -H 'Content-Type: application/json' \
  -d '{"query":"mutation{registerUserByUsername{sessionToken}}"}'   # ошибка про required input = поле есть
# на Strapi после деплоя должно появиться (НЕ "Cannot query field"):
curl -s -X POST https://stage.cms.balkaninvest.team/graphql -H 'Content-Type: application/json' \
  -d '{"query":"mutation{expertRegisterSelf{documentId}}"}'
```

---

## 7. Временное состояние прода (demo — убрать после релиза)

Сейчас на `getcaily.com/experts` крутит **demo-сборка** (`VITE_DEMO_MODE=stage`): экран авторизации + неприметная ссылка **«демо-доступ»** под формой, которая заходит фейковым «Тренером (демо)» и читает реальные stage-данные **только на чтение**. Данные тянутся через nginx-прокси `/api/stage` на VM, который подставляет read-токен на сервере (в бандл токен НЕ попадает). Экспертных резолверов это не требует — demo ходит в базовые content-типы (`frontend/expert/src/shared/api/demo-api.ts`).

**После включения настоящей авторизации откатить demo:**
- собрать/выложить SPA без `VITE_DEMO_MODE`;
- удалить из nginx на VM `location = /api/stage { ... }` (там лежит read-токен).

---

## 8. Заметки/риски
- Гейтвей `registerUserByUsername` возвращает и `accountId` (= Kratos identity id), но SPA сейчас берёт только `sessionToken`, а identity получает Strapi через whoami — так надёжнее (единый источник истины).
- У гейтвея НЕТ `getUserAccount` (проверено) — делегировать валидацию сессии гейтвею нельзя, оставляем Kratos whoami в Strapi.
- `joinExpertByCode` (привязка клиента к тренеру по инвайт-коду) вызывается мобилкой со статичным API-токеном (`auth: false` + проверка `strategy==='api-token'`) — отдельный поток, для регистрации тренера не нужен.
