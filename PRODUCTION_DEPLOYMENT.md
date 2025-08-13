# Production Deployment Guide

This guide provides step-by-step instructions for deploying the Smartsheet to Google Sheets integration to production.

## 🚀 Pre-Deployment Checklist

### 1. Configuration Validation
- [ ] Smartsheet access token configured and tested
- [ ] Smartsheet sheet ID verified
- [ ] Webhook secret configured (recommended for production)
- [ ] All configuration values updated (no placeholder values)

### 2. Testing Requirements
- [ ] All test cases pass (`runAllTests()`)
- [ ] Production readiness check passes (`productionReadinessCheck()`)
- [ ] Manual sync functionality verified
- [ ] Webhook processing tested
- [ ] Error handling validated

### 3. Security Review
- [ ] Access tokens are secure and not exposed
- [ ] Webhook signature verification enabled
- [ ] Rate limiting configured
- [ ] Logging configured appropriately

## 📋 Deployment Steps

### Step 1: Run Comprehensive Tests

```javascript
// Run all tests
runAllTests();

// Check production readiness
productionReadinessCheck();

// Validate configuration
validateConfiguration();
```

### Step 2: Configure Production Settings

Update the CONFIG object with production-optimized settings:

```javascript
const CONFIG = {
  // ... existing configuration ...
  
  // Production settings
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000,
  MAX_LOG_ENTRIES: 1000,
  BATCH_SIZE: 10,
  TIMEOUT: 30000,
  ENABLE_RATE_LIMITING: true,
  RATE_LIMIT_DELAY: 100,
  ENABLE_WEBHOOK_VERIFICATION: true, // Enable for production
  ENABLE_DETAILED_LOGGING: true,
  ENABLE_PERFORMANCE_MONITORING: true
};
```

### Step 3: Deploy Web App

1. **Create New Deployment**:
   - Go to Apps Script → Deploy → New deployment
   - Choose "Web app" as type
   - Set "Execute as": "Me"
   - Set "Who has access": "Anyone" (or restrict as needed)
   - Click "Deploy"

2. **Configure Version**:
   - Use version number (e.g., "v1.0.0")
   - Add deployment description
   - Test the web app URL

### Step 4: Set Up Smartsheet Webhook

1. **Create Production Webhook**:
   - Go to Smartsheet Developer Portal
   - Create new webhook with production URL
   - Configure events: "Cell Updated"
   - Set object types: "Cell"
   - Enable signature verification if configured

2. **Test Webhook**:
   - Make a test change in Smartsheet
   - Verify webhook is received
   - Check logs for successful processing

### Step 5: Set Up Monitoring

1. **Create Monitoring Dashboard**:
   - Set up regular health checks
   - Monitor log entries
   - Track performance metrics

2. **Configure Alerts**:
   - Set up email notifications for errors
   - Monitor webhook failures
   - Track API rate limits

## 🔧 Production Configuration

### Security Settings

```javascript
// Enable all security features for production
ENABLE_WEBHOOK_VERIFICATION: true,
ENABLE_RATE_LIMITING: true,
ENABLE_DETAILED_LOGGING: true,
ENABLE_PERFORMANCE_MONITORING: true
```

### Performance Settings

```javascript
// Optimize for production load
MAX_RETRIES: 3,
BATCH_SIZE: 10,
RATE_LIMIT_DELAY: 100,
MAX_LOG_ENTRIES: 1000
```

### Monitoring Settings

```javascript
// Enable comprehensive monitoring
ENABLE_DETAILED_LOGGING: true,
ENABLE_PERFORMANCE_MONITORING: true
```

## 📊 Monitoring and Maintenance

### Daily Monitoring Tasks

1. **Check Health Status**:
   ```javascript
   // Access health check endpoint
   // GET /your-web-app-url
   ```

2. **Review Logs**:
   - Check "IntegrationLog" sheet
   - Look for errors or warnings
   - Monitor performance metrics

3. **Verify Sync Status**:
   ```javascript
   // Run manual sync to verify functionality
   manualSync();
   ```

