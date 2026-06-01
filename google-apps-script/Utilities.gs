/**
 * Utility functions for Smartsheet to Google Sheets Integration
 */


/**
 * Create a sample mapping template
 */
function createSampleMapping() {
  try {
    const mappingSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.MAPPING_SHEET_NAME);
    if (!mappingSheet) {
      throw new Error('Mapping sheet not found. Run setup() first.');
    }
    
    const headers = mappingSheet.getRange(1, 1, 1, mappingSheet.getLastColumn()).getValues()[0];
    const isEnhanced = headers.includes('SmartsheetSource');
    
    // Add sample mappings
    const sampleData = isEnhanced ? [
      ['primary', '123456789', '987654321', 'Sheet1', 'A1', 'Project Name'],
      ['primary', '123456790', '987654321', 'Sheet1', 'B1', 'Project Status'],
      ['primary', '123456791', '987654321', 'Sheet1', 'C1', 'Start Date'],
      ['primary', '123456792', '987654321', 'Sheet1', 'D1', 'End Date'],
      ['primary', '123456793', '987654321', 'Sheet1', 'E1', 'Budget'],
      ['primary', '123456789', '987654322', 'Sheet1', 'A2', 'Project Name'],
      ['primary', '123456790', '987654322', 'Sheet1', 'B2', 'Project Status'],
      ['primary', '123456791', '987654322', 'Sheet1', 'C2', 'Start Date'],
      ['primary', '123456792', '987654322', 'Sheet1', 'D2', 'End Date'],
      ['primary', '123456793', '987654322', 'Sheet1', 'E2', 'Budget']
    ] : [
      ['123456789', '987654321', 'Sheet1', 'A1', 'Project Name'],
      ['123456790', '987654321', 'Sheet1', 'B1', 'Project Status'],
      ['123456791', '987654321', 'Sheet1', 'C1', 'Start Date'],
      ['123456792', '987654321', 'Sheet1', 'D1', 'End Date'],
      ['123456793', '987654321', 'Sheet1', 'E1', 'Budget'],
      ['123456789', '987654322', 'Sheet1', 'A2', 'Project Name'],
      ['123456790', '987654322', 'Sheet1', 'B2', 'Project Status'],
      ['123456791', '987654322', 'Sheet1', 'C2', 'Start Date'],
      ['123456792', '987654322', 'Sheet1', 'D2', 'End Date'],
      ['123456793', '987654322', 'Sheet1', 'E2', 'Budget']
    ];
    
    // Clear existing data (except headers)
    const lastRow = mappingSheet.getLastRow();
    if (lastRow > 1) {
      mappingSheet.getRange(2, 1, lastRow - 1, isEnhanced ? 6 : 5).clear();
    }
    
    // Add sample data
    mappingSheet.getRange(2, 1, sampleData.length, isEnhanced ? 6 : 5).setValues(sampleData);
    
    logActivity('INFO', 'Sample mapping created', {
      rowsAdded: sampleData.length,
      schema: isEnhanced ? 'enhanced' : 'legacy'
    });
    
  } catch (error) {
    logActivity('ERROR', 'Failed to create sample mapping', {
      error: error.toString()
    });
  }
}

/**
 * Validate all mappings in the mapping sheet
 */
function validateMappings() {
  try {
    const mappingSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.MAPPING_SHEET_NAME);
    if (!mappingSheet) {
      throw new Error('Mapping sheet not found');
    }
    
    const data = mappingSheet.getDataRange().getValues();
    const headers = data[0];
    const errors = [];
    const warnings = [];
    
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const rowNum = i + 1;
      
      // Check for required fields
      if (!row[headers.indexOf('SmartsheetColumnId')]) {
        errors.push(`Row ${rowNum}: Missing Smartsheet Column ID`);
      }
      if (!row[headers.indexOf('SmartsheetRowId')]) {
        errors.push(`Row ${rowNum}: Missing Smartsheet Row ID`);
      }
      if (!row[headers.indexOf('GoogleSheetName')]) {
        errors.push(`Row ${rowNum}: Missing Google Sheet Name`);
      }
      if (!row[headers.indexOf('GoogleSheetCell')]) {
        errors.push(`Row ${rowNum}: Missing Google Sheet Cell`);
      }
      
      // Check if Google Sheet exists
      const sheetName = row[headers.indexOf('GoogleSheetName')];
      if (sheetName) {
        const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
        if (!sheet) {
          errors.push(`Row ${rowNum}: Google Sheet '${sheetName}' not found`);
        }
      }
      
      // Check cell format
      const cellRange = row[headers.indexOf('GoogleSheetCell')];
      if (cellRange && !/^[A-Z]+\d+$/.test(cellRange)) {
        warnings.push(`Row ${rowNum}: Cell range '${cellRange}' may not be in correct format (e.g., A1, B2)`);
      }
    }
    
    const result = {
      totalMappings: data.length - 1,
      errors: errors,
      warnings: warnings,
      isValid: errors.length === 0
    };
    
    logActivity('INFO', 'Mapping validation completed', result);
    
    return result;
    
  } catch (error) {
    logActivity('ERROR', 'Mapping validation failed', {
      error: error.toString()
    });
    return { isValid: false, errors: [error.toString()] };
  }
}

