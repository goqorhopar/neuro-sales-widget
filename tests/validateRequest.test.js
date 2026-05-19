/**
 * Tests for validateRequest middleware
 */

async function runTests() {
  console.log('Running validateRequest middleware tests...\n');
  
  let passed = 0;
  let failed = 0;

  const { validateRequest, chatSchema } = require('../server/middleware/validateRequest');

  // Helper to create mock request/response
  const mockReq = (body) => ({ body });
  const mockRes = () => {
    const res = { 
      statusCode: 200, 
      headers: {},
      jsonCalled: false,
      jsonData: null
    };
    res.set = (key, value) => { res.headers[key] = value; return res; };
    res.status = (code) => { res.statusCode = code; return res; };
    res.json = (data) => { res.jsonCalled = true; res.jsonData = data; return res; };
    return res;
  };

  // Test 1: should pass valid chat request
  try {
    const req = mockReq({ message: 'Hello', sessionId: 'session-123' });
    const res = mockRes();
    let nextCalled = false;
    
    validateRequest(chatSchema)(req, res, () => { nextCalled = true; });
    
    if (!res.jsonCalled && nextCalled && res.statusCode === 200) {
      console.log('✓ should pass valid chat request');
      passed++;
    } else {
      console.log('✗ should pass valid chat request');
      failed++;
    }
  } catch (e) {
    console.log('✗ should pass valid chat request:', e.message);
    failed++;
  }

  // Test 2: should reject missing required field
  try {
    const req = mockReq({ message: 'Hello' }); // missing sessionId
    const res = mockRes();
    let nextCalled = false;
    
    validateRequest(chatSchema)(req, res, () => { nextCalled = true; });
    
    if (res.jsonCalled && res.statusCode === 400 && !nextCalled) {
      console.log('✓ should reject missing required field');
      passed++;
    } else {
      console.log('✗ should reject missing required field');
      failed++;
    }
  } catch (e) {
    console.log('✗ should reject missing required field:', e.message);
    failed++;
  }

  // Test 3: should reject empty message
  try {
    const req = mockReq({ message: '', sessionId: 'session-123' });
    const res = mockRes();
    let nextCalled = false;
    
    validateRequest(chatSchema)(req, res, () => { nextCalled = true; });
    
    if (res.jsonCalled && res.statusCode === 400 && !nextCalled) {
      console.log('✓ should reject empty message');
      passed++;
    } else {
      console.log('✗ should reject empty message');
      failed++;
    }
  } catch (e) {
    console.log('✗ should reject empty message:', e.message);
    failed++;
  }

  // Test 4: should reject message exceeding max length
  try {
    const longMessage = 'a'.repeat(2001);
    const req = mockReq({ message: longMessage, sessionId: 'session-123' });
    const res = mockRes();
    let nextCalled = false;
    
    validateRequest(chatSchema)(req, res, () => { nextCalled = true; });
    
    if (res.jsonCalled && res.statusCode === 400 && !nextCalled) {
      console.log('✓ should reject message exceeding max length');
      passed++;
    } else {
      console.log('✗ should reject message exceeding max length');
      failed++;
    }
  } catch (e) {
    console.log('✗ should reject message exceeding max length:', e.message);
    failed++;
  }

  // Test 5: should reject invalid type
  try {
    const req = mockReq({ message: 123, sessionId: 'session-123' }); // number instead of string
    const res = mockRes();
    let nextCalled = false;
    
    validateRequest(chatSchema)(req, res, () => { nextCalled = true; });
    
    if (res.jsonCalled && res.statusCode === 400 && !nextCalled) {
      console.log('✓ should reject invalid type');
      passed++;
    } else {
      console.log('✗ should reject invalid type');
      failed++;
    }
  } catch (e) {
    console.log('✗ should reject invalid type:', e.message);
    failed++;
  }

  // Test 6: should pass with custom schema
  try {
    const customSchema = {
      email: {
        required: true,
        type: 'string',
        pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$'
      }
    };
    
    const req = mockReq({ email: 'test@example.com' });
    const res = mockRes();
    let nextCalled = false;
    
    validateRequest(customSchema)(req, res, () => { nextCalled = true; });
    
    if (!res.jsonCalled && nextCalled && res.statusCode === 200) {
      console.log('✓ should pass with custom schema and valid email');
      passed++;
    } else {
      console.log('✗ should pass with custom schema and valid email');
      failed++;
    }
  } catch (e) {
    console.log('✗ should pass with custom schema and valid email:', e.message);
    failed++;
  }

  // Test 7: should reject invalid email pattern
  try {
    const customSchema = {
      email: {
        required: true,
        type: 'string',
        pattern: '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$'
      }
    };
    
    const req = mockReq({ email: 'invalid-email' });
    const res = mockRes();
    let nextCalled = false;
    
    validateRequest(customSchema)(req, res, () => { nextCalled = true; });
    
    if (res.jsonCalled && res.statusCode === 400 && !nextCalled) {
      console.log('✓ should reject invalid email pattern');
      passed++;
    } else {
      console.log('✗ should reject invalid email pattern');
      failed++;
    }
  } catch (e) {
    console.log('✗ should reject invalid email pattern:', e.message);
    failed++;
  }

  // Test 8: should validate enum values
  try {
    const enumSchema = {
      status: {
        required: true,
        type: 'string',
        enum: ['active', 'inactive', 'pending']
      }
    };
    
    const req = mockReq({ status: 'active' });
    const res = mockRes();
    let nextCalled = false;
    
    validateRequest(enumSchema)(req, res, () => { nextCalled = true; });
    
    if (!res.jsonCalled && nextCalled && res.statusCode === 200) {
      console.log('✓ should validate enum values - valid');
      passed++;
    } else {
      console.log('✗ should validate enum values - valid');
      failed++;
    }
  } catch (e) {
    console.log('✗ should validate enum values - valid:', e.message);
    failed++;
  }

  // Test 9: should reject invalid enum value
  try {
    const enumSchema = {
      status: {
        required: true,
        type: 'string',
        enum: ['active', 'inactive', 'pending']
      }
    };
    
    const req = mockReq({ status: 'unknown' });
    const res = mockRes();
    let nextCalled = false;
    
    validateRequest(enumSchema)(req, res, () => { nextCalled = true; });
    
    if (res.jsonCalled && res.statusCode === 400 && !nextCalled) {
      console.log('✓ should reject invalid enum value');
      passed++;
    } else {
      console.log('✗ should reject invalid enum value');
      failed++;
    }
  } catch (e) {
    console.log('✗ should reject invalid enum value:', e.message);
    failed++;
  }

  // Test 10: should validate minLength
  try {
    const minLenSchema = {
      password: {
        required: true,
        type: 'string',
        minLength: 8
      }
    };
    
    const req = mockReq({ password: 'short' });
    const res = mockRes();
    let nextCalled = false;
    
    validateRequest(minLenSchema)(req, res, () => { nextCalled = true; });
    
    if (res.jsonCalled && res.statusCode === 400 && !nextCalled) {
      console.log('✓ should validate minLength - reject short password');
      passed++;
    } else {
      console.log('✗ should validate minLength - reject short password');
      failed++;
    }
  } catch (e) {
    console.log('✗ should validate minLength - reject short password:', e.message);
    failed++;
  }

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
