/**
 * Middleware для валидации запросов
 * Универсальный валидатор для JSON схем
 */

/**
 * Валидирует объект по простой схеме
 * @param {Object} schema - Схема валидации { fieldName: { required: boolean, type: string, maxLength: number } }
 * @returns {Function} Middleware функция
 */
const validateRequest = (schema) => (req, res, next) => {
  const errors = [];
  const body = req.body || {};
  
  for (const [field, rules] of Object.entries(schema)) {
    const value = body[field];
    
    // Check required
    if (rules.required && (value === undefined || value === null || value === '')) {
      errors.push({
        field,
        message: `Field '${field}' is required`,
        code: 'REQUIRED'
      });
      continue;
    }
    
    // Skip further checks if optional and not provided
    if (value === undefined || value === null) {
      continue;
    }
    
    // Check type
    if (rules.type) {
      const actualType = Array.isArray(value) ? 'array' : typeof value;
      if (actualType !== rules.type) {
        errors.push({
          field,
          message: `Field '${field}' must be of type ${rules.type}, got ${actualType}`,
          code: 'INVALID_TYPE'
        });
        continue;
      }
    }
    
    // Check string length
    if (typeof value === 'string' && rules.maxLength && value.length > rules.maxLength) {
      errors.push({
        field,
        message: `Field '${field}' must not exceed ${rules.maxLength} characters`,
        code: 'MAX_LENGTH_EXCEEDED'
      });
    }
    
    // Check min length
    if (typeof value === 'string' && rules.minLength && value.length < rules.minLength) {
      errors.push({
        field,
        message: `Field '${field}' must be at least ${rules.minLength} characters`,
        code: 'MIN_LENGTH_EXCEEDED'
      });
    }
    
    // Check pattern (regex)
    if (rules.pattern && typeof value === 'string') {
      const regex = new RegExp(rules.pattern);
      if (!regex.test(value)) {
        errors.push({
          field,
          message: `Field '${field}' does not match required pattern`,
          code: 'INVALID_FORMAT'
        });
      }
    }
    
    // Check enum values
    if (rules.enum && !rules.enum.includes(value)) {
      errors.push({
        field,
        message: `Field '${field}' must be one of: ${rules.enum.join(', ')}`,
        code: 'INVALID_ENUM'
      });
    }
  }
  
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors
    });
  }
  
  next();
};

/**
 * Простая схема для валидации chat запроса
 */
const chatSchema = {
  message: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 2000
  },
  sessionId: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 256
  }
};

module.exports = { validateRequest, chatSchema };