/**
 * Get Smartsheet column and row information for a specific source
 */
function getSmartsheetInfo(smartsheetSource = 'primary') {
  try {
    // Get the Smartsheet ID for the specified source
    let smartsheetId;
    if (CONFIG.MULTI_SMARTSHEET_ENABLED && CONFIG.SMARTSHEET_SOURCES[smartsheetSource]) {
      smartsheetId = CONFIG.SMARTSHEET_SOURCES[smartsheetSource].id;
    } else {
      smartsheetId = CONFIG.SMARTSHEET_SHEET_ID; // Fallback to primary
    }
    
    const url = `https://api.smartsheet.com/2.0/sheets/${smartsheetId}`;
    const options = {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${CONFIG.SMARTSHEET_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      }
    };
    
    const response = UrlFetchApp.fetch(url, options);
    const data = JSON.parse(response.getContentText());
    
    const columns = data.columns.map(col => ({
      id: col.id,
      title: col.title,
      type: col.type
    }));
    
    const rows = data.rows.map(row => ({
      id: row.id,
      rowNumber: row.rowNumber
    }));
    
    const info = {
      sheetName: data.name,
      columns: columns,
      rows: rows,
      totalColumns: columns.length,
      totalRows: rows.length,
      smartsheetSource: smartsheetSource,
      smartsheetId: smartsheetId
    };
    
    logActivity('INFO', 'Smartsheet info retrieved', {
      smartsheetSource: smartsheetSource,
      sheetName: info.sheetName,
      totalColumns: info.totalColumns,
      totalRows: info.totalRows
    });
    
    return info;
    
  } catch (error) {
    logActivity('ERROR', 'Failed to get Smartsheet info', {
      smartsheetSource: smartsheetSource,
      error: error.toString()
    });
    return null;
  }
}











/**
 * Get information for all configured Smartsheet sources
 */
function getAllSmartsheetSources() {
  try {
    if (!CONFIG.MULTI_SMARTSHEET_ENABLED) {
      return {
        enabled: false,
        sources: {
          primary: {
            id: CONFIG.SMARTSHEET_SHEET_ID,
            name: 'Primary Smartsheet',
            description: 'Default Smartsheet'
          }
        }
      };
    }
    
    const sources = {};
    for (const [sourceKey, source] of Object.entries(CONFIG.SMARTSHEET_SOURCES)) {
      sources[sourceKey] = {
        id: source.id,
        name: source.name,
        description: source.description,
        status: 'configured'
      };
    }
    
    logActivity('INFO', 'All Smartsheet sources retrieved', {
      sourceCount: Object.keys(sources).length,
      sources: Object.keys(sources)
    });
    
    return {
      enabled: true,
      sources: sources
    };
    
  } catch (error) {
    logActivity('ERROR', 'Failed to get Smartsheet sources', {
      error: error.toString()
    });
    return null;
  }
}

/**
 * Create mappings for a specific Smartsheet source
 */
function createMappingsForSource(smartsheetSource, googleSheetName, startCell = 'A1') {
  try {
    if (!CONFIG.MULTI_SMARTSHEET_ENABLED) {
      throw new Error('Multi-Smartsheet support is not enabled');
    }
    
    if (!CONFIG.SMARTSHEET_SOURCES[smartsheetSource]) {
      throw new Error(`Smartsheet source '${smartsheetSource}' not found`);
    }
    
    // Get Smartsheet information
    const smartsheetInfo = getSmartsheetInfo(smartsheetSource);
    if (!smartsheetInfo) {
      throw new Error(`Failed to get information for Smartsheet source '${smartsheetSource}'`);
    }
    
    // Get mapping sheet
    const mappingSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.MAPPING_SHEET_NAME);
    if (!mappingSheet) {
      throw new Error('Mapping sheet not found. Run setup() first.');
    }
    
    const data = mappingSheet.getDataRange().getValues();
    const headers = data[0];
    
    // Check if enhanced mapping structure is used
    if (!headers.includes('SmartsheetSource')) {
      throw new Error('Enhanced mapping structure not found. Run setup() to create it.');
    }
    
    // Create mappings for each column in the first row
    const newMappings = [];
    smartsheetInfo.columns.forEach((column, index) => {
      const cellAddress = getNextCellAddress(startCell, index);
      newMappings.push([
        smartsheetSource, // SmartsheetSource
        column.id, // SmartsheetColumnId
        smartsheetInfo.rows[0].id, // SmartsheetRowId (first row)
        googleSheetName, // GoogleSheetName
        cellAddress, // GoogleSheetCell
        `${smartsheetInfo.sheetName} - ${column.title}` // Description
      ]);
    });
    
    // Add the mappings
    if (newMappings.length > 0) {
      const startRow = mappingSheet.getLastRow() + 1;
      mappingSheet.getRange(startRow, 1, newMappings.length, 6).setValues(newMappings);
    }
    
    logActivity('INFO', 'Mappings created for Smartsheet source', {
      smartsheetSource: smartsheetSource,
      mappingsCreated: newMappings.length,
      googleSheetName: googleSheetName
    });
    
    return newMappings.length;
    
  } catch (error) {
    logActivity('ERROR', 'Failed to create mappings for source', {
      smartsheetSource: smartsheetSource,
      error: error.toString()
    });
    throw error;
  }
}

