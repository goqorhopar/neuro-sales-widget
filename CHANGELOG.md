# CHANGELOG

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Comprehensive test suite (unit + integration tests)
- validateRequest middleware with schema validation
- SECURITY.md with security policy documentation
- CONTRIBUTING.md with contribution guidelines
- CHANGELOG.md for tracking changes
- GitHub Actions CI/CD pipeline configuration
- API integration tests for health and chat endpoints

### Changed
- Improved request validation with detailed error codes
- Enhanced test script to run all test files
- Updated package.json scripts for better workflow

### Fixed
- Test script glob pattern for proper test discovery
- Middleware validation logic for edge cases

## [1.0.0] - 2024-01-15

### Added
- Initial release of Neuro Sales Widget
- OpenAI GPT integration for AI-powered sales conversations
- 6-stage sales script implementation
- Telegram bot notifications for lead alerts
- Rate limiting (30 req/min per IP)
- Helmet.js security headers
- CORS configuration
- Request validation middleware
- Structured logging with levels
- Docker and docker-compose configuration
- Health check endpoint
- Graceful shutdown handling
- Session management with TTL
- Lead detection and contact extraction
- Retry logic with exponential backoff
- Client-side widget (vanilla JS)
- Responsive CSS styles
- Configuration validation
- Error handling middleware
- README.md with comprehensive documentation
- Environment variable validation
- Memory cleanup for expired sessions
- Non-root Docker user for security

### Security
- Input validation and sanitization
- XSS protection in widget
- Rate limiting to prevent abuse
- Environment variable secrets management
- HTTPS support via reverse proxy
- No sensitive data in logs

### Performance
- Efficient in-memory session storage
- Automatic cleanup of expired data
- Optimized asset caching
- Minimal dependencies

---

## Version History

- **1.0.0** - Initial production release

---

*For more information, see the [README.md](README.md) and [SECURITY.md](SECURITY.md).*
