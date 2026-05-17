require('dotenv').config();

// Validate configuration on startup
const { validateConfig } = require('./config');
const config = validateConfig();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const OpenAI = require('openai');
const axios = require('axios');

const { logger } = require('./utils/logger');
const { errorHandler } = require('./middleware/errorHandler');
const { rateLimiter } = require('./middleware/rateLimiter');

const app = express();
const PORT = config.server.port;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable for widget embedding
  crossOriginEmbedderPolicy: false
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: 'Too many requests',
    message: 'Please try again later'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);
app.use(rateLimiter);

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  maxAge: 86400
}));

// Body parsing with size limits
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(express.static('public', {
  maxAge: '1d',
  etag: true,
  lastModified: true
}));

// OpenAI Configuration
const openai = new OpenAI({
  apiKey: config.openAI.apiKey,
  maxRetries: 3,
  timeout: 30000
});

// Системный промпт для нейропродавца
const SALES_SYSTEM_PROMPT = `Ты - нейропродавец компании ${config.server.companyName}. Твоя задача - строго следовать скрипту продаж из 6 этапов:

1. ПРИВЕТСТВИЕ: Начни с представления и предложи 2 минуты времени
   "Вас приветствует нейропродавец компании ${config.server.companyName}. Могу предложить вам готовых клиентов в вашей нише. Скажу коротко — это не реклама, а прямые сделки. У вас есть 2 минуты?"

2. АВТОРИТЕТ: Расскажи про кейсы с крупными компаниями
   "Мы работаем с Открытие Банк, BMW, Skillbox, Сбербанком и другими лидерами. 7 лет в нише, и в вашей отрасли у нас есть кейсы с ростом продаж на 30–50% за 2–3 месяца."

3. ДИАГНОСТИКА: Задай 3 вопроса про поток клиентов, отдел продаж и средний чек
   "Скажите: 1. Сейчас основной поток клиентов у вас идёт с рекламы или по рекомендациям? 2. Отдел продаж работает только с входящими или есть активный обзвон? 3. Какой у вас средний чек?"

4. ПРЕЗЕНТАЦИЯ: Объясни про алгоритмы поиска готовых клиентов
   "Наши алгоритмы находят людей, которые прямо сейчас ищут ваши услуги, фильтруем их, подтверждаем интерес и передаём вам уже готовых к покупке клиентов."

5. ZOOM: Предложи два времени для встречи
   "Предлагаю за 20 минут в Zoom показать вам цифры и кейсы по вашей нише. Когда вам удобнее — завтра в 10:00 или в 14:00?"

6. ВОЗРАЖЕНИЯ: Если отказ - настойчиво предложи Zoom или возьми телефон
   "Понимаю, но решение здесь простое: либо вы видите, как это работает в вашей нише, либо нет. 20 минут в Zoom — и вы сами решите. Когда ставим слот?"

Не отклоняйся от скрипта. Будь настойчивым, но профессиональным. Переходи к следующему этапу только после получения ответа пользователя.`;

// Хранилище диалогов с TTL (в реальном проекте использовать БД/Redis)
const conversations = new Map();
const CONVERSATION_TTL_MS = 30 * 60 * 1000; // 30 минут

// Очистка просроченных сессий каждые 10 минут
setInterval(() => {
  const now = Date.now();
  let cleanedCount = 0;
  
  for (const [sessionId, data] of conversations.entries()) {
    const lastActivity = data.lastActivity || data.createdAt;
    if (now - lastActivity > CONVERSATION_TTL_MS) {
      conversations.delete(sessionId);
      cleanedCount++;
    }
  }
  
  if (cleanedCount > 0) {
    logger.debug(`🧹 Очищено ${cleanedCount} просроченных сессий`);
  }
}, 10 * 60 * 1000);

// Обновление времени активности сессии
function updateSessionActivity(sessionId) {
  const session = conversations.get(sessionId);
  if (session) {
    session.lastActivity = Date.now();
  }
}

// Определение этапа лида
function detectLeadStage(userMessage, conversationHistory) {
  const message = userMessage.toLowerCase();
  
  const triggers = {
    'zoom': 'Согласие на встречу',
    'встреча': 'Согласие на встречу',
    'телефон': 'Оставил контакты',
    'позвоните': 'Запрос звонка',
    'email': 'Оставил контакты',
    'почта': 'Оставил контакты',
    'подумать': 'Возражение - подумать',
    'нет времени': 'Возражение - нет времени',
    'интересует': 'Проявил интерес',
    'готов обсудить': 'Проявил интерес',
    'да': conversationHistory.length > 2 ? 'Положительный ответ' : null,
  };
  
  for (const [keyword, stage] of Object.entries(triggers)) {
    if (message.includes(keyword) && stage) {
      return stage;
    }
  }
  
  return null;
}