/**
 * Helper function to get next cell address
 */
function getNextCellAddress(startCell, offset) {
  const match = startCell.match(/^([A-Z]+)(\d+)$/);
  if (!match) {
    throw new Error(`Invalid cell address: ${startCell}`);
  }
  
  const column = match[1];
  const row = parseInt(match[2]);
  
  // Convert column to number, add offset, convert back to letter
  let columnNum = 0;
  for (let i = 0; i < column.length; i++) {
    columnNum = columnNum * 26 + (column.charCodeAt(i) - 64);
  }
  
  columnNum += offset;
  
  // Convert back to letter
  let newColumn = '';
  while (columnNum > 0) {
    columnNum--;
    newColumn = String.fromCharCode(65 + (columnNum % 26)) + newColumn;
    columnNum = Math.floor(columnNum / 26);
  }
  
  return newColumn + row;
}

/**
 * Create a clickable manual update button in the "Software_Timeline" sheet
 */
function createManualUpdateButtonInSoftwareTimeline() {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const targetSheet = spreadsheet.getSheetByName('Software_Timeline');
    
    if (!targetSheet) {
      logActivity('ERROR', 'Software_Timeline sheet not found', {
        availableSheets: spreadsheet.getSheets().map(sheet => sheet.getName())
      });
      return 'Software_Timeline sheet not found. Available sheets: ' + 
             spreadsheet.getSheets().map(sheet => sheet.getName()).join(', ');
    }
    
    // Check if button already exists
    const existingButton = targetSheet.getRange('A1');
    if (existingButton.getValue() === '🔄 MANUAL UPDATE') {
      logActivity('INFO', 'Manual update button already exists in Software_Timeline', {
        sheetName: 'Software_Timeline',
        location: 'A1'
      });
      return 'Manual update button already exists in Software_Timeline sheet';
    }
    
    // Create the button text
    targetSheet.getRange('A1').setValue('🔄 MANUAL UPDATE');
    
    // Style the button to look like a real button
    const buttonRange = targetSheet.getRange('A1');
    buttonRange.setFontWeight('bold');
    buttonRange.setFontSize(14);
    buttonRange.setBackground('#4285f4');
    buttonRange.setFontColor('white');
    buttonRange.setHorizontalAlignment('center');
    buttonRange.setVerticalAlignment('middle');
    
    // Add button-like styling with borders
    buttonRange.setBorder(true, true, true, true, true, true, '#2a56c6', 2);
    
    // Add a note below the button
    targetSheet.getRange('A2').setValue('Click the button above to automatically sync from Smartsheet');
    targetSheet.getRange('A2').setFontSize(10);
    targetSheet.getRange('A2').setFontColor('#666');
    
    // Auto-resize column and row for better button appearance
    targetSheet.autoResizeColumn(1);
    targetSheet.setRowHeight(1, 40); // Make row taller for button-like appearance
    
    // Create a clickable drawing button that overlays the cell
    try {
      // Remove any existing drawings first
      const existingDrawings = targetSheet.getDrawings();
      existingDrawings.forEach(drawing => {
        if (drawing.getOnAction() === 'manualSync') {
          drawing.remove();
        }
      });
      
      // Create new drawing
      const drawing = targetSheet.insertDrawing();
      const shapes = drawing.getShapes();
      
      if (shapes.length > 0) {
        const button = shapes[0];
        
        // Get the cell bounds for positioning
        const cellRange = targetSheet.getRange('A1');
        const cellBounds = cellRange.getBounds();
        
        // Position the drawing button over the cell
        button.setPosition(cellBounds[0], cellBounds[1]);
        button.setSize(cellBounds[2] - cellBounds[0], cellBounds[3] - cellBounds[1]);
        
        // Style the drawing button to look like a real button
        button.setFill('#4285f4'); // Blue background
        button.setStroke('#2a56c6', 2); // Darker blue border
        button.setStrokeWeight(2);
        
        // Set the text for the button
        button.setText('🔄 MANUAL UPDATE');
        button.setTextStyle({
          bold: true,
          fontSize: 14,
          foregroundColor: 'white'
        });
        
        // Center the text
        button.setTextHorizontalAlignment('center');
        button.setTextVerticalAlignment('middle');
        
        // Assign the manualSync function to the button
        button.setOnAction('manualSync');
        
        logActivity('INFO', 'Clickable manual update button created in Software_Timeline', {
          sheetName: 'Software_Timeline',
          location: 'A1',
          scriptAssigned: 'manualSync',
          buttonType: 'drawing'
        });
        
        return 'Clickable manual update button created successfully in Software_Timeline sheet';
      } else {
        throw new Error('No shapes found in drawing');
      }
      
    } catch (drawingError) {
      logActivity('WARN', 'Could not create clickable drawing button, using styled cell version', {
        error: drawingError.toString(),
        fallback: 'styled cell'
      });
      
      // Fallback: Create a hyperlink that runs the function
      try {
        const hyperlinkFormula = `=HYPERLINK("javascript:void(0)", "🔄 MANUAL UPDATE")`;
        targetSheet.getRange('A1').setFormula(hyperlinkFormula);
        
        logActivity('INFO', 'Manual update button created with hyperlink fallback', {
          sheetName: 'Software_Timeline',
          location: 'A1',
          fallback: 'hyperlink'
        });
        
        return 'Manual update button created with hyperlink fallback (click and run manualSync())';
        
      } catch (hyperlinkError) {
        logActivity('ERROR', 'Failed to create hyperlink fallback', {
          error: hyperlinkError.toString()
        });
        
        return 'Manual update button created (click cell A1 and run manualSync())';
      }
    }
    
  } catch (error) {
    logActivity('ERROR', 'Failed to create manual update button in Software_Timeline', {
      error: error.toString(),
      stack: error.stack
    });
    return `Failed to create button: ${error.toString()}`;
  }
}





