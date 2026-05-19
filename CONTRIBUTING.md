# CONTRIBUTING.md

## Contributing to Neuro Sales Widget

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Testing Requirements](#testing-requirements)
- [Commit Message Guidelines](#commit-message-guidelines)

## Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Welcome newcomers and help them learn
- Keep discussions professional and on-topic

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/neuro-sales-widget.git`
3. Create a branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Test thoroughly
6. Submit a pull request

## Development Setup

### Prerequisites

- Node.js 18+ 
- npm 8+
- Docker (optional, for containerized testing)

### Installation

```bash
# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Edit .env with your configuration
# At minimum, set OPENAI_API_KEY for testing

# Run tests
npm test

# Start development server
npm run dev
```

## Pull Request Process

### Before Submitting

1. **Ensure all tests pass**
   ```bash
   npm test
   ```

2. **Run linting**
   ```bash
   npm run lint
   ```

3. **Update documentation** if you changed functionality

4. **Test locally** with realistic scenarios

5. **Check for security issues**
   ```bash
   npm audit
   ```

### PR Requirements

- [ ] Tests added/updated for new functionality
- [ ] All existing tests pass
- [ ] Code follows project standards
- [ ] Documentation updated
- [ ] No new security vulnerabilities
- [ ] Commit messages follow guidelines

### Review Process

1. Maintainers will review within 48 hours
2. Address any requested changes
3. Once approved, PR will be merged

## Coding Standards

### JavaScript Style Guide

We follow modern JavaScript best practices:

#### Variable Declarations
```javascript
// Use const by default
const MAX_RETRIES = 3;

// Use let for reassignable variables
let retryCount = 0;

// Never use var
```

#### Functions
```javascript
// Use arrow functions for callbacks
const handler = (req, res) => {
  // implementation
};

// Named functions for exports
async function processMessage(message) {
  // implementation
}
```

#### Error Handling
```javascript
// Always handle errors explicitly
try {
  await riskyOperation();
} catch (error) {
  logger.error('Operation failed', { error: error.message });
  throw error; // or handle gracefully
}
```

#### Async/Await
```javascript
// Prefer async/await over promises
async function fetchData() {
  const response = await fetch(url);
  return response.json();
}

// Use Promise.allSettled for parallel operations
const results = await Promise.allSettled(promises);
```

#### Naming Conventions
```javascript
// Variables and functions: camelCase
const userName = 'John';
function getUserData() {}

// Constants: UPPER_SNAKE_CASE
const MAX_CONNECTIONS = 100;

// Classes: PascalCase
class UserService {}

// Files: kebab-case or camelCase
user-service.js or userService.js
```

### File Structure

```
server/
├── config/          # Configuration management
├── middleware/      # Express middleware
├── utils/           # Utility functions
└── index.js         # Main application

public/
├── *.js            # Client-side scripts
└── *.css           # Stylesheets

tests/
├── *.test.js       # Test files
└── api.integration.test.js
```

### Comments and Documentation

```javascript
/**
 * Validates user input against schema
 * @param {Object} schema - Validation schema
 * @param {Object} data - Data to validate
 * @returns {Object} Validation result
 */
function validateInput(schema, data) {
  // Implementation
}

// Use inline comments for complex logic
const retryDelay = Math.pow(2, attempt); // Exponential backoff
```

## Testing Requirements

### Test Coverage

All new features must include:

1. **Unit Tests** - Test individual functions
2. **Integration Tests** - Test API endpoints
3. **Edge Cases** - Test boundary conditions

### Writing Tests

```javascript
// tests/example.test.js
async function runTests() {
  console.log('Running example tests...\n');
  
  let passed = 0;
  let failed = 0;

  // Test case
  try {
    const result = myFunction(input);
    
    if (result === expected) {
      console.log('✓ should return expected value');
      passed++;
    } else {
      console.log('✗ should return expected value');
      failed++;
    }
  } catch (e) {
    console.log('✗ should return expected value:', e.message);
    failed++;
  }

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
```

### Running Tests

```bash
# All tests
npm test

# Specific test file
node tests/config.test.js

# With coverage (Node.js 18+)
npm run test:coverage
```

## Commit Message Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/):

### Format

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

### Examples

```bash
# Feature
git commit -m "feat(chat): add typing indicator to widget"

# Bug fix
git commit -m "fix(api): handle missing sessionId in chat endpoint"

# Documentation
git commit -m "docs(readme): update installation instructions"

# Refactor
git commit -m "refactor(middleware): simplify rate limiter logic"

# Test
git commit -m "test: add integration tests for health endpoint"
```

## Security Considerations

When contributing, ensure:

1. **No secrets in code** - Use environment variables
2. **Input validation** - Validate all user inputs
3. **Error handling** - Don't expose sensitive info in errors
4. **Dependencies** - Check for vulnerabilities
5. **XSS prevention** - Escape user-generated content

## Questions?

- Open an issue for questions
- Check existing issues and PRs
- Read the README and documentation

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Neuro Sales Widget! 🚀