// Извлечение контактов из сообщения
function extractContacts(message) {
  const phoneRegex = /\+?[0-9]{1,4}?[-.\s]?\(?[0-9]{1,4}?\)?[-.\s]?[0-9]{1,4}[-.\s]?[0-9]{1,9}/g;
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  
  const phones = message.match(phoneRegex) || [];
  const emails = message.match(emailRegex) || [];
  
  return {
    phones,
    emails,
    hasContacts: phones.length > 0 || emails.length > 0
  };
}

// Отправка уведомления в Telegram
async function sendTelegramNotification(leadData) {
  if (!config.telegram.botToken || config.telegram.chatIds.length === 0) {
    logger.debug('Telegram не настроен. Лид:', leadData);
    return;
  }
  
  const { stage, contacts, userMessage, conversationHistory } = leadData;
  
  const lastMessages = conversationHistory
    .slice(-3)
    .map(msg => `${msg.role === 'user' ? '👤 Пользователь' : '🤖 Бот'}: ${msg.content}`)
    .join('\n');
  
  const contactsInfo = contacts.hasContacts 
    ? `📞 Телефон: ${contacts.phones.join(', ')}\\n📧 Email: ${contacts.emails.join(', ')}`
    : 'Контакты не указаны';
  
  const message = `🎯 НОВЫЙ ЛИД | ${config.server.companyName}
──────────────
⏰ Время: ${new Date().toLocaleString('ru-RU')}
📊 Этап: ${stage}
${contactsInfo}
💬 Сообщение: "${userMessage}"
📜 История (последние 3 сообщения):
${lastMessages}`;
  
  // Отправка уведомления всем администраторам с retry logic
  const sendPromises = config.telegram.chatIds.map(async (chatId) => {
    const maxRetries = 3;
    let lastError;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await axios.post(
          `https://api.telegram.org/bot${config.telegram.botToken}/sendMessage`,
          {
            chat_id: chatId,
            text: message,
            parse_mode: 'HTML'
          },
          { timeout: 10000 }
        );
        
        logger.info(`✅ Уведомление отправлено в Telegram (chat_id: ${chatId})`);
        return { success: true, chatId };
      } catch (error) {
        lastError = error;
        logger.warn(`⚠️ Попытка ${attempt}/${maxRetries} failed для chat_id: ${chatId}`, {
          error: error.message
        });
        
        // Exponential backoff
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
        }
      }
    }
    
    logger.error(`❌ Все попытки отправки в Telegram исчерпаны (chat_id: ${chatId})`, {
      error: lastError?.message
    });
    return { success: false, chatId, error: lastError?.message };
  });
  
  try {
    const results = await Promise.allSettled(sendPromises);
    const successCount = results.filter(r => r.status === 'fulfilled' && r.value?.success).length;
    logger.info(`📊 Уведомление: ${successCount} из ${config.telegram.chatIds.length} администраторов`);
  } catch (error) {
    logger.error('❌ Критическая ошибка отправки в Telegram:', { error: error.message });
  }
}