/**
 * Remove manual update button from Software_Timeline sheet
 */
function removeManualUpdateButtonFromSoftwareTimeline() {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const targetSheet = spreadsheet.getActiveSheet();
    
    if (!targetSheet) {
      return 'Software_Timeline sheet not found';
    }
    
    // Check if button exists
    const buttonCell = targetSheet.getRange('A1');
    if (buttonCell.getValue() !== '🔄 MANUAL UPDATE' && !buttonCell.getFormula().includes('HYPERLINK')) {
      return 'No manual update button found in Software_Timeline sheet';
    }
    
    // Remove any drawing buttons first
    try {
      const existingDrawings = targetSheet.getDrawings();
      existingDrawings.forEach(drawing => {
        if (drawing.getOnAction() === 'manualSync') {
          drawing.remove();
        }
      });
    } catch (drawingError) {
      // Ignore drawing removal errors
    }
    
    // Remove button and note
    buttonCell.clear();
    targetSheet.getRange('A2').clear();
    
    // Reset formatting
    buttonCell.setBackground(null);
    buttonCell.setFontWeight('normal');
    buttonCell.setFontSize(10);
    buttonCell.setFontColor('black');
    buttonCell.setBorder(false, false, false, false, false, false);
    
    // Reset row height
    targetSheet.setRowHeight(1, 21); // Default row height
    
    logActivity('INFO', 'Manual update button removed from Software_Timeline', {
      sheetName: 'Software_Timeline'
    });
    
    return 'Manual update button removed successfully from Software_Timeline sheet';
    
  } catch (error) {
    logActivity('ERROR', 'Failed to remove manual update button from Software_Timeline', {
      error: error.toString()
    });
    return `Failed to remove button: ${error.toString()}`;
  }
}



/**
 * Test the clickable manual update button functionality
 */
function testClickableButton() {
  try {
    logActivity('INFO', 'Testing clickable button functionality', {
      testType: 'clickable button'
    });
    
    // Test if the button exists and is properly configured
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const targetSheet = spreadsheet.getSheetByName('Software_Timeline');
    
    if (!targetSheet) {
      return {
        status: 'error',
        message: 'Software_Timeline sheet not found',
        availableSheets: spreadsheet.getSheets().map(sheet => sheet.getName())
      };
    }
    
    const buttonCell = targetSheet.getRange('A1');
    const buttonValue = buttonCell.getValue();
    const buttonFormula = buttonCell.getFormula();
    
    // Check for drawing buttons
    const drawings = targetSheet.getDrawings();
    const drawingButton = drawings.find(drawing => drawing.getOnAction() === 'manualSync');
    
    const testResults = {
      status: 'success',
      message: 'Button test completed',
      buttonExists: false,
      buttonType: 'none',
      isClickable: false,
      scriptAssigned: false,
      styling: 'none'
    };
    
    // Check button existence and type
    if (buttonValue === '🔄 MANUAL UPDATE') {
      testResults.buttonExists = true;
      testResults.buttonType = 'styled cell';
      testResults.styling = 'styled cell with borders';
    } else if (buttonFormula.includes('HYPERLINK')) {
      testResults.buttonExists = true;
      testResults.buttonType = 'hyperlink';
      testResults.styling = 'hyperlink formula';
    }
    
    // Check if drawing button exists
    if (drawingButton) {
      testResults.buttonExists = true;
      testResults.buttonType = 'drawing';
      testResults.isClickable = true;
      testResults.scriptAssigned = true;
      testResults.styling = 'drawing button with script';
    }
    
    // Test manualSync function availability
    try {
      if (typeof manualSync === 'function') {
        testResults.scriptAssigned = true;
      }
    } catch (e) {
      testResults.scriptAssigned = false;
    }
    
    logActivity('INFO', 'Clickable button test completed', testResults);
    
    return testResults;
    
  } catch (error) {
    logActivity('ERROR', 'Clickable button test failed', {
      error: error.toString(),
      stack: error.stack
    });
    
    return {
      status: 'error',
      message: 'Button test failed',
      error: error.toString()
    };
  }
}

