# Neuro Sales Widget

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--5-412991.svg)](https://openai.com)
[![Telegram](https://img.shields.io/badge/Telegram-Notifications-blue.svg)](https://core.telegram.org/bots)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Интерактивный чат-виджет нейропродавца для сайта. Строго следует скрипту продаж из 6 этапов, использует GPT-5 для генерации сообщений, поддерживает голосовое взаимодействие и отправляет уведомления о лидах в Telegram.

## Возможности

- **Голосовое взаимодействие** — распознавание и синтез речи (Web Speech API)
- **GPT-5 интеграция** — умные ответы по скрипту продаж
- **6-этапный скрипт** — приветствие, авторитет, диагностика, презентация, закрытие, возражения
- **Telegram-уведомления** — множественные администраторы, форматированные лиды
- **Встраивание на любой сайт** — чистый JS/CSS, без зависимостей
- **Выявление потребностей** — средний чек, каналы, сайт, отдел продаж

## Быстрый старт

```bash
git clone https://github.com/goqorhopar/neuro-sales-widget.git
cd neuro-sales-widget
npm install
```

Создайте `.env`:

```env
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-5
TELEGRAM_BOT_TOKEN=...
TELEGRAM_CHAT_ID=123456789,987654321
SALES_SCRIPT_VERSION=1.0
COMPANY_NAME=lidorubov.net
PORT=3000
```

```bash
npm run dev
```

## Встраивание на сайт

Добавьте перед `</body>`:

```html
<script>
window.neuroSalesConfig = {
  apiUrl: 'https://your-domain.com/api',
  company: 'lidorubov.net',
};
</script>
<link rel="stylesheet" href="https://your-domain.com/neuro-sales-widget.css">
<script src="https://your-domain.com/neuro-sales-widget.js"></script>
```

## Структура

```
├── server/
│   └── index.js           # Express API + OpenAI + Telegram
├── public/
│   ├── neuro-sales-widget.js   # Клиентский виджет
│   └── neuro-sales-widget.css  # Стили виджета
├── package.json
└── .env.example
```

## API

| Endpoint | Метод | Описание |
|---|---|---|
| `/api/chat` | POST | Отправить сообщение, получить ответ |
| `/api/health` | GET | Проверка сервера |

## Тестовые сценарии

1. Пользователь сразу соглашается на Zoom
2. Задаёт вопросы, потом соглашается
3. Отказывается, но оставляет контакт
4. Уходит "подумать" — проверка настойчивости

## Deploy

```bash
# VPS с PM2
pm2 start server/index.js --name neuro-sales-widget

# Docker
docker build -t neuro-sales-widget .
docker run -d --env-file .env -p 3000:3000 neuro-sales-widget
```

## Лицензия

MIT