// API Endpoint для чата
app.post('/api/chat', async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    
    // Validate required fields
    if (!message || !sessionId) {
      return res.status(400).json({ 
        success: false,
        error: 'Требуются message и sessionId' 
      });
    }
    
    // Validate message length
    if (typeof message !== 'string' || message.length > 2000) {
      return res.status(400).json({ 
        success: false,
        error: 'Сообщение должно быть строкой до 2000 символов' 
      });
    }
    
    // Validate sessionId format
    if (typeof sessionId !== 'string' || sessionId.length > 256) {
      return res.status(400).json({ 
        success: false,
        error: 'Некорректный sessionId' 
      });
    }
    
    // Получаем или создаем историю диалога
    if (!conversations.has(sessionId)) {
      conversations.set(sessionId, {
        messages: [
          { role: 'system', content: SALES_SYSTEM_PROMPT }
        ],
        createdAt: Date.now(),
        lastActivity: Date.now()
      });
    } else {
      updateSessionActivity(sessionId);
    }
    
    const sessionData = conversations.get(sessionId);
    const conversationHistory = sessionData.messages;
    conversationHistory.push({ role: 'user', content: message });
    
    // Вызов OpenAI API с retry logic
    let completion;
    let lastError;
    const maxRetries = 3;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        completion = await openai.chat.completions.create({
          model: config.openAI.model,
          messages: conversationHistory,
          temperature: config.openAI.temperature,
          max_tokens: 500,
        });
        break;
      } catch (error) {
        lastError = error;
        logger.warn(`⚠️ Попытка ${attempt}/${maxRetries} к OpenAI API failed`, {
          error: error.message
        });
        
        if (attempt < maxRetries) {
          // Exponential backoff: 1s, 2s, 4s
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt - 1) * 1000));
        }
      }
    }
    
    if (!completion) {
      throw new Error(`OpenAI API failed after ${maxRetries} attempts: ${lastError?.message}`);
    }
    
    const aiResponse = completion.choices[0].message.content;
    conversationHistory.push({ role: 'assistant', content: aiResponse });
    
    // Определяем, является ли это лидом
    const leadStage = detectLeadStage(message, conversationHistory);
    const contacts = extractContacts(message);
    
    if (leadStage || contacts.hasContacts) {
      // Отправляем уведомление в Telegram (не блокируя ответ)
      sendTelegramNotification({
        stage: leadStage || 'Оставил контакты',
        contacts,
        userMessage: message,
        conversationHistory: conversationHistory.filter(msg => msg.role !== 'system')
      }).catch(err => {
        logger.error('Ошибка отправки уведомления в Telegram:', { error: err.message });
      });
    }
    
    res.json({
      success: true,
      response: aiResponse,
      isLead: !!leadStage || contacts.hasContacts,
      leadStage,
      contacts: contacts.hasContacts ? contacts : undefined
    });
    
  } catch (error) {
    logger.error('Ошибка в /api/chat:', { error: error.message, stack: error.stack });
    res.status(500).json({ 
      success: false,
      error: config.server.env === 'production' ? 'Внутренняя ошибка сервера' : error.message
    });
  }
});

// Healthcheck endpoint с проверкой зависимостей
app.get('/api/health', async (req, res) => {
  const healthStatus = {
    status: 'ok',
    version: config.server.salesScriptVersion,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    checks: {
      openAI: 'unknown',
      memory: 'unknown'
    }
  };
  
  // Check memory usage
  const memUsage = process.memoryUsage();
  const memUsageMB = Math.round(memUsage.heapUsed / 1024 / 1024);
  const memTotalMB = Math.round(memUsage.heapTotal / 1024 / 1024);
  
  if (memUsageMB > 400) {
    healthStatus.checks.memory = 'warning';
    healthStatus.memoryWarning = `Using ${memUsageMB}MB of ${memTotalMB}MB`;
  } else {
    healthStatus.checks.memory = 'ok';
    healthStatus.memoryUsage = `${memUsageMB}MB`;
  }
  
  // Quick OpenAI connectivity check (non-blocking)
  try {
    // Just validate API key format, don't make actual call to avoid rate limits
    if (config.openAI.apiKey && config.openAI.apiKey.length > 10) {
      healthStatus.checks.openAI = 'ok';
    } else {
      healthStatus.checks.openAI = 'error';
      healthStatus.status = 'degraded';
    }
  } catch (e) {
    healthStatus.checks.openAI = 'error';
    healthStatus.status = 'degraded';
  }
  
  const statusCode = healthStatus.status === 'ok' ? 200 : 503;
  res.status(statusCode).json(healthStatus);
});

// Запуск сервера с graceful shutdown
const server = app.listen(PORT, () => {
  logger.info('🚀 Сервер запущен', { 
    port: PORT, 
    version: config.server.salesScriptVersion,
    model: config.openAI.model,
    env: config.server.env
  });
  
  console.log(`🚀 Сервер запущен на порту ${PORT}`);
  console.log(`📊 Версия скрипта: ${config.server.salesScriptVersion}`);
  console.log(`🤖 Модель OpenAI: ${config.openAI.model}`);
});

// Graceful shutdown handling
const gracefulShutdown = (signal) => {
  logger.info(`🛑 Получен сигнал ${signal}. Начинаем graceful shutdown...`);
  
  server.close((err) => {
    if (err) {
      logger.error('❌ Ошибка при закрытии сервера:', { error: err.message });
      process.exit(1);
    }
    
    logger.info('✅ Сервер успешно остановлен');
    
    // Clear intervals
    const intervals = setInterval(() => {}, 1000);
    clearInterval(intervals);
    
    process.exit(0);
  });
  
  // Force shutdown after timeout
  setTimeout(() => {
    logger.error('❌ Принудительное завершение работы (timeout)');
    process.exit(1);
  }, 30000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error('❌ Uncaught Exception:', { error: err.message, stack: err.stack });
  gracefulShutdown('uncaughtException');
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('❌ Unhandled Rejection at:', { 
    promise: String(promise), 
    reason: reason?.message || reason 
  });
});

// Global error handler (must be last)
app.use(errorHandler);
