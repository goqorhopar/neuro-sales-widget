/**
 * Configuration Manager
 * Валидация и управление конфигурацией приложения
 */

const requiredEnvVars = [
  'OPENAI_API_KEY'
];

const validateConfig = () => {
  const missing = requiredEnvVars.filter(envVar => !process.env[envVar]);
  
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}. ` +
      'Please check your .env file or environment configuration.'
    );
  }
  
  // Validate OpenAI Model
  const model = process.env.OPENAI_MODEL || 'gpt-4';
  const supportedModels = ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo', 'gpt-5'];
  if (!supportedModels.includes(model)) {
    console.warn(`⚠️ Warning: OPENAI_MODEL "${model}" may not be supported. Using "${model}" anyway.`);
  }
  
  // Validate PORT
  const port = parseInt(process.env.PORT, 10) || 3000;
  if (port < 1 || port > 65535) {
    throw new Error('PORT must be a valid port number (1-65535)');
  }
  
  // Validate Telegram config (optional but warn if incomplete)
  if (process.env.TELEGRAM_BOT_TOKEN && !process.env.TELEGRAM_CHAT_ID) {
    console.warn('⚠️ Warning: TELEGRAM_BOT_TOKEN is set but TELEGRAM_CHAT_ID is missing');
  }
  
  if (process.env.TELEGRAM_CHAT_ID && !process.env.TELEGRAM_BOT_TOKEN) {
    console.warn('⚠️ Warning: TELEGRAM_CHAT_ID is set but TELEGRAM_BOT_TOKEN is missing');
  }
  
  return {
    openAI: {
      apiKey: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_MODEL || 'gpt-4',
      temperature: parseFloat(process.env.OPENAI_TEMPERATURE) || 0.3
    },
    telegram: {
      botToken: process.env.TELEGRAM_BOT_TOKEN,
      chatIds: process.env.TELEGRAM_CHAT_ID 
        ? process.env.TELEGRAM_CHAT_ID.split(',').map(id => id.trim()).filter(id => id)
        : []
    },
    server: {
      port,
      env: process.env.NODE_ENV || 'development',
      salesScriptVersion: process.env.SALES_SCRIPT_VERSION || '1.0',
      companyName: process.env.COMPANY_NAME || 'lidorubov.net'
    }
  };
};

module.exports = { validateConfig, requiredEnvVars };
