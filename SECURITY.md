# 🛡️ Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |

## Security Measures

### Implemented Security Controls

#### 1. HTTP Headers Security (Helmet.js)
- Content Security Policy (configured for widget embedding)
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- X-XSS-Protection
- Strict-Transport-Security

#### 2. CORS Protection
- Configurable origin whitelist
- Methods restricted to GET, POST, OPTIONS
- Credentials handling with explicit configuration
- Max-Age caching for preflight requests

#### 3. Rate Limiting
- **Global Rate Limit**: 30 requests per minute per IP
- **API Rate Limit**: 100 requests per 15 minutes per IP
- Automatic cleanup of old rate limit records
- Retry-After header on 429 responses

#### 4. Input Validation
- Request body size limit: 1MB
- Message length validation: max 2000 characters
- Session ID validation: max 256 characters
- Type checking for all input fields
- Pattern validation for email and phone formats

#### 5. XSS Protection
- HTML escaping for all user-generated content in widget
- Content-Type enforcement
- No eval() or unsafe JavaScript patterns

#### 6. Environment Security
- Secrets stored in environment variables only
- .env files excluded from version control
- Required environment variable validation on startup
- Non-root Docker user (UID 1001)

#### 7. Error Handling
- Generic error messages in production
- Detailed errors only in development
- No stack traces exposed to clients
- Centralized error logging

### Security Best Practices

#### For Production Deployment

1. **HTTPS/TLS**
   ```nginx
   # Always use HTTPS in production
   server {
       listen 443 ssl http2;
       ssl_certificate /path/to/cert.pem;
       ssl_certificate_key /path/to/key.pem;
       ssl_protocols TLSv1.2 TLSv1.3;
   }
   ```

2. **Environment Variables**
   ```bash
   # Required for production
   NODE_ENV=production
   OPENAI_API_KEY=sk-...
   LOG_LEVEL=WARN  # or ERROR
   ```

3. **Docker Security**
   - Non-root user execution
   - Resource limits enforced
   - Health checks enabled
   - Minimal Alpine base image

4. **API Key Rotation**
   - Rotate OpenAI API keys every 90 days
   - Rotate Telegram bot tokens if compromised
   - Monitor API usage for anomalies

5. **Monitoring & Alerting**
   - Monitor `/api/health` endpoint
   - Alert on high error rates (>1%)
   - Track rate limit hits
   - Log suspicious IP addresses

### Known Limitations

1. **In-Memory Storage**
   - Conversations stored in Map (not persistent)
   - Rate limit data lost on restart
   - Consider Redis for production clusters

2. **Session Management**
   - Session IDs generated client-side
   - 30-minute TTL for conversations
   - No cryptographic signing

### Reporting a Vulnerability

If you discover a security vulnerability, please report it by:

1. **DO NOT** create a public GitHub issue
2. Email: security@lidorubov.net
3. Include:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

We will respond within 48 hours and work with you to address the issue.

### Security Checklist for Deployment

- [ ] All environment variables set correctly
- [ ] HTTPS enabled with valid certificate
- [ ] CORS configured for specific origins
- [ ] Rate limiting tested and working
- [ ] Error messages don't leak sensitive info
- [ ] Docker container running as non-root
- [ ] Resource limits configured
- [ ] Health checks passing
- [ ] Logging configured appropriately
- [ ] API keys rotated from defaults
- [ ] Dependencies up to date (`npm audit`)
- [ ] Backup and recovery procedures in place

### Dependency Security

We regularly audit dependencies:

```bash
# Check for vulnerabilities
npm audit

# Auto-fix vulnerabilities
npm audit fix

# Check for outdated packages
npm outdated
```

Current status: ✅ No known vulnerabilities

---

**Last Updated**: 2024
**Security Contact**: security@lidorubov.net
