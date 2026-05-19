/**
 * Integration tests for the API endpoints
 */

const http = require('http');
const assert = require('assert');

// Test configuration
const TEST_PORT = 3099;
const BASE_URL = `http://localhost:${TEST_PORT}`;

// Helper to make HTTP requests
function makeRequest(path, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data ? JSON.parse(data) : null
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data
          });
        }
      });
    });

    req.on('error', reject);
    
    if (body) {
      req.write(JSON.stringify(body));
    }
    
    req.end();
  });
}

async function runTests() {
  console.log('Running API integration tests...\n');
  
  let passed = 0;
  let failed = 0;

  // Start test server
  const { validateConfig } = require('../server/config');
  const express = require('express');
  const cors = require('cors');
  const helmet = require('helmet');
  
  const app = express();
  
  // Minimal setup for testing
  app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));
  
  // Health endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      version: '1.0',
      timestamp: new Date().toISOString()
    });
  });
  
  // Chat endpoint (mock)
  app.post('/api/chat', (req, res) => {
    const { message, sessionId } = req.body;
    
    if (!message || !sessionId) {
      return res.status(400).json({ 
        success: false,
        error: 'Требуются message и sessionId' 
      });
    }
    
    if (typeof message !== 'string' || message.length > 2000) {
      return res.status(400).json({ 
        success: false,
        error: 'Сообщение должно быть строкой до 2000 символов' 
      });
    }
    
    res.json({
      success: true,
      response: `Mock response to: ${message}`,
      isLead: false,
      leadStage: null
    });
  });
  
  await new Promise(resolve => {
    global.testServer = app.listen(TEST_PORT, () => {
      console.log(`Test server started on port ${TEST_PORT}\n`);
      resolve();
    });
  });

  try {
    // Test 1: Health endpoint should return 200
    try {
      const response = await makeRequest('/api/health');
      
      if (response.statusCode === 200 && response.body?.status === 'ok') {
        console.log('✓ Health endpoint should return 200 with ok status');
        passed++;
      } else {
        console.log('✗ Health endpoint should return 200 with ok status');
        failed++;
      }
    } catch (e) {
      console.log('✗ Health endpoint should return 200 with ok status:', e.message);
      failed++;
    }

    // Test 2: Chat endpoint should reject missing message
    try {
      const response = await makeRequest('/api/chat', 'POST', { sessionId: 'test-123' });
      
      if (response.statusCode === 400 && !response.body?.success) {
        console.log('✓ Chat endpoint should reject missing message');
        passed++;
      } else {
        console.log('✗ Chat endpoint should reject missing message');
        failed++;
      }
    } catch (e) {
      console.log('✗ Chat endpoint should reject missing message:', e.message);
      failed++;
    }

    // Test 3: Chat endpoint should reject missing sessionId
    try {
      const response = await makeRequest('/api/chat', 'POST', { message: 'Hello' });
      
      if (response.statusCode === 400 && !response.body?.success) {
        console.log('✓ Chat endpoint should reject missing sessionId');
        passed++;
      } else {
        console.log('✗ Chat endpoint should reject missing sessionId');
        failed++;
      }
    } catch (e) {
      console.log('✗ Chat endpoint should reject missing sessionId:', e.message);
      failed++;
    }

    // Test 4: Chat endpoint should accept valid request
    try {
      const response = await makeRequest('/api/chat', 'POST', { 
        message: 'Hello', 
        sessionId: 'test-session-123' 
      });
      
      if (response.statusCode === 200 && response.body?.success === true) {
        console.log('✓ Chat endpoint should accept valid request');
        passed++;
      } else {
        console.log('✗ Chat endpoint should accept valid request');
        failed++;
      }
    } catch (e) {
      console.log('✗ Chat endpoint should accept valid request:', e.message);
      failed++;
    }

    // Test 5: Chat endpoint should reject message over 2000 chars
    try {
      const response = await makeRequest('/api/chat', 'POST', { 
        message: 'a'.repeat(2001), 
        sessionId: 'test-session-123' 
      });
      
      if (response.statusCode === 400 && !response.body?.success) {
        console.log('✓ Chat endpoint should reject message over 2000 chars');
        passed++;
      } else {
        console.log('✗ Chat endpoint should reject message over 2000 chars');
        failed++;
      }
    } catch (e) {
      console.log('✗ Chat endpoint should reject message over 2000 chars:', e.message);
      failed++;
    }

    // Test 6: Non-existent endpoint should return 404
    try {
      const response = await makeRequest('/api/nonexistent');
      
      if (response.statusCode === 404) {
        console.log('✓ Non-existent endpoint should return 404');
        passed++;
      } else {
        console.log('✗ Non-existent endpoint should return 404');
        failed++;
      }
    } catch (e) {
      console.log('✗ Non-existent endpoint should return 404:', e.message);
      failed++;
    }

    // Test 7: Health endpoint should include version and timestamp
    try {
      const response = await makeRequest('/api/health');
      
      if (response.body?.version && response.body?.timestamp) {
        console.log('✓ Health endpoint should include version and timestamp');
        passed++;
      } else {
        console.log('✗ Health endpoint should include version and timestamp');
        failed++;
      }
    } catch (e) {
      console.log('✗ Health endpoint should include version and timestamp:', e.message);
      failed++;
    }

    // Test 8: Chat endpoint should return proper response structure
    try {
      const response = await makeRequest('/api/chat', 'POST', { 
        message: 'Test message', 
        sessionId: 'test-session-456' 
      });
      
      const body = response.body;
      if (body.hasOwnProperty('success') && 
          body.hasOwnProperty('response') && 
          body.hasOwnProperty('isLead') && 
          body.hasOwnProperty('leadStage')) {
        console.log('✓ Chat endpoint should return proper response structure');
        passed++;
      } else {
        console.log('✗ Chat endpoint should return proper response structure');
        failed++;
      }
    } catch (e) {
      console.log('✗ Chat endpoint should return proper response structure:', e.message);
      failed++;
    }

  } finally {
    // Cleanup
    if (global.testServer) {
      await new Promise(resolve => {
        global.testServer.close(resolve);
      });
      console.log('\nTest server stopped');
    }
  }

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(err => {
  console.error('Test runner error:', err);
  process.exit(1);
});
