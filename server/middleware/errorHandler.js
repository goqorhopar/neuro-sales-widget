/**
 * Error Handler Middleware
 * Обрабатывает все ошибки централизованно
 */

const errorHandler = (err, req, res, next) => {
  console.error('❌ [ErrorHandler]:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  // OpenAI API errors
  if (err.name === 'APIError' || err.name === 'AuthenticationError') {
    return res.status(503).json({
      success: false,
      error: 'Сервис временно недоступен',
      message: 'Ошибка подключения к OpenAI API'
    });
  }

  // Telegram API errors
  if (err.message?.includes('Telegram')) {
    console.warn('⚠️ Telegram notification failed, but continuing...');
    // Не прерываем запрос, просто логируем
  }

  // Default error response
  const statusCode = err.statusCode || err.status || 500;
  
  res.status(statusCode).json({
    success: false,
    error: process.env.NODE_ENV === 'production' 
      ? 'Внутренняя ошибка сервера' 
      : err.message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
};

module.exports = { errorHandler };
