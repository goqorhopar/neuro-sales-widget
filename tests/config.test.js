/**
 * Tests for config validation
 */
const assert = require('assert');

// Save original env
const originalEnv = { ...process.env };

// Simple test runner
async function runTests() {
  console.log('Running config validation tests...\n');
  
  let passed = 0;
  let failed = 0;

  // Test 1: should validate required OPENAI_API_KEY
  try {
    process.env = { ...originalEnv, OPENAI_API_KEY: 'test-key', PORT: '3000' };
    delete require.cache[require.resolve('../server/config')];
    const { validateConfig } = require('../server/config');
    const config = validateConfig();
    
    if (config.openAI.apiKey === 'test-key') {
      console.log('✓ should validate required OPENAI_API_KEY');
      passed++;
    } else {
      console.log('✗ should validate required OPENAI_API_KEY');
      failed++;
    }
  } catch (e) {
    console.log('✗ should validate required OPENAI_API_KEY:', e.message);
    failed++;
  }

  // Test 2: should use default PORT 3000 when not specified
  try {
    process.env = { ...originalEnv, OPENAI_API_KEY: 'test-key' };
    delete require.cache[require.resolve('../server/config')];
    const { validateConfig } = require('../server/config');
    const config = validateConfig();
    
    if (config.server.port === 3000) {
      console.log('✓ should use default PORT 3000 when not specified');
      passed++;
    } else {
      console.log('✗ should use default PORT 3000 when not specified');
      failed++;
    }
  } catch (e) {
    console.log('✗ should use default PORT 3000 when not specified:', e.message);
    failed++;
  }

  // Test 3: should use custom PORT when specified
  try {
    process.env = { ...originalEnv, OPENAI_API_KEY: 'test-key', PORT: '8080' };
    delete require.cache[require.resolve('../server/config')];
    const { validateConfig } = require('../server/config');
    const config = validateConfig();
    
    if (config.server.port === 8080) {
      console.log('✓ should use custom PORT when specified');
      passed++;
    } else {
      console.log('✗ should use custom PORT when specified');
      failed++;
    }
  } catch (e) {
    console.log('✗ should use custom PORT when specified:', e.message);
    failed++;
  }

  // Test 4: should throw error for invalid PORT
  try {
    process.env = { ...originalEnv, OPENAI_API_KEY: 'test-key', PORT: '99999' };
    delete require.cache[require.resolve('../server/config')];
    const { validateConfig } = require('../server/config');
    
    try {
      validateConfig();
      console.log('✗ should throw error for invalid PORT');
      failed++;
    } catch (e) {
      if (e.message.includes('PORT must be a valid port number')) {
        console.log('✓ should throw error for invalid PORT');
        passed++;
      } else {
        console.log('✗ should throw error for invalid PORT');
        failed++;
      }
    }
  } catch (e) {
    console.log('✗ should throw error for invalid PORT:', e.message);
    failed++;
  }

  // Test 5: should parse TELEGRAM_CHAT_ID as array
  try {
    process.env = { ...originalEnv, OPENAI_API_KEY: 'test-key', TELEGRAM_BOT_TOKEN: 'test-token', TELEGRAM_CHAT_ID: '123,456,789' };
    delete require.cache[require.resolve('../server/config')];
    const { validateConfig } = require('../server/config');
    const config = validateConfig();
    
    if (JSON.stringify(config.telegram.chatIds) === JSON.stringify(['123', '456', '789'])) {
      console.log('✓ should parse TELEGRAM_CHAT_ID as array');
      passed++;
    } else {
      console.log('✗ should parse TELEGRAM_CHAT_ID as array');
      failed++;
    }
  } catch (e) {
    console.log('✗ should parse TELEGRAM_CHAT_ID as array:', e.message);
    failed++;
  }

  // Restore original env
  process.env = originalEnv;

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
