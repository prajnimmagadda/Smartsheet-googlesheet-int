# Smartsheet to Google Sheets Integration

A production-ready Google Apps Script solution that automatically synchronizes data between Smartsheet and Google Sheets using webhooks and real-time updates.

## 🚀 Features

- **Real-time Synchronization**: Automatically updates Google Sheets when cells change in Smartsheet
- **Multiple Smartsheet Support**: Sync data from multiple Smartsheets to one Google Sheet
- **Flexible Cell Mapping**: Map any Smartsheet cell to any Google Sheets cell
- **Production-Ready**: Comprehensive error handling, retry logic, and monitoring
- **Security**: Webhook signature verification and rate limiting
- **Comprehensive Testing**: Full test suite with automated validation
- **Performance Optimized**: Batch processing and efficient API usage
- **Detailed Logging**: Complete audit trail and performance monitoring
- **Automatic Timestamps**: Shows last update time in each sheet
- **Easy Smartsheet ID Discovery**: Built-in functions to get column and row IDs
- **Smart Mapping Creation**: Create mappings using column titles instead of IDs
- **Automatic Cell Mapping**: Optional auto-generate mappings during setup
- **Easy Setup**: Automated setup wizards and configuration tools

## 📁 Project Structure

```
Smartsheet-googlesheet-int/
├── google-apps-script/
│   ├── Code.gs              # Main integration logic
│   ├── Utilities.gs         # Utility functions
│   ├── QuickSetup.gs        # Setup automation
│   ├── Tests.gs             # Comprehensive test suite
│   └── TestRunner.gs        # Production test runner
├── SETUP_GUIDE.md           # Detailed setup instructions
├── PRODUCTION_DEPLOYMENT.md # Production deployment guide
├── MULTI_SMARTSHEET_GUIDE.md # Multiple Smartsheet setup guide
├── CELL_MAPPING_GUIDE.md    # Cell mapping instructions
├── MANUAL_UPDATE_BUTTON_GUIDE.md # Manual update button guide
├── WEBHOOK_TROUBLESHOOTING.md # Webhook troubleshooting guide
└── README.md               # This file
```

## 🛠️ Quick Start

### 1. Create Google Sheet
1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new spreadsheet
3. Note the spreadsheet ID from the URL

### 2. Set Up Google Apps Script
1. In your Google Sheet, go to **Extensions** → **Apps Script**
2. Copy and paste the contents of all `.gs` files from the `google-apps-script/` folder
3. Save the project

### 3. Configure Integration
1. Update the `CONFIG` object in `Code.gs` with your credentials
2. Run `setup()` to create required sheets
3. Optionally enable automatic cell mapping in `CONFIG`:
   ```javascript
   AUTO_MAPPING_ENABLED: true,
   AUTO_MAPPING_START_CELL: 'A1',
   AUTO_MAPPING_CREATE_TARGET_SHEETS: true
   ```
4. Get Smartsheet column and row information:
   ```javascript
   getSmartsheetColumnInfo();  // Creates ColumnInfo sheet
   getSmartsheetRowInfo();     // Creates RowInfo sheet
   ```
5. Create mappings using column titles (no need to know IDs!):
   ```javascript
   createMappingFromTitleAndRow("Project Name", 1, "Sheet1", "A1", "Project Name");
   ```

### 4. Multiple Smartsheet Setup (Optional)
If you want to sync from multiple Smartsheets:

1. **Enable multi-Smartsheet support** in CONFIG:
   ```javascript
   MULTI_SMARTSHEET_ENABLED: true,
   SMARTSHEET_SOURCES: {
     'primary': { id: 'YOUR_PRIMARY_SHEET_ID', name: 'Primary', description: 'Main project' },
     'timeline': { id: 'YOUR_TIMELINE_SHEET_ID', name: 'Timeline', description: 'Development timeline' }
   }
   ```

2. **Create mappings for each source**:
   ```javascript
   createMappingsForSource('timeline', 'Software_Timeline', 'A1');
   createMappingsForSource('primary', 'ProjectTracker', 'B1');
   ```

