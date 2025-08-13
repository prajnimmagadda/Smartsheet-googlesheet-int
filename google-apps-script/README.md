# Smartsheet to Google Sheets Integration

This Google Apps Script automatically updates Google Sheets cells when corresponding cells change in Smartsheet.

## Features

- **Real-time Updates**: Automatically syncs cell changes from Smartsheet to Google Sheets
- **Flexible Mapping**: Map any Smartsheet cell to any Google Sheets cell
- **Comprehensive Logging**: Track all integration activities
- **Manual Sync**: Trigger manual synchronization when needed
- **Error Handling**: Robust error handling and logging

## Setup Instructions

### 1. Create a New Google Sheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new spreadsheet
3. Note the spreadsheet ID from the URL (the long string between `/d/` and `/edit`)

### 2. Set Up Google Apps Script

1. In your Google Sheet, go to **Extensions** → **Apps Script**
2. Delete the default code and paste the contents of `Code.gs`
3. Save the project with a name like "Smartsheet Integration"

### 3. Configure the Integration

1. In the Apps Script editor, update the `CONFIG` object in the code:
   ```javascript
   const CONFIG = {
     SMARTSHEET_ACCESS_TOKEN: 'YOUR_SMARTSHEET_ACCESS_TOKEN',
     SMARTSHEET_SHEET_ID: 'YOUR_SMARTSHEET_SHEET_ID',
     GOOGLE_SHEET_ID: SpreadsheetApp.getActiveSpreadsheet().getId(),
     WEBHOOK_SECRET: 'YOUR_WEBHOOK_SECRET', // Optional
     MAPPING_SHEET_NAME: 'CellMapping',
     LOG_SHEET_NAME: 'IntegrationLog'
   };
   ```

### 4. Get Smartsheet Access Token

1. Go to [Smartsheet Developer Portal](https://developers.smartsheet.com/)
2. Create a new app or use an existing one
3. Generate an access token with appropriate permissions
4. Copy the access token

### 5. Get Smartsheet Sheet ID

1. Open your Smartsheet
2. The sheet ID is in the URL: `https://app.smartsheet.com/sheets/SHEET_ID_HERE`
3. Copy the sheet ID

### 6. Deploy the Web App

1. In Apps Script, click **Deploy** → **New deployment**
2. Choose **Web app** as the type
3. Set **Execute as**: "Me"
4. Set **Who has access**: "Anyone"
5. Click **Deploy**
6. Copy the web app URL

### 7. Set Up Smartsheet Webhook

1. Go to [Smartsheet Webhooks](https://developers.smartsheet.com/webhooks)
2. Create a new webhook with these settings:
   - **URL**: Your Google Apps Script web app URL
   - **Events**: Select "Cell Updated"
   - **Object Types**: Select "Cell"
   - **Scope**: Select your specific sheet

### 8. Set Up Cell Mappings

1. Run the `setup()` function in Apps Script to create the mapping sheet
2. In the "CellMapping" sheet, add rows with this format:

| SmartsheetColumnId | SmartsheetRowId | GoogleSheetName | GoogleSheetCell | Description |
|-------------------|-----------------|-----------------|-----------------|-------------|
| 123456789 | 987654321 | Sheet1 | A1 | Project Name |
| 123456790 | 987654321 | Sheet1 | B1 | Project Status |

### 9. Test the Integration

1. Run the `testIntegration()` function in Apps Script
2. Check the "IntegrationLog" sheet for results
3. Make a change in Smartsheet and verify it updates in Google Sheets

## Usage

### Automatic Updates

Once set up, any cell changes in Smartsheet will automatically update the corresponding cells in Google Sheets.

### Manual Sync

To manually sync all mapped cells:

1. In Apps Script, run the `manualSync()` function
2. Or set up a time-based trigger to run it automatically

### Setting Up Time-based Triggers

1. In Apps Script, go to **Triggers** (clock icon)
2. Click **Add Trigger**
3. Configure:
   - **Choose which function to run**: `manualSync`
   - **Choose which deployment should run**: Head
   - **Select event source**: Time-driven
   - **Select type of time based trigger**: Minutes timer
   - **Select minute interval**: Every 5 minutes (or your preference)

## Cell Mapping Format

The mapping sheet should have these columns:

- **SmartsheetColumnId**: The column ID from Smartsheet
- **SmartsheetRowId**: The row ID from Smartsheet  
- **GoogleSheetName**: The name of the sheet in Google Sheets
- **GoogleSheetCell**: The cell reference (e.g., A1, B2, etc.)
- **Description**: Optional description of what this cell represents

## Finding Smartsheet IDs

### Column IDs
1. Right-click on a column header in Smartsheet
2. Select "Column Properties"
3. The column ID is shown in the properties dialog

### Row IDs
1. Right-click on a row number in Smartsheet
2. Select "Row Properties"
3. The row ID is shown in the properties dialog

## Troubleshooting

### Check Logs
Always check the "IntegrationLog" sheet for error messages and activity logs.

### Common Issues

1. **"Mapping sheet not found"**: Run the `setup()` function
2. **"Sheet not found"**: Verify the Google Sheet name in your mappings
3. **"Failed to get Smartsheet data"**: Check your access token and sheet ID
4. **Webhook not working**: Verify the web app URL and permissions

### Testing Steps

1. Run `testIntegration()` to verify API connections
2. Run `manualSync()` to test the mapping logic
3. Make a test change in Smartsheet and check the logs

## Security Considerations

- Keep your Smartsheet access token secure
- Use webhook secrets for additional security
- Regularly rotate access tokens
- Monitor the integration logs for suspicious activity

## Support

For issues or questions:
1. Check the "IntegrationLog" sheet for error details
2. Verify all configuration values are correct
3. Test with the provided test functions
4. Check Smartsheet API documentation for any changes
