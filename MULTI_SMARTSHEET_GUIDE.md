# Multiple Smartsheet Integration Guide

This guide explains how to set up and use multiple Smartsheet sources with your Google Sheets integration.

## 🎯 Overview

The integration now supports mapping data from multiple Smartsheets to different sheets or cells within your Google Spreadsheet. This allows you to:

- **Consolidate data** from multiple Smartsheets into one Google Sheet
- **Organize data** by source (e.g., different projects, teams, or departments)
- **Maintain separation** between different Smartsheet sources
- **Scale your integration** as your organization grows

## ⚙️ Configuration

### 1. Enable Multi-Smartsheet Support

In your `Code.gs` file, ensure the following configuration:

```javascript
const CONFIG = {
  // Enable multi-Smartsheet support
  MULTI_SMARTSHEET_ENABLED: true,
  
  // Configure your Smartsheet sources
  SMARTSHEET_SOURCES: {
    'primary': {
      id: 'YOUR_PRIMARY_SMARTSHEET_ID',
      name: 'Primary Smartsheet',
      description: 'Main project tracking sheet'
    },
    'timeline': {
      id: 'YOUR_TIMELINE_SMARTSHEET_ID',
      name: 'Software Timeline',
      description: 'Software development timeline'
    },
    'tasks': {
      id: 'YOUR_TASKS_SMARTSHEET_ID',
      name: 'Task Management',
      description: 'Task tracking and management'
    }
    // Add more sources as needed
  }
};
```

### 2. Setup Enhanced Mapping Structure

Run the `setup()` function to create the enhanced mapping sheet with support for multiple sources:

```javascript
function setup() {
  // This will create the enhanced mapping structure
  // with a "SmartsheetSource" column
}
```

## 📊 Mapping Structure

### Enhanced Mapping Sheet

The mapping sheet now includes a `SmartsheetSource` column:

| SmartsheetSource | SmartsheetColumnId | SmartsheetRowId | GoogleSheetName | GoogleSheetCell | Description |
|------------------|-------------------|-----------------|-----------------|-----------------|-------------|
| primary | 123456789 | 987654321 | ProjectTracker | A1 | Primary project status |
| timeline | 234567890 | 876543210 | SoftwareTimeline | B1 | Development timeline |
| tasks | 345678901 | 765432109 | TaskManager | C1 | Task completion status |

### Legacy Support

The integration maintains backward compatibility with existing single-Smartsheet setups. If `MULTI_SMARTSHEET_ENABLED` is `false`, it will use the legacy mapping structure.

## 🔧 Setup Functions

### 1. Get All Smartsheet Sources

```javascript
function getAllSmartsheetSources()
```

Returns information about all configured Smartsheet sources:

```javascript
{
  enabled: true,
  sources: {
    primary: {
      id: '123456789',
      name: 'Primary Smartsheet',
      description: 'Main project tracking sheet',
      status: 'configured'
    },
    timeline: {
      id: '234567890',
      name: 'Software Timeline',
      description: 'Software development timeline',
      status: 'configured'
    }
  }
}
```

### 2. Get Smartsheet Information

```javascript
function getSmartsheetInfo(smartsheetSource = 'primary')
```

Get detailed information about a specific Smartsheet source:

```javascript
{
  sheetName: 'Software Timeline',
  columns: [
    { id: 123456789, title: 'Task Name', type: 'TEXT_NUMBER' },
    { id: 234567890, title: 'Status', type: 'PICKLIST' }
  ],
  rows: [
    { id: 987654321, rowNumber: 1 },
    { id: 876543210, rowNumber: 2 }
  ],
  smartsheetSource: 'timeline',
  smartsheetId: '234567890'
}
```

### 3. Create Mappings for a Source

```javascript
function createMappingsForSource(smartsheetSource, googleSheetName, startCell = 'A1')
```

Automatically create mappings for all columns in the first row of a Smartsheet source:

```javascript
// Create mappings for timeline source to Software_Timeline sheet
createMappingsForSource('timeline', 'Software_Timeline', 'A1');

// Create mappings for tasks source to TaskManager sheet
createMappingsForSource('tasks', 'TaskManager', 'B1');
```

## 🔄 Manual Sync Functions

### 1. Sync All Sources

```javascript
function manualSync()
```

Syncs data from all configured Smartsheet sources.

### 2. Sync Specific Source

```javascript
function manualSync(smartsheetSource)
```

