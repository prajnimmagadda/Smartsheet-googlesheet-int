# Webhook Troubleshooting Guide

## 🚨 Common Webhook Issues and Solutions

### Issue: "Invalid webhook request: missing post data"

This error occurs when the webhook endpoint receives a request without the expected POST data. Here are the most common causes and solutions:

## 🔍 **Step 1: Run Diagnostics**

First, run these diagnostic functions to identify the issue:

```javascript
// Run comprehensive webhook diagnosis
diagnoseWebhookIssues();

// Test webhook endpoint with sample data
testWebhookEndpoint();

// Check integration status
getIntegrationStatus();
```

## 🛠️ **Step 2: Common Solutions**

### **Solution 1: Check Web App Deployment**

**Problem**: Web app not properly deployed or accessible

**Check**:
```javascript
// Check if web app is deployed
const webAppUrl = ScriptApp.getService().getUrl();
console.log('Web App URL:', webAppUrl);
```

**Fix**:
1. Go to **Deploy** → **Manage deployments**
2. Create a **new deployment** if none exists
3. Set **Execute as**: "Me"
4. Set **Who has access**: "Anyone"
5. Copy the new web app URL

### **Solution 2: Verify Smartsheet Webhook Configuration**

**Problem**: Webhook URL incorrect or webhook not properly configured

**Check**:
1. Go to [Smartsheet Developer Portal](https://developers.smartsheet.com/)
2. Navigate to your app's webhooks
3. Verify the webhook URL matches your Google Apps Script web app URL
4. Ensure webhook is **enabled** and **active**

**Fix**:
1. Update webhook URL to your current web app URL
2. Set webhook events to include:
   - `ROW_CREATED`
   - `ROW_UPDATED`
   - `CELL_UPDATED`
3. Save and test the webhook

### **Solution 3: Check Webhook Secret Configuration**

**Problem**: Webhook signature verification failing

**Check**:
```javascript
// Check webhook secret configuration
console.log('Webhook Secret:', CONFIG.WEBHOOK_SECRET ? 'Configured' : 'Missing');
console.log('Verification Enabled:', CONFIG.ENABLE_WEBHOOK_VERIFICATION);
```

**Fix**:
1. If you don't have a webhook secret, disable verification temporarily:
   ```javascript
   ENABLE_WEBHOOK_VERIFICATION: false
   ```
2. Or set a proper webhook secret in Smartsheet and update your CONFIG

### **Solution 4: Test with Manual Trigger**

**Problem**: Webhook not receiving data from Smartsheet

**Test**:
```javascript
// Test webhook processing manually
testWebhookEndpoint();
```

**Expected Result**:
```json
{
  "status": "success",
  "processed": 1,
  "total": 1,
  "processingTime": 123
}
```

### **Solution 5: Check Cell Mappings**

**Problem**: No cell mappings configured

**Check**:
```javascript
// Check if mappings exist
const mappingSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('CellMapping');
if (mappingSheet) {
  const lastRow = mappingSheet.getLastRow();
  console.log('Mapping count:', lastRow > 1 ? lastRow - 1 : 0);
}
```

**Fix**:
```javascript
// Create sample mappings
createSampleMapping();

// Or create specific mappings
createMappingFromTitleAndRow("Project Name", 1, "Sheet1", "A1", "Project Name");
```

## 🔧 **Step 3: Advanced Troubleshooting**

### **Enable Detailed Logging**

```javascript
// Enable detailed logging in CONFIG
ENABLE_DETAILED_LOGGING: true,
ENABLE_PERFORMANCE_MONITORING: true
```

### **Check Logs for Details**

1. Open the **IntegrationLog** sheet
2. Look for recent webhook entries
3. Check for detailed error information

### **Test API Connectivity**

```javascript
// Test Smartsheet API connection
getSmartsheetInfo();

// Get column information
getSmartsheetColumnInfo();

// Get row information
getSmartsheetRowInfo();
```

## 🚀 **Step 4: Production Deployment Checklist**

Before deploying to production, ensure:

- [ ] Web app is deployed and accessible
- [ ] Smartsheet webhook is configured with correct URL
- [ ] Cell mappings are created and validated
- [ ] Webhook secret is configured (if using verification)
- [ ] All tests pass: `runProductionTests()`
- [ ] Health check passes: `quickHealthCheck()`

## 📞 **Step 5: Get Help**

If issues persist:

1. **Run full diagnosis**:
   ```javascript
   diagnoseWebhookIssues();
   ```

2. **Check logs** in IntegrationLog sheet

3. **Test manually**:
   ```javascript
   manualSync();
   ```

4. **Verify configuration**:
   ```javascript
   validateConfiguration();
   ```

## 🔄 **Quick Fix Commands**

Run these commands in sequence to fix most webhook issues:

```javascript
// 1. Setup and validate
setup();
validateConfiguration();

// 2. Create mappings
createSampleMapping();

// 3. Test connectivity
getSmartsheetInfo();

// 4. Test webhook
testWebhookEndpoint();

// 5. Run full tests
runProductionTests();
```

## 📊 **Monitoring Webhook Health**

### **Daily Health Check**
```javascript
quickHealthCheck();
```

### **Webhook Status**
```javascript
getIntegrationStatus();
```

### **Real-time Monitoring**
Check the IntegrationLog sheet for:
- Webhook reception logs
- Processing times
- Error messages
- Success confirmations

---

## 🎯 **Success Indicators**

Your webhook is working correctly when you see:

✅ **In IntegrationLog**:
- "Webhook received" entries
- "Webhook processing completed" with success status
- Processing times under 5 seconds

✅ **In Google Sheets**:
- Cell values updating automatically
- Timestamps updating
- No error messages

✅ **In Smartsheet**:
- Webhook status shows "Active"
- Webhook events are being sent
- No failed delivery attempts

---

*For additional help, check the main README.md file or run `getIntegrationStatus()` for current system health.*
