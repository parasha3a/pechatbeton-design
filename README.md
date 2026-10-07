# ПечатБетон — сайт на Next.js

Сайт компании по укладке печатного (штампованного) бетона: Москва и МО, Россия, СНГ.
Next.js 16 (App Router, `output: "standalone"`), React 19, TypeScript, zod, grammY. Контент перенесён с WordPress-сайта
[pechatbeton.ru](https://pechatbeton.ru) и расширен. Заявки приходят в Telegram-бота — мини-CRM с базой SQLite.

## Содержание

- [Локальная разработка](#локальная-разработка)
- [Переменные окружения](#переменные-окружения)
- [Проверки и тесты](#проверки-и-тесты)
- [CI/CD на свой VPS](#cicd-на-свой-vps)
- [Мини-CRM в Telegram-боте](#мини-crm-в-telegram-боте)
- [Контент: где что менять](#контент-где-что-менять)
- [SEO и GEO](#seo-и-geo)
- [Что подтвердить оператору](#что-подтвердить-оператору)
- [Структура проекта](#структура-проекта)

## Локальная разработка

Нужен Node.js 22+ (используется встроенный `node:sqlite`).

```bash
npm install
cp .env.example .env.local   # токены бота нужны только для проверки заявок и бота
npm run dev                  # http://localhost:3000, также доступен по IP в локальной сети
```

- `npm run start:lan` — продакшн-сборка и запуск на `0.0.0.0:3000` (проверка с телефона по IP компьютера).
- Без `TELEGRAM_BOT_TOKEN` форма заявки работает: заявка сохраняется в базу (`./data/crm.sqlite`), в Telegram не уходит.
- `npm run bot:dev` — бот через long polling без публичного адреса (для разработки бота).

## Переменные окружения

Полный список с комментариями — [.env.example](.env.example).

| Переменная | Где задаётся | Назначение |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | сборка | Публичный HTTPS-адрес сайта (canonical, sitemap, OG). Не localhost и не preview |
| `NEXT_PUBLIC_YANDEX_METRICA_ID` | сборка | Счётчик Метрики (грузится только после согласия на cookie) |
| `NEXT_PUBLIC_YANDEX_VERIFICATION`, `NEXT_PUBLIC_GOOGLE_VERIFICATION` | сборка (repo variables) | Коды подтверждения прав в Вебмастере и Search Console |
| `SITE_INDEXING` | сборка и запуск | `enabled` в проде; `disabled` для staging (noindex, пустой sitemap) |
| `TELEGRAM_BOT_TOKEN` | `.env` на сервере | Токен бота из @BotFather |
| `TELEGRAM_ADMIN_IDS` | `.env` на сервере | Telegram ID админов через запятую (узнать: написать боту `/id`). Если пусто, берётся `TELEGRAM_CHAT_ID` |
| `TELEGRAM_CHAT_ID` | `.env` на сервере | Запасной вариант вместо `TELEGRAM_ADMIN_IDS` |
| `TELEGRAM_WEBHOOK_SECRET` | `.env` на сервере | Случайная строка из латиницы, цифр, `_` и `-`; Telegram возвращает её с каждым запросом |
| `DATA_DIR` | сервер | Папка с базой CRM. В Docker это `/app/data` (том `crm_data`) |

Переменные `NEXT_PUBLIC_*` вшиваются при сборке образа: изменение их в `.env` на сервере без пересборки ничего не даст.

## Проверки и тесты

| Команда | Что проверяет |
|---|---|
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm run test:seo-config` | Правила canonical и индексации (`lib/site-config.ts`) |
| `npm run test:content` | Статьи и FAQ: битые внутренние ссылки, `related`, длина title и description, минимальный объём статей, дубли |
| `npm run build` | Продакшн-сборка |
| `npm run audit:seo -- --base-url http://127.0.0.1:3100` | Краулер по запущенному сайту: sitemap, статусы, H1, JSON-LD, ссылки, картинки, 404, редиректы со старых URL WordPress. Нужен Python 3 |

Аудит запускают на `npm run start -- --hostname 127.0.0.1 --port 3100` после `npm run build`. Он не заменяет Lighthouse,
замеры Core Web Vitals и проверку позиций. Флаг `--output docs/seo-crawl.json` сохраняет отчёт (файл в `.gitignore`).

## CI/CD на свой VPS

```
pull request → ci.yml: lint → typecheck → test:seo-config → test:content → build → audit:seo
push в main  → deploy.yml: ci → сборка Docker-образа → GHCR → SSH на VPS → перезапуск → проверка /api/health
```

1. **`ci.yml`** запускается на каждом PR и вызывается из `deploy.yml`. Любая красная проверка останавливает деплой.
2. **Сборка образа.** Многоступенчатый `Dockerfile` (Node 22 Alpine, standalone, запуск не от root, healthcheck).
   Образ уходит в `ghcr.io/<owner>/<repo>` с тегами `latest` и SHA коммита. Путь приводится к нижнему регистру автоматически.
3. **Деплой.** Workflow копирует `docker-compose.yml` и `Caddyfile` в `/opt/pechatbeton`, записывает `APP_IMAGE` в `.env` на сервере,
   логинится в GHCR временным токеном, делает `docker compose pull && up -d`, заново регистрирует webhook бота
   и опрашивает `https://pechatbeton.ru/api/health` до 60 секунд.
4. Менять конфиги на сервере вручную не нужно: правки `docker-compose.yml` и `Caddyfile` доезжают вместе с обычным `git push`.
   Откат: запустить Deploy вручную (`workflow_dispatch`) на нужном коммите либо на сервере поставить в `.env` `APP_IMAGE` с тегом SHA
   и выполнить `docker compose up -d`.

### Секреты и переменные GitHub

Settings → Secrets and variables → Actions:

| Тип | Имя | Значение |
|---|---|---|
| Secret | `VPS_HOST` | IP или домен сервера |
| Secret | `VPS_USER` | пользователь SSH с доступом к Docker и записью в `/opt/pechatbeton` |
| Secret | `VPS_SSH_KEY` | приватный deploy-ключ (отдельный, не личный) |
| Variable | `NEXT_PUBLIC_YANDEX_VERIFICATION`, `NEXT_PUBLIC_GOOGLE_VERIFICATION` | коды подтверждения (после регистрации в Вебмастере и Search Console) |

Токен для GHCR создавать не нужно: используется встроенный `GITHUB_TOKEN`, пакет может оставаться приватным.

### Разовая настройка сервера

```bash
# 1. Docker и Compose plugin (Ubuntu/Debian)
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER      # затем перелогиниться

# 2. Каталог деплоя, куда SSH-пользователь может писать
sudo mkdir -p /opt/pechatbeton && sudo chown $USER /opt/pechatbeton
cd /opt/pechatbeton

# 3. Секреты бота (файл живёт только на сервере, в репозиторий не попадает)
cat > .env <<'EOF'
TELEGRAM_BOT_TOKEN=123456:ABC...
TELEGRAM_ADMIN_IDS=111111111,222222222
TELEGRAM_WEBHOOK_SECRET=случайная_строка_латиницей
EOF
chmod 600 .env
```

4. DNS: A-записи `pechatbeton.ru` и `www` на IP сервера, порты 80 и 443 открыты. Caddy сам выпустит и продлит сертификат Let's Encrypt.
5. Добавить секреты в GitHub и сделать `git push` в `main` (или запустить Deploy вручную). Первый деплой поднимет сайт, Caddy и бота.

Резервная копия заявок:

```bash
docker compose cp app:/app/data/crm.sqlite ./crm-backup.sqlite
```

## Мини-CRM в Telegram-боте

Заявки с сайта и из бота пишутся в SQLite (`DATA_DIR`) и приходят админам карточкой с кнопками. Код: `lib/crm/*`,
webhook: `app/api/telegram/webhook/route.ts`, приём заявок с сайта: `app/api/lead/route.ts`.

- **Клиент** в боте: «Оставить заявку» (согласие на обработку ПДн → имя → телефон → объект → площадь → комментарий),
  «Цены», «Мои заявки» со статусами, «Контакты». Свободное сообщение уходит админам по последней заявке клиента.
- **Админ** (`TELEGRAM_ADMIN_IDS`): статусы (Новая → Связались → Замер → Смета → В работе → Выполнена / Отказ),
  кнопки связи с клиентом (Telegram, WhatsApp, «написать через бота»), заметки, история, списки с фильтрами,
  `/find`, `/stats`, `/order 12`. Клиент получает уведомление при смене статуса, если заявка создана в боте.
- Webhook регистрируется автоматически при каждом деплое. Вручную: `npm run bot:webhook` с теми же переменными окружения
  (`npm run bot:webhook -- delete` снимает его).
- База хранится в томе `crm_data`: пересборка образа заявки не теряет. Сайт и бот работают в одном контейнере, запускать несколько
  экземпляров нельзя: SQLite-файл и счётчик защиты от спама хранятся локально.

## Контент: где что менять

Все тексты и цифры лежат в `lib/content/`. Цены, гарантия и контакты определены один раз и используются везде.

| Что | Файл |
|---|---|
| Контакты, часы, ссылки, зона работы | `lib/content/company.ts` |
| Тарифы подготовки основания, типы объектов | `lib/content/pricing.ts` |
| Каталог из 28 фактур и наценки | `lib/content/textures.ts` |
| Страницы услуг, этапы, цены «от» | `lib/content/services.ts` |
| Статьи блога (одна статья — один файл) | `lib/content/articles/*.ts`, список в `articles/index.ts` |
| Модель статьи, рубрики, время чтения | `lib/content/blog.ts` |
| Вопросы и ответы (`/faq` и главная) | `lib/content/faq.ts` |
| Фотографии работ | `lib/content/portfolio.ts`, файлы в `public/images/portfolio/` |
| Команда и отзывы | `lib/content/team.ts` |

**Новая статья:** скопировать любую статью из `lib/content/articles/`, поменять `slug`, `title`, `answer` (прямой ответ на 40–80 слов),
`keywords`, блоки и `faq`, добавить импорт в `articles/index.ts`. В тексте работает мини-разметка: `[текст](/путь)` — ссылка,
`**текст**` — жирный. Затем `npm run test:content`: он найдёт битые ссылки и слишком короткие статьи. Статья попадёт в блог,
sitemap и `llms.txt` автоматически. Какой запрос закрывает какая страница — в [docs/SEMANTIC-CORE.md](docs/SEMANTIC-CORE.md),
чтобы страницы не конкурировали друг с другом.

## SEO и GEO

Аудит и внешние действия: [docs/SEO-AUDIT.md](docs/SEO-AUDIT.md), семантическое ядро: [docs/SEMANTIC-CORE.md](docs/SEMANTIC-CORE.md).

Настроено в коде: уникальные title, description, canonical и OG-картинка на каждой странице; JSON-LD (организация и услуги с ценами,
сайт, хлебные крошки, статьи с `abstract`, `FAQPage`); `sitemap.xml`, `robots.txt` с доступом для поисковых и AI-краулеров, `llms.txt`;
постоянные редиректы со старых URL WordPress (`next.config.ts`); серверный рендер всех страниц; цели Метрики (`lead_submit`,
`calc_transfer`, `calc_copy`, `phone_click`, `messenger_click`, `email_click`).

Для staging собирайте и запускайте с `SITE_INDEXING=disabled`: HTML и заголовок получат noindex, sitemap будет пустым.

Сделать руками после запуска:

1. Яндекс Вебмастер и Google Search Console: добавить сайт, подтвердить права (коды в repository variables, нужна пересборка),
   отправить `/sitemap.xml`, в Вебмастере указать регион «Москва».
2. В Метрике (счётчик 103334625) создать цели типа «JavaScript-событие» с именами из списка выше.
3. Заполнить Яндекс Бизнес, 2ГИС, Google Business Profile с тем же названием, адресом и телефоном, что на сайте; ссылки добавить в `sameAs`
   в `app/layout.tsx`.
4. Собирать реальные отзывы на Яндекс Картах и Авито, выкладывать видео работ на YouTube и VK со ссылкой на статью.
5. Обновлять статьи раз в 3–6 месяцев: даты, цены, фото новых объектов.

## Что подтвердить оператору

Сайт технически готов, но это действующий бизнес, и часть решений принимает владелец:

1. **Юридические документы** (`/privacy`, `/consent`, `/cookies`) — черновики. Реквизиты оператора на сайте намеренно не указаны.
   Текст по 152-ФЗ должен утвердить владелец или юрист, в том числе передачу данных в Telegram и Яндекс Метрику и бота как
   отдельную точку сбора данных.
2. **Цены.** Тарифы 2 500 / 3 000 / 3 500 ₽/м², наценки за камень, дерево, кирпич, сланец, цены «от 6 570» и «от 5 000 ₽/м²» взяты с
   действующего сайта. Наценки для остальных фактур (`upchargeConfirmed: false` в `textures.ts`) не подтверждены, на сайте они «по замеру».
3. **Статьи.** Технические рекомендации написаны как типовая практика; специалисту стоит просмотреть их перед продвижением.
4. **Команда и отзывы** (`team.ts`) — убедиться, что публикуются только реальные люди и реальные отзывы.
5. **Фотографии** для форм «Компас» и «Лиссабонский гранит»: в каталоге их нет, пока не появятся свои фото.

## Структура проекта

```
app/            страницы (App Router); API: /api/lead, /api/health, /api/telegram/webhook; sitemap, robots, manifest, llms.txt
components/     site/ — шапка, подвал, секции, cookie-баннер; blog/ — вёрстка статей; catalog/, calculator/, forms/
lib/content/    все тексты и цифры сайта (см. таблицу выше)
lib/crm/        бот и CRM: db.ts (SQLite), orders.ts, bot.ts, card.ts, notify.ts
lib/            seo.ts, site-config.ts, consent.ts, analytics.ts, calculator.ts
styles/         дизайн-система (pb-design-system.css) и стили разделов
scripts/        seo-audit.py, check-content.mts, site-config.test.mjs, bot-poll.mts, bot-webhook.mts
docs/           SEO-AUDIT.md, SEMANTIC-CORE.md
public/         картинки, og-image, иконки
Dockerfile, docker-compose.yml, Caddyfile, .github/workflows/
```
