# Smartsheet to Google Sheets Integration - Setup Guide

This guide will walk you through setting up automatic synchronization between Smartsheet and Google Sheets using Google Apps Script.

## 🚀 Quick Start

### Step 1: Create a New Google Sheet
1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new spreadsheet
3. Note the spreadsheet ID from the URL (between `/d/` and `/edit`)

### Step 2: Set Up Google Apps Script
1. In your Google Sheet, go to **Extensions** → **Apps Script**
2. Delete the default code
3. Copy and paste the contents of `google-apps-script/Code.gs`
4. Save the project as "Smartsheet Integration"

### Step 3: Configure the Integration
1. In the Apps Script editor, update the `CONFIG` object:
   ```javascript
   const CONFIG = {
     SMARTSHEET_ACCESS_TOKEN: 'YOUR_ACTUAL_TOKEN_HERE',
     SMARTSHEET_SHEET_ID: 'YOUR_ACTUAL_SHEET_ID_HERE',
     GOOGLE_SHEET_ID: SpreadsheetApp.getActiveSpreadsheet().getId(),
     WEBHOOK_SECRET: 'YOUR_WEBHOOK_SECRET', // Optional
     MAPPING_SHEET_NAME: 'CellMapping',
     LOG_SHEET_NAME: 'IntegrationLog'
   };
   ```

