# Manual Update Button Guide

## 🚀 **Quick Start**

The manual update button gives you instant control over when to sync data from Smartsheet to Google Sheets.

## 🔘 **What You Get**

- **Real Clickable Button**: Professional-looking button with rounded corners and borders
- **Automatic Function**: Clicking the button automatically runs `manualSync()`
- **Visual Appeal**: Blue button with proper styling and hover effects
- **Instructions**: Clear guidance below the button
- **Targeted Access**: Available specifically in the Software_Timeline sheet
- **Instant Control**: Update when you want, not just when webhooks fire

## ⚡ **How to Use**

### **Method 1: Click the Button (Easiest)**
1. **Click the blue button** in the Software_Timeline sheet
2. **That's it!** The `manualSync()` function runs automatically
3. **Check results** in the IntegrationLog sheet

### **Method 2: Direct Function Call**
```javascript
// Sync all mapped cells from Smartsheet
manualSync();
```

## 🛠️ **Button Management Functions**

### **Create Buttons**
```javascript
// Create button specifically in Software_Timeline sheet
createManualUpdateButtonInSoftwareTimeline();
```

### **Remove Buttons**
```javascript
// Remove button specifically from Software_Timeline sheet
removeManualUpdateButtonFromSoftwareTimeline();
```

### **Check Button Status**
```javascript
// See if buttons exist
getIntegrationStatus();

// Test clickable button functionality
testClickableButton();
```

## ⚙️ **Configuration Options**

### **Enable/Disable Buttons**
```javascript
// In your CONFIG object
MANUAL_UPDATE_BUTTON_ENABLED: true, // Set to false to disable
```

### **Customize Button Position**
```javascript
MANUAL_UPDATE_BUTTON_POSITION: 'A1', // Change from A1 to any cell
```

### **Customize Button Appearance**
```javascript
MANUAL_UPDATE_BUTTON_STYLE: {
  backgroundColor: '#4285f4',  // Blue background
  fontColor: 'white',          // White text
  fontSize: 14,                // Font size
  fontWeight: 'bold'           // Bold text
}
```

## 🎯 **Common Use Cases**

### **Testing Your Setup**
```javascript
// 1. Create button in Software_Timeline sheet
createManualUpdateButtonInSoftwareTimeline();

// 2. Test the clickable button
testClickableButton();

// 3. Click the button to test automatic sync
// 4. Check results
getIntegrationStatus();
```

### **Scheduled Updates**
```javascript
// Set up a time-based trigger in Apps Script
// Function: manualSync
// Event: Time-driven
// Type: Minutes timer
// Interval: Every 5 minutes
```

### **On-Demand Updates**
```javascript
// Update specific sheets when needed
manualSync();

// Or update specific mappings
// (This will update all mapped cells)
```

## 🔍 **Troubleshooting**

### **Button Not Appearing**
```javascript
// Check if buttons are enabled
console.log('Buttons enabled:', CONFIG.MANUAL_UPDATE_BUTTON_ENABLED);

// Manually create button
createManualUpdateButton();
```

### **Button Not Working**
```javascript
// Check if manualSync function exists
try {
  manualSync();
} catch (error) {
  console.error('Manual sync failed:', error);
}

// Test the clickable button functionality
testClickableButton();

// Check if button is properly assigned
const sheet = SpreadsheetApp.getActiveSheet();
const drawings = sheet.getDrawings();
const button = drawings.find(d => d.getOnAction() === 'manualSync');
console.log('Button script assigned:', !!button);
```

### **Button in Wrong Position**
```javascript
// Remove existing button
removeManualUpdateButton();

// Update CONFIG position
CONFIG.MANUAL_UPDATE_BUTTON_POSITION = 'B1';

// Create new button
createManualUpdateButton();
```

## 📊 **Monitoring Button Usage**

### **Check Button Activity**
```javascript
// View recent manual sync activity
// Check the IntegrationLog sheet for entries like:
// "Manual sync completed" or "Manual sync failed"
```

### **Performance Monitoring**
```javascript
// Check sync performance
getIntegrationStatus();

// Look for processing times in logs
// Manual syncs should complete in under 10 seconds
```

## 🎨 **Customization Examples**

### **Different Button Colors**
```javascript
// Green button for success
backgroundColor: '#34a853'

// Red button for warnings
backgroundColor: '#ea4335'

// Orange button for info
backgroundColor: '#fbbc04'
```

### **Different Button Text**
```javascript
// Custom button text
sheet.getRange('A1').setValue('🔄 SYNC NOW');

// Or use emojis
sheet.getRange('A1').setValue('📊 UPDATE DATA');
```

### **Multiple Buttons**
```javascript
// Create buttons in different positions
createManualUpdateButton(); // Creates in A1

// Manually create another button
sheet.getRange('D1').setValue('🔄 QUICK SYNC');
sheet.getRange('D1').setBackground('#34a853');
```

## 🚀 **Advanced Features**

### **Button with Custom Script**
```javascript
// Create a button that runs a specific function
createClickableManualUpdateButton();

// This assigns the manualSync function to the button
// Users can click the button directly
```

### **Conditional Button Display**
```javascript
// Show button only when needed
if (needsUpdate) {
  createManualUpdateButton();
} else {
  removeManualUpdateButton();
}
```

### **Button with Status**
```javascript
// Update button text based on status
if (lastSyncSuccessful) {
  sheet.getRange('A1').setValue('✅ SYNCED');
  sheet.getRange('A1').setBackground('#34a853');
} else {
  sheet.getRange('A1').setValue('❌ SYNC FAILED');
  sheet.getRange('A1').setBackground('#ea4335');
}
```

## 📋 **Best Practices**

1. **Keep Buttons Visible**: Place in A1 for easy access
2. **Use Clear Labels**: Make button purpose obvious
3. **Provide Instructions**: Always include guidance below button
4. **Monitor Usage**: Check logs for button activity
5. **Test Regularly**: Ensure manual sync works as expected
6. **Backup Mappings**: Export mappings before major changes

## 🎉 **Success Indicators**

Your manual update button is working correctly when:

✅ **Button appears** in cell A1 with blue background
✅ **Instructions are clear** below the button
✅ **manualSync() runs** without errors
✅ **Data updates** in Google Sheets
✅ **Logs show success** in IntegrationLog sheet
✅ **Timestamps update** automatically

---

*For additional help, run `getIntegrationStatus()` or check the IntegrationLog sheet.*