3. **Sync specific sources**:
   ```javascript
   manualSync('timeline');  // Sync only timeline source
   manualSync();           // Sync all sources
   ```

### 5. Deploy and Test
1. Deploy as web app
2. Set up Smartsheet webhook(s)
3. Run `runProductionTests()` to validate everything
4. Verify timestamps are working with `testTimestampFunctionality()`

## 📋 Setup Instructions

### Prerequisites

- Google Sheets account
- Smartsheet account with API access
- Smartsheet access token
- Smartsheet sheet ID

### Getting Smartsheet IDs

If you can't access column properties in Smartsheet (greyed out), use these functions:

```javascript
// Get all column information (creates ColumnInfo sheet)
getSmartsheetColumnInfo();

// Get all row information (creates RowInfo sheet)
getSmartsheetRowInfo();

// Find specific column by title
findColumnIdByTitle("Project Name");

// Find specific row by number
findRowIdByNumber(1);
```

### Step-by-Step Setup

1. **Get Smartsheet Credentials**:
   - Create a Smartsheet app in the [Developer Portal](https://developers.smartsheet.com/)
   - Generate an access token
   - Note your sheet ID from the Smartsheet URL

2. **Get Column and Row Information**:
   ```javascript
   // Run these functions to get all column and row IDs
   getSmartsheetColumnInfo();  // Creates ColumnInfo sheet
   getSmartsheetRowInfo();     // Creates RowInfo sheet
   ```

3. **Configure Google Apps Script**:
   ```javascript
   const CONFIG = {
     SMARTSHEET_ACCESS_TOKEN: 'your_actual_token_here',
     SMARTSHEET_SHEET_ID: 'your_actual_sheet_id_here',
     // ... other settings
   };
   ```

3. **Deploy Web App**:
   - Deploy → New deployment → Web app
   - Set "Execute as": "Me"
   - Set "Who has access": "Anyone"
   - Copy the web app URL

4. **Set Up Smartsheet Webhook**:
   - Go to Smartsheet Developer Portal
   - Create webhook with your web app URL
   - Configure for "Cell Updated" events

5. **Create Cell Mappings**:
   - Run `setup()` to create mapping sheet
   - Use the easy mapping functions:
   ```javascript
   // Create mappings using column titles (no need to know IDs!)
   createMappingFromTitleAndRow("Project Name", 1, "Sheet1", "A1", "Project Name");
   createMappingFromTitleAndRow("Status", 1, "Sheet1", "B1", "Project Status");
   ```

## 🔧 Configuration

### Main Configuration

```javascript
const CONFIG = {
  // Smartsheet settings
  SMARTSHEET_ACCESS_TOKEN: 'your_token',
  SMARTSHEET_SHEET_ID: 'your_sheet_id',
  
  // Google Sheets settings
  GOOGLE_SHEET_ID: SpreadsheetApp.getActiveSpreadsheet().getId(),
  
  // Security settings
  WEBHOOK_SECRET: 'your_webhook_secret',
  ENABLE_WEBHOOK_VERIFICATION: true,
  
  // Performance settings
  MAX_RETRIES: 3,
  BATCH_SIZE: 10,
  RATE_LIMIT_DELAY: 100,
  
  // Monitoring settings
  ENABLE_DETAILED_LOGGING: true,
  ENABLE_PERFORMANCE_MONITORING: true,
  MAX_LOG_ENTRIES: 1000,
  
  // Timestamp settings
  UPDATE_TIMESTAMP_ENABLED: true,
  TIMESTAMP_CELL: 'A1',
  TIMESTAMP_FORMAT: 'MM/dd/yyyy HH:mm:ss',
  TIMESTAMP_LABEL: 'Last Updated: '
};
```

### Cell Mapping Format

| SmartsheetColumnId | SmartsheetRowId | GoogleSheetName | GoogleSheetCell | Description |
|-------------------|-----------------|-----------------|-----------------|-------------|
| 123456789 | 987654321 | Sheet1 | A1 | Project Name |
| 123456790 | 987654321 | Sheet1 | B1 | Project Status |

### Easy Mapping Creation

Instead of manually finding column and row IDs, use these helper functions:

```javascript
// Create a single mapping using column title and row number
createMappingFromTitleAndRow(
  "Project Name",    // Column title (no need to know ID!)
  1,                 // Row number (no need to know ID!)
  "Sheet1",          // Google Sheet name
  "A1",              // Google Sheet cell
  "Project Name from Row 1"  // Description
);

// Create multiple mappings at once
createMultipleMappings([
  {
    columnTitle: "Project Name",
    rowNumber: 1,
    googleSheetName: "Sheet1",
    googleSheetCell: "A1",
    description: "Project Name"
  },
  {
    columnTitle: "Status",
    rowNumber: 1,
    googleSheetName: "Sheet1",
    googleSheetCell: "B1",
    description: "Project Status"
  }
]);

// Automatically create mappings for first row across all columns
autoCreateMappings({
  smartsheetSource: 'primary',
  googleSheetName: 'Software_Timeline',
  startCell: 'A1',
  includeAllSources: true
});
```

## 🧪 Testing

### Run All Tests
```javascript
// Comprehensive test suite
runProductionTests();

// Quick health check
quickHealthCheck();

// Individual test suites
runConfigurationTests();
runApiConnectionTests();
runSecurityTests();
```

### Test Categories

- **Configuration Tests**: Validate settings and credentials
- **API Connection Tests**: Test Smartsheet and Google Sheets connectivity
- **Security Tests**: Verify security measures
- **Performance Tests**: Validate performance under load
- **Integration Tests**: Test end-to-end functionality
- **Error Handling Tests**: Verify error handling and recovery
- **Timestamp Tests**: Verify timestamp functionality
- **Smartsheet ID Tests**: Verify column and row ID discovery

## 📊 Monitoring

### Health Check Endpoint
Access your web app URL to get health status:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "1.0.0",
  "config": {
    "smartsheetConfigured": true,
    "webhookConfigured": true,
    "rateLimiting": true
  },
  "stats": {
    "mappingCount": 10,
    "logCount": 150
  }
}
```

### Logging
All activities are logged to the "IntegrationLog" sheet with:
- Timestamp
- Log level (INFO, WARN, ERROR, SUCCESS)
- Message
- Detailed information
- Processing time
- Memory usage

## 🔒 Security Features

- **Webhook Signature Verification**: HMAC-SHA256 signature validation
- **Rate Limiting**: Configurable API call throttling
- **Access Token Security**: Secure token handling
- **Error Logging**: Comprehensive error tracking without exposing sensitive data
- **Input Validation**: Robust validation of all inputs

## ⚡ Performance Features

- **Batch Processing**: Efficient batch updates for multiple cells
- **Retry Logic**: Exponential backoff for failed operations
- **Rate Limiting**: Prevents API rate limit issues
- **Async Processing**: Non-blocking webhook processing
- **Memory Management**: Automatic log cleanup and memory optimization

## 🚨 Troubleshooting

### Common Issues

1. **Webhook Not Working**:
   - Verify web app URL is accessible
   - Check webhook configuration in Smartsheet
   - Review logs for errors

2. **API Connection Issues**:
   - Verify access token is valid
   - Check sheet ID is correct
   - Ensure proper permissions

3. **Cell Updates Not Working**:
   - Verify cell mappings are correct
   - Check Google Sheet names and cell references
   - Review mapping validation

### Debugging Steps

1. **Check Logs**: Review "IntegrationLog" sheet for errors
2. **Run Tests**: Execute `runProductionTests()` to identify issues
3. **Validate Configuration**: Use `validateConfiguration()` to check settings
4. **Get Smartsheet IDs**: Use `getSmartsheetColumnInfo()` and `getSmartsheetRowInfo()` to troubleshoot ID issues
5. **Test Manually**: Run `manualSync()` to test functionality

## 📈 Production Deployment

### Pre-Deployment Checklist

- [ ] All tests passing (`runProductionTests()`)
- [ ] Configuration validated
- [ ] Security measures enabled
- [ ] Monitoring configured
- [ ] Timestamps configured and tested
- [ ] Smartsheet IDs discovered and mappings created
- [ ] Backup procedures in place

### Deployment Steps

1. **Run Production Tests**:
   ```javascript
   runProductionTests();
   ```

2. **Get Smartsheet Information**:
   ```javascript
   getSmartsheetColumnInfo();
   getSmartsheetRowInfo();
   ```

3. **Configure Production Settings**:
   - Enable webhook verification
   - Set appropriate rate limits
   - Configure monitoring
   - Enable timestamps

4. **Deploy Web App**:
   - Create new deployment
   - Test web app URL
   - Update Smartsheet webhook

5. **Monitor Deployment**:
   - Check health status
   - Monitor logs
   - Verify functionality
   - Test timestamps

## 🔄 Maintenance

### Daily Tasks
- Check health status
- Review error logs
- Monitor performance
- Verify timestamps are updating

### Weekly Tasks
- Performance analysis
- Configuration review
- Log cleanup
- Review Smartsheet column/row changes

### Monthly Tasks
- Comprehensive testing
- Security review
- Performance optimization
- Update Smartsheet column/row information

## 📚 API Reference

### Main Functions

#### `doPost(e)`
Webhook handler for Smartsheet events.

#### `manualSync()`
Manually synchronize all mapped cells.

#### `setup()`
Create required sheets and initial configuration.

#### `runProductionTests()`
Run comprehensive test suite.

#### `getIntegrationStatus()`
Get current integration status and statistics.

### Timestamp Functions

#### `updateTimestamp(sheetName)`
Update timestamp in a specific sheet.

#### `updateAllTimestamps()`
Update timestamps in all sheets.

#### `getTimestampConfig()`
Get current timestamp configuration.

#### `initializeTimestamps()`
Initialize timestamps in all sheets.

### Smartsheet ID Functions

#### `getSmartsheetColumnInfo()`
Get all column information and create ColumnInfo sheet.

#### `getSmartsheetRowInfo()`
Get all row information and create RowInfo sheet.

#### `findColumnIdByTitle(columnTitle)`
Find column ID by its title.

#### `findRowIdByNumber(rowNumber)`
Find row ID by its row number.

### Mapping Functions

#### `createMappingFromTitleAndRow(columnTitle, rowNumber, googleSheetName, googleSheetCell, description)`
Create a mapping using column title and row number (no need to know IDs).

#### `createMultipleMappings(mappings)`
Create multiple mappings at once.

### Utility Functions

#### `logActivity(level, message, details)`
Log activities with detailed information.

#### `retryOperation(operation, operationName, maxRetries)`
Retry failed operations with exponential backoff.

#### `batchUpdateGoogleSheetCells(updates)`
Efficiently update multiple cells in batches.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

### Getting Help

1. **Check Documentation**: Review setup and deployment guides
2. **Run Tests**: Use `runProductionTests()` to identify issues
3. **Review Logs**: Check "IntegrationLog" sheet for error details
4. **Validate Configuration**: Use `validateConfiguration()` to check settings
5. **Get Smartsheet IDs**: Use `getSmartsheetColumnInfo()` and `getSmartsheetRowInfo()` for ID issues

### Common Solutions

- **Configuration Issues**: Run `configurationWizard()` for guided setup
- **Mapping Problems**: Use `validateMappings()` to check cell mappings
- **Smartsheet ID Issues**: Use `getSmartsheetColumnInfo()` and `getSmartsheetRowInfo()` to get IDs
- **Performance Issues**: Review rate limiting and batch size settings
- **Security Concerns**: Enable webhook verification and review access tokens

## 🎯 Success Metrics

### Performance Targets
- **Response Time**: < 5 seconds for webhook processing
- **Success Rate**: > 99% for cell updates
- **Uptime**: > 99.9% availability
- **Error Rate**: < 1% for all operations

### Business Metrics
- **Sync Accuracy**: 100% data consistency
- **User Satisfaction**: No sync-related complaints
- **Maintenance Time**: < 1 hour per week
- **Cost Efficiency**: Minimal API usage
- **Setup Time**: < 30 minutes for new integrations
- **ID Discovery**: 100% automated (no manual ID lookup needed)

---

**Note**: This integration requires appropriate permissions in both Smartsheet and Google Sheets. Ensure you have the necessary access rights before deployment.
