# Neuro Sales Widget

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4/5-412991.svg)](https://openai.com)
[![Telegram](https://img.shields.io/badge/Telegram-Notifications-blue.svg)](https://core.telegram.org/bots)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)](https://www.docker.com)

**Production-ready интерактивный чат-виджет нейропродавца** для сайта с интеграцией OpenAI GPT и Telegram-уведомлениями. Строго следует скрипту продаж из 6 этапов, автоматически выявляет лидов и отправляет уведомления команде.

## 📋 Оглавление

- [Возможности](#-возможности)
- [Архитектура](#-архитектура)
- [Быстрый старт](#-быстрый-старт)
- [Установка и настройка](#-установка-и-настройка)
- [Конфигурация](#-конфигурация)
- [API Reference](#-api-reference)
- [Встраивание на сайт](#-встраивание-на-сайт)
- [Docker Deployment](#-docker-deployment)
- [Production Checklist](#-production-checklist)
- [Тестирование](#-тестирование)
- [Troubleshooting](#-troubleshooting)
- [Структура проекта](#-структура-проекта)

## ✨ Возможности

### Core Features
- **🤖 AI-продажи** — GPT-4/GPT-5 для генерации ответов по скрипту
- **📞 6-этапный скрипт** — приветствие, авторитет, диагностика, презентация, закрытие, возражения
- **🎯 Auto-lead detection** — автоматическое определение стадии лида
- **📱 Telegram уведомления** — мгновенные нотификации о лидах с историей диалога
- **💬 Web виджет** — готовый к встраиванию chat widget (vanilla JS, no dependencies)
- **🔒 Security first** — Helmet CORS, rate limiting, input validation

### Technical Features
- **Rate Limiting** — защита от злоупотреблений (30 req/min per IP)
- **Retry Logic** — экспоненциальный backoff для Telegram API
- **Health Checks** — /api/health endpoint для мониторинга
- **Structured Logging** — централизованное логирование с уровнями
- **Memory Management** — очистка старых сессий и rate limit записей
- **Error Handling** — централизованная обработка ошибок

## 🏗 Архитектура

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   Browser   │────▶│ Express API  │────▶│   OpenAI    │
│   Widget    │     │   Server     │     │    API      │
└─────────────┘     └──────────────┘     └─────────────┘
                           │
                           ▼
                    ┌──────────────┐
                    │   Telegram   │
                    │    Bot API   │
                    └──────────────┘
```

**Stack:**
- Backend: Node.js 18+, Express.js
- AI: OpenAI API (GPT-4/GPT-5)
- Notifications: Telegram Bot API
- Frontend: Vanilla JS + CSS (no frameworks)
- Containerization: Docker + docker-compose

## 🚀 Быстрый старт

### 1. Клонирование и установка

```bash
git clone https://github.com/goqorhopar/neuro-sales-widget.git
cd neuro-sales-widget
npm install
```

### 2. Конфигурация

```bash
cp .env.example .env
```

Отредактируйте `.env`:

```env
# OpenAI API Configuration
OPENAI_API_KEY=sk-your-actual-api-key-here
OPENAI_MODEL=gpt-4
OPENAI_TEMPERATURE=0.3

# Telegram Bot Configuration
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz
TELEGRAM_CHAT_ID=123456789,987654321

# Server Configuration
PORT=3000
NODE_ENV=development

# Sales Script Configuration
SALES_SCRIPT_VERSION=1.0
COMPANY_NAME=Your Company Name
```

### 3. Запуск

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start

# Health check
npm run healthcheck
```

## ⚙️ Конфигурация

### Переменные окружения

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `OPENAI_API_KEY` | ✅ Yes | - | Ваш OpenAI API ключ |
| `OPENAI_MODEL` | No | `gpt-4` | Модель OpenAI (gpt-4, gpt-4-turbo, gpt-3.5-turbo) |
| `OPENAI_TEMPERATURE` | No | `0.3` | Креативность ответов (0.0-2.0) |
| `TELEGRAM_BOT_TOKEN` | No | - | Токен Telegram бота |
| `TELEGRAM_CHAT_ID` | No | - | ID чатов для уведомлений (через запятую) |
| `PORT` | No | `3000` | Порт сервера |
| `NODE_ENV` | No | `development` | Окружение (development/production) |
| `COMPANY_NAME` | No | `lidorubov.net` | Название компании |
| `SALES_SCRIPT_VERSION` | No | `1.0` | Версия скрипта продаж |

### Получение Telegram Chat ID

1. Создайте бота через [@BotFather](https://t.me/BotFather)
2. Добавьте бота в нужный чат/канал
3. Отправьте сообщение в чат
4. Получите ID через `https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates`

## 📡 API Reference

### POST `/api/chat`

Отправка сообщения в чат и получение ответа от AI.

**Request:**
```json
{
  "message": "Привет, расскажите о ваших услугах",
  "sessionId": "unique-session-id-123"
}
```

**Response:**
```json
{
  "response": "Вас приветствует нейропродавец компании...",
  "isLead": true,
  "leadStage": "Проявил интерес"
}
```

**Fields:**
- `message` (string, required) — текст сообщения пользователя
- `sessionId` (string, required) — уникальный идентификатор сессии
- `response` (string) — ответ от AI
- `isLead` (boolean) — является ли пользователь лидом
- `leadStage` (string|null) — стадия лида если определен

### GET `/api/health`

Проверка статуса сервера.

**Response:**
```json
{
  "status": "ok",
  "version": "1.0",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Rate Limits

- Global: 30 requests per minute per IP
- API: 100 requests per 15 minutes per IP

## 💻 Встраивание на сайт

### Базовая установка

Добавьте перед закрывающим тегом `</body>` на вашем сайте:

```html
<!-- Конфигурация виджета -->
<script>
  window.neuroSalesConfig = {
    apiUrl: 'https://your-domain.com/api',
    company: 'Your Company Name',
    scriptVersion: '1.0'
  };
</script>

<!-- Стили виджета -->
<link rel="stylesheet" href="https://your-domain.com/neuro-sales-widget.css">

<!-- Скрипт виджета -->
<script src="https://your-domain.com/neuro-sales-widget.js"></script>
```

### Кастомизация

```css
/* Переопределение цветов в вашем CSS */
#neuro-sales-widget .neuro-toggle-btn {
  background: linear-gradient(135deg, #your-color 0%, #your-color-dark 100%);
}

#neuro-sales-widget .neuro-chat-header {
  background: linear-gradient(135deg, #your-color 0%, #your-color-dark 100%);
}
```

### Конфигурация через JS

```javascript
window.neuroSalesConfig = {
  apiUrl: 'https://api.yoursite.com',
  company: 'My Company',
  // Дополнительные опции можно добавить здесь
};
```

## 🐳 Docker Deployment

### Build & Run

```bash
# Build image
npm run docker:build

# Run container
npm run docker:run

# Or manually
docker build -t neuro-sales-widget .
docker run -d --env-file .env -p 3000:3000 \
  --name neuro-sales-widget \
  neuro-sales-widget
```

### Docker Compose

```bash
# Start
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

### Production Docker Compose

```yaml
version: '3.8'

services:
  neuro-sales-widget:
    image: neuro-sales-widget:latest
    container_name: neuro-sales-widget
    restart: unless-stopped
    ports:
      - "3000:3000"
    env_file:
      - .env
    environment:
      - NODE_ENV=production
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/api/health"]
      interval: 30s
      timeout: 3s
      retries: 3
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
```

## ✅ Production Checklist

Перед деплоем в production убедитесь:

- [ ] Установлен реальный `OPENAI_API_KEY`
- [ ] Настроен `TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_ID`
- [ ] `NODE_ENV=production`
- [ ] Настроен HTTPS (через reverse proxy)
- [ ] Установлены лимиты ресурсов Docker
- [ ] Настроен мониторинг health checks
- [ ] Настроено логирование (LOG_LEVEL)
- [ ] Проведено нагрузочное тестирование
- [ ] Настроены алерты на ошибки

### Nginx Reverse Proxy Example

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

## 🧪 Тестирование

```bash
# Запуск тестов
npm test

# Проверка конфигурации
node tests/config.test.js

# Проверка rate limiter
node tests/rateLimiter.test.js
```

### Manual Testing Scenarios

1. **Полный цикл продаж** — пройдите все 6 этапов скрипта
2. **Раннее согласие** — согласитесь на Zoom сразу
3. **Возражения** — тестируйте обработку "дорого", "подумать", "нет времени"
4. **Оставление контактов** — отправьте телефон/email
5. **Rate limiting** — отправьте 30+ запросов за минуту

## 🔧 Troubleshooting

### Ошибка: Missing required environment variables

```bash
# Проверьте .env файл
cat .env

# Убедитесь что OPENAI_API_KEY установлен
echo $OPENAI_API_KEY
```

### Ошибка: Incorrect API key provided

- Проверьте ключ на [platform.openai.com](https://platform.openai.com/account/api-keys)
- Убедитесь что нет лишних пробелов
- Проверьте баланс аккаунта

### Telegram уведомления не приходят

1. Проверьте токен бота: `curl https://api.telegram.org/bot<YOUR_TOKEN>/getMe`
2. Убедитесь что бот добавлен в чат
3. Проверьте chat_id (должен быть числом)
4. Отправьте сообщение в чат после добавления бота

### Виджет не отображается на сайте

1. Проверьте console браузера на ошибки
2. Убедитесь что пути к файлам правильные
3. Проверьте CORS настройки сервера
4. Убедитесь что `apiUrl` доступен из браузера

### Высокая задержка ответов

- Уменьшите `max_tokens` в настройках OpenAI
- Используйте `gpt-3.5-turbo` вместо `gpt-4`
- Проверьте сетевое соединение
- Рассмотрите кэширование частых запросов

## 📁 Структура проекта

```
neuro-sales-widget/
├── server/
│   ├── index.js              # Main Express application
│   ├── config/
│   │   └── index.js          # Configuration validation
│   ├── middleware/
│   │   ├── errorHandler.js   # Global error handler
│   │   ├── rateLimiter.js    # Custom rate limiting
│   │   └── validateRequest.js # Request validation
│   └── utils/
│       └── logger.js         # Structured logging
├── public/
│   ├── neuro-sales-widget.js # Client-side widget
│   └── neuro-sales-widget.css # Widget styles
├── tests/
│   ├── config.test.js        # Config validation tests
│   └── rateLimiter.test.js   # Rate limiter tests
├── .env.example              # Environment template
├── .gitignore
├── Dockerfile                # Production Docker config
├── docker-compose.yml        # Docker orchestration
├── package.json
└── README.md
```

## 📊 Monitoring & Observability

### Health Check Endpoint

```bash
curl https://your-domain.com/api/health
```

### Log Levels

Установите `LOG_LEVEL` для контроля детализации:

- `ERROR` — только ошибки
- `WARN` — предупреждения и ошибки
- `INFO` — информация (default)
- `DEBUG` — полная отладочная информация

```bash
# Example
LOG_LEVEL=DEBUG npm start
```

### Metrics to Monitor

- Response time для `/api/chat` (target: < 5s)
- Error rate (target: < 1%)
- Active sessions count
- Lead conversion rate
- Telegram notification success rate

## 🔐 Security

### Implemented Security Measures

1. **Helmet.js** — HTTP headers security
2. **CORS** — Cross-origin resource sharing control
3. **Rate Limiting** — DDoS protection
4. **Input Validation** — Request body size limits (1mb)
5. **Environment Variables** — Secrets not in code
6. **Non-root Docker User** — Container security

### Security Recommendations

- Регулярно обновляйте зависимости (`npm audit`)
- Используйте HTTPS в production
- Ротируйте API ключи периодически
- Мониторьте suspicious activity в логах

## 📝 License

MIT License — см. [LICENSE](LICENSE) файл.

## 👥 Support

Для вопросов и поддержки:
- GitHub Issues: [Create an issue](https://github.com/goqorhopar/neuro-sales-widget/issues)
- Email: support@lidorubov.net

---

**Made with ❤️ by lidorubov.net**