### Weekly Maintenance Tasks

1. **Performance Review**:
   - Analyze processing times
   - Check for bottlenecks
   - Review error rates

2. **Configuration Review**:
   - Verify all settings are optimal
   - Check for any needed updates
   - Review security settings

3. **Log Cleanup**:
   ```javascript
   // Clear old logs if needed
   clearLogs();
   ```

### Monthly Tasks

1. **Comprehensive Testing**:
   ```javascript
   // Run full test suite
   runAllTests();
   ```

2. **Security Review**:
   - Rotate access tokens
   - Review webhook security
   - Check for any security updates

3. **Performance Optimization**:
   - Analyze usage patterns
   - Optimize batch sizes
   - Review rate limiting settings

## 🚨 Troubleshooting

### Common Production Issues

1. **Webhook Failures**:
   - Check webhook URL accessibility
   - Verify signature verification
   - Review rate limiting settings

2. **API Rate Limits**:
   - Increase rate limit delays
   - Implement exponential backoff
   - Monitor API usage

3. **Performance Issues**:
   - Optimize batch sizes
   - Review processing times
   - Check for memory leaks

### Emergency Procedures

1. **Disable Integration**:
   - Pause webhook in Smartsheet
   - Stop time-based triggers
   - Notify stakeholders

2. **Rollback**:
   - Revert to previous deployment
   - Restore from backup
   - Update configuration

3. **Recovery**:
   - Fix identified issues
   - Test thoroughly
   - Re-enable integration

## 📈 Performance Optimization

### Batch Processing

```javascript
// Use batch updates for better performance
await batchUpdateGoogleSheetCells(updates);
```

### Rate Limiting

```javascript
// Configure appropriate rate limits
RATE_LIMIT_DELAY: 100, // Adjust based on API limits
```

### Caching

```javascript
// Implement caching for frequently accessed data
// Store mappings in memory for faster access
```

## 🔒 Security Best Practices

### Access Token Management

1. **Regular Rotation**:
   - Rotate tokens every 90 days
   - Use secure token storage
   - Monitor token usage

2. **Least Privilege**:
   - Use minimal required permissions
   - Review access regularly
   - Remove unused tokens

### Webhook Security

1. **Signature Verification**:
   - Always enable in production
   - Use strong secrets
   - Validate signatures

2. **HTTPS Only**:
   - Use HTTPS URLs only
   - Validate SSL certificates
   - Monitor for security issues

### Logging Security

1. **Sensitive Data**:
   - Don't log sensitive information
   - Mask access tokens in logs
   - Review log content regularly

2. **Access Control**:
   - Restrict log access
   - Monitor log access
   - Archive old logs securely

## 📋 Post-Deployment Checklist

- [ ] All tests passing
- [ ] Webhook receiving events
- [ ] Cell updates working correctly
- [ ] Logging functioning properly
- [ ] Performance metrics acceptable
- [ ] Security measures active
- [ ] Monitoring alerts configured
- [ ] Documentation updated
- [ ] Team trained on monitoring
- [ ] Backup procedures in place

## 🎯 Success Metrics

### Performance Metrics

- **Response Time**: < 5 seconds for webhook processing
- **Success Rate**: > 99% for cell updates
- **Error Rate**: < 1% for all operations
- **Uptime**: > 99.9% availability

### Business Metrics

- **Sync Accuracy**: 100% data consistency
- **User Satisfaction**: No complaints about sync issues
- **Cost Efficiency**: Minimal API usage
- **Maintenance Time**: < 1 hour per week

## 📞 Support and Escalation

### Level 1 Support
- Check logs for errors
- Verify configuration
- Run basic tests

### Level 2 Support
- Analyze performance issues
- Review security concerns
- Optimize configuration

### Level 3 Support
- Code-level debugging
- API integration issues
- Complex troubleshooting

---

**Note**: This deployment guide should be reviewed and updated regularly to ensure it remains current with the latest best practices and requirements.
