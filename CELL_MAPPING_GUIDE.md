# Cell Mapping Guide

## 📍 **Where to Do Cell Mapping**

Cell mapping is done in a dedicated sheet called **`CellMapping`** within your Google Spreadsheet. This sheet is automatically created when you run the `setup()` function.

## 🏗️ **CellMapping Sheet Structure**

The `CellMapping` sheet has 5 columns:

| Column A | Column B | Column C | Column D | Column E |
|----------|----------|----------|----------|----------|
| **SmartsheetColumnId** | **SmartsheetRowId** | **GoogleSheetName** | **GoogleSheetCell** | **Description** |
| The Smartsheet column ID | The Smartsheet row ID | Your Google Sheet name | Cell reference (e.g., A1) | Human-readable description |

## 🚀 **Quick Setup Methods**

### **Method 1: Automatic Setup (Recommended)**

```javascript
// Run this to create the CellMapping sheet and set up everything
setup();

// Create sample mappings automatically
createSampleMapping();
```

### **Method 2: Easy Mapping with Column Titles**

```javascript
// Create mapping using column title and row number (easier than finding IDs)
createMappingFromTitleAndRow("Project Name", 1, "Sheet1", "A1", "Project Name");
createMappingFromTitleAndRow("Status", 1, "Sheet1", "B1", "Project Status");
createMappingFromTitleAndRow("Due Date", 1, "Sheet1", "C1", "Project Due Date");
```

### **Method 3: Multiple Mappings at Once**

```javascript
// Create multiple mappings in one call
createMultipleMappings([
  { columnTitle: "Project Name", rowNumber: 1, sheetName: "Sheet1", cellRange: "A1", description: "Project Name" },
  { columnTitle: "Status", rowNumber: 1, sheetName: "Sheet1", cellRange: "B1", description: "Project Status" },
  { columnTitle: "Due Date", rowNumber: 1, sheetName: "Sheet1", cellRange: "C1", description: "Project Due Date" }
]);
```

## 🔍 **Finding Smartsheet IDs**

### **Option 1: Use Helper Functions (Easiest)**

```javascript
// Get all column information
getSmartsheetColumnInfo();

// Get all row information  
getSmartsheetRowInfo();

// Find specific column ID by title
findColumnIdByTitle("Project Name");

// Find specific row ID by row number
findRowIdByNumber(1);
```

### **Option 2: Manual ID Discovery**

1. **For Column IDs**: Run `getSmartsheetColumnInfo()` - this creates a `ColumnInfo` sheet with all column details
2. **For Row IDs**: Run `getSmartsheetRowInfo()` - this creates a `RowInfo` sheet with all row details

## 📝 **Manual Cell Mapping**

If you prefer to manually create mappings, here's how to fill out the `CellMapping` sheet:

### **Step 1: Get Your Smartsheet IDs**

```javascript
// Run these to get ID information
getSmartsheetColumnInfo();
getSmartsheetRowInfo();
```

### **Step 2: Fill the CellMapping Sheet**

| SmartsheetColumnId | SmartsheetRowId | GoogleSheetName | GoogleSheetCell | Description |
|-------------------|-----------------|-----------------|-----------------|-------------|
| 123456789 | 987654321 | Sheet1 | A1 | Project Name |
| 123456790 | 987654321 | Sheet1 | B1 | Project Status |
| 123456791 | 987654321 | Sheet1 | C1 | Due Date |

## 🛠️ **Mapping Management Functions**

### **View All Mappings**
```javascript
// Get all current mappings
getAllMappings();

// Display mappings in console
console.log(getAllMappings());
```

### **Validate Mappings**
```javascript
// Check if mappings are valid
validateMappings();
```

### **Export/Import Mappings**
```javascript
// Export mappings to CSV
exportMappings();

// Import mappings from CSV (you'll need to provide the CSV content)
importMappings(csvContent);
```

### **Clear Mappings**
```javascript
// Clear all mappings (be careful!)
const mappingSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('CellMapping');
if (mappingSheet) {
  const lastRow = mappingSheet.getLastRow();
  if (lastRow > 1) {
    mappingSheet.getRange(2, 1, lastRow - 1, 5).clear();
  }
}
```