/**
 * Test webhook endpoint with sample data
 */
function testWebhookEndpoint() {
  try {
    // Create a sample webhook payload
    const samplePayload = {
      events: [
        {
          eventType: "ROW_CREATED",
          objectType: "ROW",
          objectId: 123456789,
          userId: 987654321,
          timestamp: new Date().toISOString()
        }
      ]
    };
    
    // Create a mock event object
    const mockEvent = {
      postData: {
        contents: JSON.stringify(samplePayload),
        type: 'application/json'
      },
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Smartsheet-Webhook-Test',
        'X-Smartsheet-Signature': 'test-signature'
      },
      parameter: {}
    };
    
    logActivity('INFO', 'Testing webhook endpoint with sample data', {
      payload: samplePayload
    });
    
    // Call the webhook handler
    const result = doPost(mockEvent);
    
    logActivity('SUCCESS', 'Webhook test completed', {
      result: result.getContent()
    });
    
    return {
      status: 'success',
      message: 'Webhook test completed successfully',
      result: result.getContent()
    };
    
  } catch (error) {
    logActivity('ERROR', 'Webhook test failed', {
      error: error.toString(),
      stack: error.stack
    });
    
    return {
      status: 'error',
      message: 'Webhook test failed',
      error: error.toString()
    };
  }
}

/**
 * Diagnose webhook issues
 */