### Step 4: Get Smartsheet Credentials
1. Go to [Smartsheet Developer Portal](https://developers.smartsheet.com/)
2. Create a new app or use existing one
3. Generate an access token with appropriate permissions
4. Copy your Smartsheet sheet ID from the URL

### Step 5: Deploy the Web App
1. In Apps Script, click **Deploy** → **New deployment**
2. Choose **Web app** as the type
3. Set **Execute as**: "Me"
4. Set **Who has access**: "Anyone"
5. Click **Deploy**
6. Copy the web app URL

### Step 6: Set Up Smartsheet Webhook
1. Go to [Smartsheet Webhooks](https://developers.smartsheet.com/webhooks)
2. Create a new webhook:
   - **URL**: Your Google Apps Script web app URL
   - **Events**: "Cell Updated"
   - **Object Types**: "Cell"
   - **Scope**: Your specific sheet

### Step 7: Set Up Cell Mappings
1. Run the `setup()` function in Apps Script
2. In the "CellMapping" sheet, add your mappings:

| SmartsheetColumnId | SmartsheetRowId | GoogleSheetName | GoogleSheetCell | Description |
|-------------------|-----------------|-----------------|-----------------|-------------|
| 123456789 | 987654321 | Sheet1 | A1 | Project Name |
| 123456790 | 987654321 | Sheet1 | B1 | Project Status |

### Step 8: Configure Timestamp Updates
The integration automatically adds timestamps to show when data was last updated:

1. **Automatic Timestamps**: By default, timestamps are added to cell A1 of each sheet
2. **Customize Settings**: You can modify timestamp settings in the CONFIG object:
   ```javascript
   UPDATE_TIMESTAMP_ENABLED: true, // Enable/disable timestamps
   TIMESTAMP_CELL: 'A1', // Cell location for timestamp
   TIMESTAMP_FORMAT: 'MM/dd/yyyy HH:mm:ss', // Date/time format
   TIMESTAMP_LABEL: 'Last Updated: ' // Label prefix
   ```
3. **Initialize Timestamps**: Run `initializeTimestamps()` to add timestamps to all sheets
4. **Test Timestamps**: Run `testTimestampFunctionality()` to verify timestamp features

### Step 9: Manual Update Button
The integration automatically creates a manual update button in the "Software_Timeline" sheet. This button allows you to manually trigger updates from Smartsheet without waiting for webhooks.

**Button Features:**
- **Visual Button**: Blue button with "🔄 MANUAL UPDATE" text in cell A1
- **Instructions**: Clear instructions below the button
- **Automatic Creation**: Button is created automatically during setup
- **Targeted Access**: Available specifically in the Software_Timeline sheet

**Manual Update Functions:**
```javascript
// Create button specifically in Software_Timeline sheet
createManualUpdateButtonInSoftwareTimeline();

// Remove button specifically from Software_Timeline sheet
removeManualUpdateButtonFromSoftwareTimeline();
```

**Using the Manual Update Button:**
1. **Click the button** in any sheet
2. **Run the manual sync function**:
   ```javascript
   manualSync();
   ```
3. **Check the results** in the IntegrationLog sheet

**Button Configuration:**
You can customize the manual update button in the `CONFIG` object:
```javascript
MANUAL_UPDATE_BUTTON_ENABLED: true, // Enable/disable buttons
MANUAL_UPDATE_BUTTON_POSITION: 'A1', // Button position
MANUAL_UPDATE_BUTTON_STYLE: {        // Button appearance
  backgroundColor: '#4285f4',
  fontColor: 'white',
  fontSize: 14,
  fontWeight: 'bold'
}
```

### Step 10: Test the Integration
1. Run `testIntegration()` in Apps Script
2. Check the "IntegrationLog" sheet for results
3. Make a test change in Smartsheet
4. Verify timestamps are updated automatically
5. Test the manual update button by running `manualSync()`

## 📋 Detailed Setup Instructions

### Getting Smartsheet Access Token

1. **Create a Smartsheet App**:
   - Go to [Smartsheet Developer Portal](https://developers.smartsheet.com/)
   - Click "Create New App"
   - Fill in the required information
   - Note your Client ID and Client Secret

2. **Generate Access Token**:
   - In your app dashboard, go to "Access Tokens"
   - Click "Generate New Token"
   - Select appropriate scopes (read_sheets, write_sheets)
   - Copy the generated token

3. **Get Sheet ID**:
   - Open your Smartsheet
   - The sheet ID is in the URL: `https://app.smartsheet.com/sheets/SHEET_ID_HERE`
   - Copy the sheet ID

### Finding Smartsheet Column and Row IDs

#### Column IDs:
1. Right-click on a column header in Smartsheet
2. Select "Column Properties"
3. The column ID is shown in the properties dialog

#### Row IDs:
1. Right-click on a row number in Smartsheet
2. Select "Row Properties"
3. The row ID is shown in the properties dialog

### Setting Up Cell Mappings

The mapping sheet should have these columns:

- **SmartsheetColumnId**: The column ID from Smartsheet
- **SmartsheetRowId**: The row ID from Smartsheet
- **GoogleSheetName**: The name of the sheet in Google Sheets
- **GoogleSheetCell**: The cell reference (e.g., A1, B2, etc.)
- **Description**: Optional description of what this cell represents

### Example Mapping Setup

If you want to map:
- Smartsheet column "Project Name" (ID: 123456789) in row 1 (ID: 987654321) 
- To Google Sheets cell A1 in "Sheet1"

Your mapping row would be:
```
123456789 | 987654321 | Sheet1 | A1 | Project Name
```

## 🔧 Available Functions

### Setup Functions
- `setup()` - Creates required sheets
- `quickSetup()` - Complete setup in one go
- `configurationWizard()` - Interactive setup guide
- `validateConfiguration()` - Check your setup

### Mapping Functions
- `createSampleMapping()` - Create example mappings
- `createMappingFromColumns()` - Auto-create mappings from Smartsheet columns
- `validateMappings()` - Check mapping validity
- `exportMappings()` - Export mappings to CSV
- `importMappings()` - Import mappings from CSV

### Sync Functions
- `manualSync()` - Manually sync all mapped cells
- `testIntegration()` - Test the integration
- `getSmartsheetInfo()` - Get Smartsheet sheet information

### Manual Update Button Functions
- `createManualUpdateButtonInSoftwareTimeline()` - Create a manual update button in Software_Timeline sheet
- `removeManualUpdateButtonFromSoftwareTimeline()` - Remove manual update button from Software_Timeline sheet

### Utility Functions
- `clearLogs()` - Clear integration logs
- `getIntegrationStatus()` - Get current status
- `logActivity()` - Log custom activities

## ⚙️ Advanced Configuration

### Time-based Triggers

To automatically sync every 5 minutes:

1. In Apps Script, go to **Triggers** (clock icon)
2. Click **Add Trigger**
3. Configure:
   - **Function**: `manualSync`
   - **Event source**: Time-driven
   - **Type**: Minutes timer
   - **Interval**: Every 5 minutes

### Webhook Security

For additional security, you can:

1. Set a webhook secret in the CONFIG
2. Implement webhook signature verification
3. Use HTTPS URLs only

### Error Handling

The integration includes comprehensive error handling:

- All errors are logged to the "IntegrationLog" sheet
- Failed updates are retried automatically
- Detailed error messages help with troubleshooting

## 🐛 Troubleshooting

### Common Issues

1. **"Mapping sheet not found"**
   - Run the `setup()` function

2. **"Sheet not found"**
   - Verify the Google Sheet name in your mappings

3. **"Failed to get Smartsheet data"**
   - Check your access token and sheet ID
   - Verify the token has correct permissions

4. **Webhook not working**
   - Verify the web app URL and permissions
   - Check the webhook configuration in Smartsheet

### Testing Steps

1. Run `testIntegration()` to verify API connections
2. Run `manualSync()` to test the mapping logic
3. Make a test change in Smartsheet and check the logs
4. Use `validateConfiguration()` for comprehensive checks
5. Test the manual update button by clicking it and running `manualSync()`
6. Verify that manual updates work independently of webhooks

### Getting Help

1. Check the "IntegrationLog" sheet for error details
2. Verify all configuration values are correct
3. Test with the provided test functions
4. Check Smartsheet API documentation for any changes

## 🔒 Security Considerations

- Keep your Smartsheet access token secure
- Use webhook secrets for additional security
- Regularly rotate access tokens
- Monitor the integration logs for suspicious activity
- Use HTTPS URLs for webhooks

## 📊 Monitoring and Maintenance

### Regular Tasks

1. **Monitor Logs**: Check the "IntegrationLog" sheet regularly
2. **Validate Mappings**: Run `validateMappings()` periodically
3. **Test Integration**: Run `testIntegration()` after any changes
4. **Update Mappings**: Keep cell mappings up to date

### Performance Optimization

- Limit the number of mapped cells to what you actually need
- Use batch updates for multiple cells
- Set appropriate trigger intervals for time-based syncs

## 🎯 Best Practices

1. **Start Small**: Begin with a few critical cells
2. **Test Thoroughly**: Always test before going live
3. **Document Mappings**: Use descriptions in the mapping sheet
4. **Monitor Performance**: Watch for any performance issues
5. **Backup Mappings**: Export mappings regularly
6. **Version Control**: Keep track of configuration changes

## 📞 Support

For additional help:

1. Check the "IntegrationLog" sheet for detailed error messages
2. Use the built-in validation and testing functions
3. Refer to Smartsheet API documentation
4. Check Google Apps Script documentation

---

**Note**: This integration requires appropriate permissions in both Smartsheet and Google Sheets. Make sure you have the necessary access rights to both systems.