## 📋 **Step-by-Step Setup Example**

### **Complete Setup Process**

```javascript
// 1. Initial setup
setup();

// 2. Get Smartsheet information
getSmartsheetColumnInfo();
getSmartsheetRowInfo();

// 3. Create mappings (choose one method)

// Method A: Automatic sample mappings
createSampleMapping();

// Method B: Specific mappings using titles
createMappingFromTitleAndRow("Project Name", 1, "Sheet1", "A1", "Project Name");
createMappingFromTitleAndRow("Status", 1, "Sheet1", "B1", "Project Status");

// Method C: Multiple mappings
createMultipleMappings([
  { columnTitle: "Project Name", rowNumber: 1, sheetName: "Sheet1", cellRange: "A1", description: "Project Name" },
  { columnTitle: "Status", rowNumber: 1, sheetName: "Sheet1", cellRange: "B1", description: "Project Status" }
]);

// 4. Validate mappings
validateMappings();

// 5. Test the integration
testIntegration();
```

## 🎯 **Common Mapping Scenarios**

### **Scenario 1: Single Row Mapping**
Map the first row of your Smartsheet to specific cells in Google Sheets:

```javascript
createMappingFromTitleAndRow("Project Name", 1, "Sheet1", "A1", "Project Name");
createMappingFromTitleAndRow("Status", 1, "Sheet1", "B1", "Project Status");
createMappingFromTitleAndRow("Due Date", 1, "Sheet1", "C1", "Due Date");
```

### **Scenario 2: Multiple Rows Mapping**
Map different rows to different sheets:

```javascript
// Row 1 to Sheet1
createMappingFromTitleAndRow("Project Name", 1, "Sheet1", "A1", "Project Name");

// Row 2 to Sheet2  
createMappingFromTitleAndRow("Project Name", 2, "Sheet2", "A1", "Project Name");

// Row 3 to Summary sheet
createMappingFromTitleAndRow("Project Name", 3, "Summary", "A1", "Project Name");
```

### **Scenario 3: Cross-Sheet Mapping**
Map one Smartsheet cell to multiple Google Sheet locations:

```javascript
// Same cell to multiple locations
createMappingFromTitleAndRow("Project Name", 1, "Sheet1", "A1", "Project Name");
createMappingFromTitleAndRow("Project Name", 1, "Summary", "B1", "Project Name");
createMappingFromTitleAndRow("Project Name", 1, "Dashboard", "C1", "Project Name");
```

## 🔧 **Troubleshooting Mapping Issues**

### **Issue: "Mapping not found"**
**Solution**: Check if mappings exist
```javascript
const mappings = getAllMappings();
console.log('Current mappings:', mappings);
```

### **Issue: "Column not found"**
**Solution**: Verify column exists
```javascript
getSmartsheetColumnInfo(); // Check ColumnInfo sheet
findColumnIdByTitle("Your Column Title");
```

### **Issue: "Row not found"**
**Solution**: Verify row exists
```javascript
getSmartsheetRowInfo(); // Check RowInfo sheet
findRowIdByNumber(1); // Replace 1 with your row number
```

### **Issue: "Google Sheet cell invalid"**
**Solution**: Check cell reference format
- Use format: `A1`, `B2`, `C3`, etc.
- Don't use: `A1:B2` (ranges not supported)
- Don't use: `Sheet1!A1` (sheet name is separate column)

## 📊 **Mapping Best Practices**

1. **Use Descriptive Names**: Fill the Description column with meaningful names
2. **Test Incrementally**: Create a few mappings and test before adding more
3. **Backup Mappings**: Export mappings regularly using `exportMappings()`
4. **Validate Regularly**: Run `validateMappings()` to check for issues
5. **Use Helper Functions**: Prefer `createMappingFromTitleAndRow()` over manual ID entry

## 🎉 **Success Indicators**

Your mappings are working correctly when:

✅ **CellMapping sheet exists** with proper headers
✅ **Mappings are populated** with valid IDs and cell references
✅ **Validation passes** when running `validateMappings()`
✅ **Test succeeds** when running `testIntegration()`
✅ **Cells update** in Google Sheets when Smartsheet changes

---

*For additional help, run `getIntegrationStatus()` to check your overall setup health.*