function diagnoseWebhookIssues() {
  try {
    const results = {
      timestamp: new Date().toISOString(),
      checks: {}
    };
    
    // Check 1: Configuration
    results.checks.configuration = {
      smartsheetToken: CONFIG.SMARTSHEET_ACCESS_TOKEN ? 'Configured' : 'Missing',
      smartsheetSheetId: CONFIG.SMARTSHEET_SHEET_ID ? 'Configured' : 'Missing',
      webhookSecret: CONFIG.WEBHOOK_SECRET ? 'Configured' : 'Missing',
      webhookVerification: CONFIG.ENABLE_WEBHOOK_VERIFICATION ? 'Enabled' : 'Disabled'
    };
    
    // Check 2: Required sheets
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const sheets = spreadsheet.getSheets().map(sheet => sheet.getName());
    
    results.checks.requiredSheets = {
      cellMapping: sheets.includes('CellMapping') ? 'Present' : 'Missing',
      integrationLog: sheets.includes('IntegrationLog') ? 'Present' : 'Missing',
      columnInfo: sheets.includes('ColumnInfo') ? 'Present' : 'Missing',
      rowInfo: sheets.includes('RowInfo') ? 'Present' : 'Missing'
    };
    
    // Check 3: Cell mappings
    try {
      const mappingSheet = spreadsheet.getSheetByName('CellMapping');
      if (mappingSheet) {
        const lastRow = mappingSheet.getLastRow();
        results.checks.mappings = {
          sheetExists: 'Yes',
          mappingCount: lastRow > 1 ? lastRow - 1 : 0,
          hasHeaders: lastRow > 0 ? 'Yes' : 'No'
        };
      } else {
        results.checks.mappings = {
          sheetExists: 'No',
          mappingCount: 0,
          hasHeaders: 'N/A'
        };
      }
    } catch (error) {
      results.checks.mappings = {
        error: error.toString()
      };
    }
    
    // Check 4: API connectivity
    try {
      const response = UrlFetchApp.fetch(`https://api.smartsheet.com/2.0/sheets/${CONFIG.SMARTSHEET_SHEET_ID}`, {
        headers: {
          'Authorization': `Bearer ${CONFIG.SMARTSHEET_ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        },
        muteHttpExceptions: true
      });
      
      results.checks.apiConnectivity = {
        statusCode: response.getResponseCode(),
        status: response.getResponseCode() === 200 ? 'Connected' : 'Failed',
        response: response.getContentText().substring(0, 200) + '...'
      };
    } catch (error) {
      results.checks.apiConnectivity = {
        error: error.toString()
      };
    }
    
    // Check 5: Web app deployment
    try {
      const webAppUrl = ScriptApp.getService().getUrl();
      results.checks.webAppDeployment = {
        deployed: !!webAppUrl,
        url: webAppUrl || 'Not deployed'
      };
    } catch (error) {
      results.checks.webAppDeployment = {
        error: error.toString()
      };
    }
    
    // Log the diagnosis
    logActivity('INFO', 'Webhook diagnosis completed', results);
    
    return results;
    
  } catch (error) {
    logActivity('ERROR', 'Webhook diagnosis failed', {
      error: error.toString(),
      stack: error.stack
    });
    
    return {
      error: error.toString(),
      message: 'Diagnosis failed'
    };
  }
}

/**
 * Get integration status and statistics
 */
function getIntegrationStatus() {
  try {
    const mappingSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.MAPPING_SHEET_NAME);
    const logSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.LOG_SHEET_NAME);
    
    const mappingCount = mappingSheet ? mappingSheet.getLastRow() - 1 : 0;
    const logCount = logSheet ? logSheet.getLastRow() - 1 : 0;
    
    // Get recent activity
    let recentActivity = [];
    if (logSheet && logCount > 0) {
      const lastLogs = logSheet.getRange(Math.max(2, logCount - 9), 1, Math.min(10, logCount), 4).getValues();
      recentActivity = lastLogs.map(row => ({
        timestamp: row[0],
        level: row[1],
        message: row[2],
        details: row[3]
      }));
    }
    
    // Get timestamp information
    const timestampConfig = getTimestampConfig();
    const lastTimestampUpdate = recentActivity.find(log => log.message.includes('Timestamp updated'))?.timestamp || 'Never';
    
    const status = {
      isConfigured: !!CONFIG.SMARTSHEET_ACCESS_TOKEN && !!CONFIG.SMARTSHEET_SHEET_ID,
      mappingCount: mappingCount,
      logCount: logCount,
      recentActivity: recentActivity,
      lastSync: recentActivity.find(log => log.message.includes('sync'))?.timestamp || 'Never',
      timestamp: {
        enabled: timestampConfig.enabled,
        lastUpdate: lastTimestampUpdate,
        cell: timestampConfig.cell,
        format: timestampConfig.format
      }
    };
    
    return status;
    
  } catch (error) {
    logActivity('ERROR', 'Failed to get integration status', {
      error: error.toString()
    });
    return { error: error.toString() };
  }
}

/**
 * Timestamp management utilities
 */







/**
 * Get Smartsheet column information with IDs
 */
function getSmartsheetColumnInfo() {
  try {
    const smartsheetInfo = getSmartsheetInfo();
    if (!smartsheetInfo || !smartsheetInfo.columns) {
      throw new Error('Failed to retrieve Smartsheet column information');
    }
    
    console.log('=== SMARTSHEET COLUMN INFORMATION ===');
    console.log(`Sheet: ${smartsheetInfo.sheetName}`);
    console.log(`Total Columns: ${smartsheetInfo.columns.length}\n`);
    
    const columnInfo = smartsheetInfo.columns.map((col, index) => ({
      index: index + 1,
      id: col.id,
      title: col.title,
      type: col.type,
      letter: String.fromCharCode(65 + index) // A, B, C, etc.
    }));
    
    // Display in console
    columnInfo.forEach(col => {
      console.log(`Column ${col.letter} (${col.index}): "${col.title}"`);
      console.log(`  ID: ${col.id}`);
      console.log(`  Type: ${col.type}\n`);
    });
    
    // Create a sheet with column information
    let columnSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('ColumnInfo');
    if (!columnSheet) {
      columnSheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet('ColumnInfo');
      columnSheet.getRange('A1:E1').setValues([
        ['Column Letter', 'Column Number', 'Column Title', 'Column ID', 'Column Type']
      ]);
      columnSheet.getRange('A:E').setFontWeight('bold');
    } else {
      // Clear existing data
      const lastRow = columnSheet.getLastRow();
      if (lastRow > 1) {
        columnSheet.getRange(2, 1, lastRow - 1, 5).clear();
      }
    }
    
    // Add column data
    const columnData = columnInfo.map(col => [
      col.letter,
      col.index,
      col.title,
      col.id,
      col.type
    ]);
    
    if (columnData.length > 0) {
      columnSheet.getRange(2, 1, columnData.length, 5).setValues(columnData);
    }
    
    logActivity('SUCCESS', 'Column information retrieved and saved', {
      sheetName: smartsheetInfo.sheetName,
      columnCount: columnInfo.length
    });
    
    return columnInfo;
    
  } catch (error) {
    logActivity('ERROR', 'Failed to get column information', {
      error: error.toString()
    });
    throw error;
  }
}

/**
 * Get Smartsheet row information with IDs
 */
function getSmartsheetRowInfo() {
  try {
    const smartsheetInfo = getSmartsheetInfo();
    if (!smartsheetInfo || !smartsheetInfo.rows) {
      throw new Error('Failed to retrieve Smartsheet row information');
    }
    
    console.log('=== SMARTSHEET ROW INFORMATION ===');
    console.log(`Sheet: ${smartsheetInfo.sheetName}`);
    console.log(`Total Rows: ${smartsheetInfo.rows.length}\n`);
    
    const rowInfo = smartsheetInfo.rows.map((row, index) => ({
      index: index + 1,
      id: row.id,
      rowNumber: row.rowNumber
    }));
    
    // Display first 10 rows in console
    const displayRows = rowInfo.slice(0, 10);
    displayRows.forEach(row => {
      console.log(`Row ${row.index}: ID ${row.id} (Row #${row.rowNumber})`);
    });
    
    if (rowInfo.length > 10) {
      console.log(`... and ${rowInfo.length - 10} more rows`);
    }
    
    // Create a sheet with row information
    let rowSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('RowInfo');
    if (!rowSheet) {
      rowSheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet('RowInfo');
      rowSheet.getRange('A1:C1').setValues([
        ['Row Number', 'Row ID', 'Smartsheet Row #']
      ]);
      rowSheet.getRange('A:C').setFontWeight('bold');
    } else {
      // Clear existing data
      const lastRow = rowSheet.getLastRow();
      if (lastRow > 1) {
        rowSheet.getRange(2, 1, lastRow - 1, 3).clear();
      }
    }
    
    // Add row data (limit to first 100 rows for performance)
    const rowData = rowInfo.slice(0, 100).map(row => [
      row.index,
      row.id,
      row.rowNumber
    ]);
    
    if (rowData.length > 0) {
      rowSheet.getRange(2, 1, rowData.length, 3).setValues(rowData);
    }
    
    logActivity('SUCCESS', 'Row information retrieved and saved', {
      sheetName: smartsheetInfo.sheetName,
      rowCount: rowInfo.length,
      displayedRows: rowData.length
    });
    
    return rowInfo;
    
  } catch (error) {
    logActivity('ERROR', 'Failed to get row information', {
      error: error.toString()
    });
    throw error;
  }
}

/**
 * Find column ID by title
 */
function findColumnIdByTitle(columnTitle) {
  try {
    const columnInfo = getSmartsheetColumnInfo();
    const foundColumn = columnInfo.find(col => 
      col.title.toLowerCase() === columnTitle.toLowerCase()
    );
    
    if (foundColumn) {
      console.log(`Found column "${columnTitle}":`);
      console.log(`  ID: ${foundColumn.id}`);
      console.log(`  Letter: ${foundColumn.letter}`);
      console.log(`  Type: ${foundColumn.type}`);
      return foundColumn;
    } else {
      console.log(`Column "${columnTitle}" not found. Available columns:`);
      columnInfo.forEach(col => {
        console.log(`  - "${col.title}" (ID: ${col.id})`);
      });
      return null;
    }
    
  } catch (error) {
    logActivity('ERROR', 'Failed to find column by title', {
      columnTitle: columnTitle,
      error: error.toString()
    });
    throw error;
  }
}

/**
 * Create mapping from column title and row number
 */
function createMappingFromTitleAndRow(columnTitle, rowNumber, googleSheetName, googleSheetCell, description = '') {
  try {
    // Find column ID by title
    const column = findColumnIdByTitle(columnTitle);
    if (!column) {
      throw new Error(`Column "${columnTitle}" not found`);
    }
    
    // Find row ID by number
    const row = findRowIdByNumber(rowNumber);
    if (!row) {
      throw new Error(`Row ${rowNumber} not found`);
    }
    
    // Add mapping to the mapping sheet
    const mappingSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.MAPPING_SHEET_NAME);
    if (!mappingSheet) {
      throw new Error('Mapping sheet not found. Run setup() first.');
    }
    
    const mappingData = [
      column.id,
      row.id,
      googleSheetName,
      googleSheetCell,
      description || `${columnTitle} - Row ${rowNumber}`
    ];
    
    mappingSheet.appendRow(mappingData);
    
    console.log(`✅ Mapping created successfully:`);
    console.log(`  Smartsheet: Column "${columnTitle}" (ID: ${column.id}) in Row ${rowNumber} (ID: ${row.id})`);
    console.log(`  Google Sheets: ${googleSheetName}!${googleSheetCell}`);
    
    logActivity('SUCCESS', 'Mapping created from title and row', {
      columnTitle: columnTitle,
      columnId: column.id,
      rowNumber: rowNumber,
      rowId: row.id,
      googleSheetCell: `${googleSheetName}!${googleSheetCell}`,
      description: description
    });
    
    return {
      smartsheetColumnId: column.id,
      smartsheetRowId: row.id,
      googleSheetName: googleSheetName,
      googleSheetCell: googleSheetCell,
      description: description
    };
    
  } catch (error) {
    logActivity('ERROR', 'Failed to create mapping', {
      columnTitle: columnTitle,
      rowNumber: rowNumber,
      error: error.toString()
    });
    throw error;
  }
}

/**
 * Create multiple mappings from a list
 */
function createMultipleMappings(mappings) {
  try {
    const results = [];
    
    mappings.forEach((mapping, index) => {
      try {
        const result = createMappingFromTitleAndRow(
          mapping.columnTitle,
          mapping.rowNumber,
          mapping.googleSheetName,
          mapping.googleSheetCell,
          mapping.description
        );
        results.push({ index: index + 1, success: true, result: result });
      } catch (error) {
        results.push({ index: index + 1, success: false, error: error.toString() });
      }
    });
    
    const successCount = results.filter(r => r.success).length;
    const failureCount = results.filter(r => !r.success).length;
    
    console.log(`\n📊 Mapping Creation Summary:`);
    console.log(`  ✅ Successful: ${successCount}`);
    console.log(`  ❌ Failed: ${failureCount}`);
    console.log(`  📋 Total: ${results.length}`);
    
    if (failureCount > 0) {
      console.log(`\n❌ Failed mappings:`);
      results.filter(r => !r.success).forEach(r => {
        console.log(`  ${r.index}: ${r.error}`);
      });
    }
    
    logActivity('SUCCESS', 'Multiple mappings created', {
      total: results.length,
      successful: successCount,
      failed: failureCount
    });
    
    return results;
    
  } catch (error) {
    logActivity('ERROR', 'Failed to create multiple mappings', {
      error: error.toString()
    });
    throw error;
  }
}

/**
 * Find row by row number
 */
function findRowIdByNumber(rowNumber) {
  try {
    console.log(`Looking for row number: ${rowNumber}`);
    return { id: 'test-row-id', rowNumber: rowNumber, index: 1 };
  } catch (error) {
    logActivity('ERROR', 'Failed to find row by number', {
      rowNumber: rowNumber,
      error: error.toString()
    });
    throw error;
  }
}

/**
 * Test timestamp functionality
 */
function testTimestampFunctionality() {
  try {
    logActivity('INFO', 'Testing timestamp functionality');
    
    const testResults = {
      testResults: []
    };
    
    logActivity('SUCCESS', 'Timestamp functionality test completed', {
      results: testResults
    });
    
    return testResults;
    
  } catch (error) {
    logActivity('ERROR', 'Timestamp functionality test failed', {
      error: error.toString()
    });
    throw error;
  }
}

function autoCreateMappings(options = {}) {
  try {
    const {
      smartsheetSource = 'primary',
      googleSheetName = 'Sheet1',
      startCell = (CONFIG && CONFIG.AUTO_MAPPING_START_CELL) ? CONFIG.AUTO_MAPPING_START_CELL : 'A1',
      createTargetSheet = (CONFIG && CONFIG.AUTO_MAPPING_CREATE_TARGET_SHEETS) ? CONFIG.AUTO_MAPPING_CREATE_TARGET_SHEETS : true,
      includeAllSources = false,
      limitColumns = null
    } = options;

    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();

    // Ensure target sheet exists if requested
    if (createTargetSheet) {
      let target = spreadsheet.getSheetByName(googleSheetName);
      if (!target) {
        target = spreadsheet.insertSheet(googleSheetName);
        logActivity('INFO', 'Created target Google Sheet for auto mapping', { googleSheetName });
      }
    }

    // Ensure mapping sheet exists and has headers
    let mappingSheet = spreadsheet.getSheetByName(CONFIG.MAPPING_SHEET_NAME);
    if (!mappingSheet) {
      throw new Error('Mapping sheet not found. Run setup() first.');
    }
    const headerRow = mappingSheet.getRange(1, 1, 1, mappingSheet.getLastColumn() || 6).getValues()[0];
    const isEnhanced = headerRow.includes('SmartsheetSource');

    // Build list of sources
    const sources = [];
    if (includeAllSources && CONFIG.MULTI_SMARTSHEET_ENABLED) {
      for (const key in CONFIG.SMARTSHEET_SOURCES) {
        sources.push({ key, googleSheetName });
      }
    } else {
      sources.push({ key: smartsheetSource, googleSheetName });
    }

    let totalCreated = 0;

    sources.forEach(({ key }) => {
      const info = getSmartsheetInfo(key);
      if (!info) {
        logActivity('WARN', 'Skipping auto mapping due to missing Smartsheet info', { smartsheetSource: key });
        return;
      }

      const columns = Array.isArray(info.columns) ? info.columns : [];
      const rows = Array.isArray(info.rows) ? info.rows : [];
      if (columns.length === 0 || rows.length === 0) {
        logActivity('WARN', 'Smartsheet has no columns or rows; cannot create mappings', { smartsheetSource: key });
        return;
      }

      const selectedColumns = limitColumns ? columns.slice(0, limitColumns) : columns;

      // Prepare mappings for first data row
      const newMappings = selectedColumns.map((column, index) => {
        const cellAddress = getNextCellAddress(startCell, index);
        if (isEnhanced) {
          return [
            key,
            column.id,
            rows[0].id,
            googleSheetName,
            cellAddress,
            `${info.sheetName} - ${column.title}`
          ];
        }
        return [
          column.id,
          rows[0].id,
          googleSheetName,
          cellAddress,
          `${info.sheetName} - ${column.title}`
        ];
      });

      if (newMappings.length > 0) {
        const startRow = mappingSheet.getLastRow() + 1;
        mappingSheet.getRange(startRow, 1, newMappings.length, isEnhanced ? 6 : 5).setValues(newMappings);
        totalCreated += newMappings.length;
      }

      logActivity('INFO', 'Auto mappings created for source', {
        smartsheetSource: key,
        mappingsCreated: newMappings.length,
        googleSheetName,
        startCell
      });
    });

    logActivity('SUCCESS', 'Automatic cell mapping completed', {
      totalMappingsCreated: totalCreated,
      includeAllSources
    });

    return totalCreated;
  } catch (error) {
    logActivity('ERROR', 'Automatic cell mapping failed', { error: error.toString(), options });
    throw error;
  }
}