Syncs data from a specific Smartsheet source:

```javascript
// Sync only the timeline source
manualSync('timeline');

// Sync only the tasks source
manualSync('tasks');
```

## 📝 Step-by-Step Setup

### Step 1: Configure Your Sources

1. **Update CONFIG** in `Code.gs`:
   ```javascript
   MULTI_SMARTSHEET_ENABLED: true,
   SMARTSHEET_SOURCES: {
     'primary': {
       id: 'YOUR_PRIMARY_SHEET_ID',
       name: 'Primary Project',
       description: 'Main project tracking'
     },
     'timeline': {
       id: 'YOUR_TIMELINE_SHEET_ID',
       name: 'Software Timeline',
       description: 'Development timeline'
     }
   }
   ```

2. **Run setup()** to create the enhanced mapping structure

### Step 2: Create Mappings

1. **Get Smartsheet information**:
   ```javascript
   getSmartsheetInfo('timeline')
   ```

2. **Create automatic mappings**:
   ```javascript
   createMappingsForSource('timeline', 'Software_Timeline', 'A1')
   createMappingsForSource('primary', 'ProjectTracker', 'B1')
   ```

3. **Verify mappings** in the `CellMapping` sheet

### Step 3: Test the Integration

1. **Test manual sync**:
   ```javascript
   manualSync('timeline')  // Test specific source
   manualSync()           // Test all sources
   ```

2. **Check logs** in the `IntegrationLog` sheet

## 🌐 Webhook Configuration

### Multiple Webhooks

For multiple Smartsheet sources, you'll need to configure webhooks for each source:

1. **Primary Smartsheet**: Configure webhook to your Apps Script web app URL
2. **Timeline Smartsheet**: Configure webhook to the same Apps Script web app URL
3. **Tasks Smartsheet**: Configure webhook to the same Apps Script web app URL

The integration automatically identifies the source based on the `sheetId` in the webhook payload.

### Webhook Payload Example

```json
{
  "objectType": "cell",
  "eventType": "update",
  "sheetId": "234567890",  // This identifies the source
  "object": {
    "objectId": "cell_id",
    "columnId": "123456789",
    "rowId": "987654321",
    "value": "Updated Value"
  }
}
```

## 🔍 Troubleshooting

### Common Issues

1. **"Invalid Smartsheet source" error**:
   - Check that the source key exists in `CONFIG.SMARTSHEET_SOURCES`
   - Verify the source ID is correct

2. **"Enhanced mapping structure not found" error**:
   - Run `setup()` to create the enhanced mapping structure
   - Check that `MULTI_SMARTSHEET_ENABLED` is `true`

3. **Webhook not identifying source**:
   - Verify the `sheetId` in webhook payload matches a configured source
   - Check that the source ID in CONFIG is correct

### Debugging Functions

```javascript
// Check all configured sources
getAllSmartsheetSources()

// Test specific source connectivity
getSmartsheetInfo('timeline')

// Check mapping structure
getAllMappings()
```

## 📈 Best Practices

### 1. Source Naming

Use descriptive, lowercase source names:
- ✅ `primary`, `timeline`, `tasks`, `budget`
- ❌ `Primary`, `TIMELINE`, `Task_Management`

### 2. Organization

- **Group related sources** in your Google Sheet
- **Use consistent naming** for Google Sheet tabs
- **Document your mappings** in the Description column

### 3. Performance

- **Limit the number of sources** to what you actually need
- **Use specific source sync** when possible instead of syncing all
- **Monitor log entries** for performance issues

### 4. Security

- **Use the same access token** for all sources (if they're in the same account)
- **Verify webhook signatures** if enabled
- **Regularly review mappings** for security

## 🔄 Migration from Single Source

If you're upgrading from a single Smartsheet setup:

1. **Backup your current mappings**
2. **Enable multi-Smartsheet support** in CONFIG
3. **Run setup()** to create enhanced structure
4. **Migrate existing mappings** to include source information
5. **Test thoroughly** before going live

## 📞 Support

For issues with multiple Smartsheet integration:

1. **Check the logs** in `IntegrationLog` sheet
2. **Verify configuration** in CONFIG
3. **Test individual sources** using `getSmartsheetInfo()`
4. **Review webhook setup** for each source

---

**Note**: This feature requires the enhanced mapping structure. If you're using the legacy single-Smartsheet setup, run `setup()` to upgrade your mapping structure.
