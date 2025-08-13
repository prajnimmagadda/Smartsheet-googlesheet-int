# Smartsheet ID Guide - How to Get Column and Row IDs

Since the column properties option might be greyed out in the Smartsheet interface, here are several reliable methods to get column and row IDs.

## 🔍 **Method 1: Using the Integration Functions (Recommended)**

The easiest way is to use the built-in functions in the integration:

### **Get All Column Information**
```javascript
// This will create a "ColumnInfo" sheet with all column details
getSmartsheetColumnInfo();
```

### **Get All Row Information**
```javascript
// This will create a "RowInfo" sheet with all row details
getSmartsheetRowInfo();
```

### **Find Specific Column by Title**
```javascript
// Find a column by its title
findColumnIdByTitle("Project Name");
```

### **Find Specific Row by Number**
```javascript
// Find a row by its row number
findRowIdByNumber(1);
```

## 🛠️ **Method 2: Using Smartsheet API Directly**

### **Step 1: Get Your Smartsheet Sheet ID**
1. Open your Smartsheet
2. Look at the URL: `https://app.smartsheet.com/sheets/SHEET_ID_HERE`
3. Copy the sheet ID (the long string of numbers)

### **Step 2: Use API to Get Column Information**
```bash
curl -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
     -H "Content-Type: application/json" \
     "https://api.smartsheet.com/2.0/sheets/SHEET_ID"
```

### **Step 3: Parse the Response**
The API response will include:
```json
{
  "columns": [
    {
      "id": 123456789,
      "title": "Project Name",
      "type": "TEXT_NUMBER"
    },
    {
      "id": 123456790,
      "title": "Status",
      "type": "PICKLIST"
    }
  ],
  "rows": [
    {
      "id": 987654321,
      "rowNumber": 1
    },
    {
      "id": 987654322,
      "rowNumber": 2
    }
  ]
}
```

## 📊 **Method 3: Using the Integration's ColumnInfo Sheet**

After running `getSmartsheetColumnInfo()`, you'll get a sheet like this:

| Column Letter | Column Number | Column Title | Column ID | Column Type |
|---------------|---------------|--------------|-----------|-------------|
| A | 1 | Project Name | 123456789 | TEXT_NUMBER |
| B | 2 | Status | 123456790 | PICKLIST |
| C | 3 | Start Date | 123456791 | DATE |
| D | 4 | End Date | 123456792 | DATE |
| E | 5 | Budget | 123456793 | TEXT_NUMBER |

## 🎯 **Method 4: Easy Mapping Creation**

### **Create Single Mapping**
```javascript
// Create a mapping using column title and row number
createMappingFromTitleAndRow(
  "Project Name",    // Column title
  1,                 // Row number
  "Sheet1",          // Google Sheet name
  "A1",              // Google Sheet cell
  "Project Name from Row 1"  // Description
);
```

### **Create Multiple Mappings**
```javascript
// Create multiple mappings at once
createMultipleMappings([
  {
    columnTitle: "Project Name",
    rowNumber: 1,
    googleSheetName: "Sheet1",
    googleSheetCell: "A1",
    description: "Project Name from Row 1"
  },
  {
    columnTitle: "Status",
    rowNumber: 1,
    googleSheetName: "Sheet1",
    googleSheetCell: "B1",
    description: "Status from Row 1"
  },
  {
    columnTitle: "Budget",
    rowNumber: 1,
    googleSheetName: "Sheet1",
    googleSheetCell: "C1",
    description: "Budget from Row 1"
  }
]);
```

## 🔧 **Method 5: Using Browser Developer Tools**

### **Step 1: Open Developer Tools**
1. Open your Smartsheet in a web browser
2. Press F12 to open Developer Tools
3. Go to the Network tab

### **Step 2: Trigger API Call**
1. Refresh the page or perform an action
2. Look for API calls to `api.smartsheet.com`
3. Find the call that loads your sheet data

### **Step 3: Extract IDs**
1. Click on the API call
2. Go to the Response tab
3. Look for the JSON response containing column and row IDs

## 📋 **Method 6: Using Smartsheet Mobile App**

### **Step 1: Install Smartsheet Mobile App**
1. Download Smartsheet mobile app
2. Log in to your account

### **Step 2: Access Sheet Information**
1. Open your sheet in the mobile app
2. Some mobile interfaces show more detailed information
3. Look for column properties or sheet information

## 🎯 **Quick Start Guide**

### **Step 1: Run Column Info Function**
```javascript
// In Google Apps Script, run this function
getSmartsheetColumnInfo();
```

### **Step 2: Check the ColumnInfo Sheet**
1. Look for the "ColumnInfo" sheet in your Google Sheets
2. Find the column you want to map
3. Copy the Column ID

### **Step 3: Create Your Mapping**
```javascript
// Example: Map "Project Name" column to Google Sheets cell A1
createMappingFromTitleAndRow("Project Name", 1, "Sheet1", "A1", "Project Name");
```

## 🔍 **Troubleshooting**

### **Column Properties Greyed Out**
- **Solution**: Use the API methods above instead
- **Alternative**: Check if you have edit permissions on the sheet

### **Can't Find Column Title**
- **Solution**: Use `getSmartsheetColumnInfo()` to see all available columns
- **Check**: Column titles are case-sensitive

### **Row Numbers Don't Match**
- **Solution**: Use `getSmartsheetRowInfo()` to see actual row numbers
- **Note**: Smartsheet row numbers might differ from visual row numbers

### **API Access Issues**
- **Check**: Your access token has the correct permissions
- **Verify**: The sheet ID is correct
- **Ensure**: Your Smartsheet app has the right scopes

## 📊 **Example Usage**

### **Complete Setup Example**
```javascript
// 1. Get all column and row information
getSmartsheetColumnInfo();
getSmartsheetRowInfo();

// 2. Create mappings for a project tracking sheet
createMultipleMappings([
  {
    columnTitle: "Project Name",
    rowNumber: 1,
    googleSheetName: "ProjectTracker",
    googleSheetCell: "A1",
    description: "Project Name"
  },
  {
    columnTitle: "Status",
    rowNumber: 1,
    googleSheetName: "ProjectTracker",
    googleSheetCell: "B1",
    description: "Project Status"
  },
  {
    columnTitle: "Start Date",
    rowNumber: 1,
    googleSheetName: "ProjectTracker",
    googleSheetCell: "C1",
    description: "Project Start Date"
  },
  {
    columnTitle: "Budget",
    rowNumber: 1,
    googleSheetName: "ProjectTracker",
    googleSheetCell: "D1",
    description: "Project Budget"
  }
]);

// 3. Test the integration
testIntegration();
```

## 🎯 **Best Practices**

1. **Always use the API methods** instead of trying to find IDs manually
2. **Run `getSmartsheetColumnInfo()` first** to see all available columns
3. **Use descriptive names** in your mapping descriptions
4. **Test your mappings** with `testIntegration()` before going live
5. **Keep your ColumnInfo sheet** for future reference

## 🆘 **Need Help?**

If you're still having trouble:

1. **Run the diagnostic functions**:
   ```javascript
   getSmartsheetColumnInfo();
   getSmartsheetRowInfo();
   ```

2. **Check the logs** in the "IntegrationLog" sheet

3. **Verify your configuration**:
   ```javascript
   validateConfiguration();
   ```

4. **Test the connection**:
   ```javascript
   testIntegration();
   ```

---

**Note**: The API methods are the most reliable way to get column and row IDs, as they work regardless of your Smartsheet interface permissions.
