/**
 * Smartsheet to Google Sheets Integration
 * This script handles webhook calls from Smartsheet and updates corresponding cells in Google Sheets
 */

// Configuration - Update these values
const CONFIG = {
  // Smartsheet configuration - Support for multiple Smartsheets
  SMARTSHEET_ACCESS_TOKEN: 'YOUR_SMARTSHEET_ACCESS_TOKEN',
  SMARTSHEET_SHEET_ID: 'YOUR_SMARTSHEET_SHEET_ID', // Default/primary Smartsheet
  GOOGLE_SHEET_ID: SpreadsheetApp.getActiveSpreadsheet().getId(),
  
  // Multiple Smartsheet configuration
  MULTI_SMARTSHEET_ENABLED: true, // Enable support for multiple Smartsheets
  SMARTSHEET_SOURCES: {
    // Primary Smartsheet (existing)
    'primary': {
      id: 'YOUR_SMARTSHEET_SHEET_ID',
      name: 'Primary Smartsheet',
      description: 'Main project tracking sheet'
    },
    // Add more Smartsheets here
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
    // Add more as needed: 'source_name': { id: 'sheet_id', name: 'Display Name', description: 'Description' }
  },
  
  WEBHOOK_SECRET: 'YOUR_WEBHOOK_SECRET', // Optional: for webhook verification
  MAPPING_SHEET_NAME: 'CellMapping', // Sheet that contains cell mappings
  LOG_SHEET_NAME: 'IntegrationLog', // Sheet for logging integration activities
  
  // Production settings
  MAX_RETRIES: 3, // Maximum number of retry attempts for failed operations
  RETRY_DELAY: 1000, // Delay between retries in milliseconds
  MAX_LOG_ENTRIES: 1000, // Maximum number of log entries to keep
  BATCH_SIZE: 10, // Number of cells to update in a single batch
  TIMEOUT: 30000, // API timeout in milliseconds
  ENABLE_RATE_LIMITING: true, // Enable rate limiting for API calls
  RATE_LIMIT_DELAY: 100, // Delay between API calls in milliseconds
  ENABLE_WEBHOOK_VERIFICATION: false, // Enable webhook signature verification
  ENABLE_DETAILED_LOGGING: true, // Enable detailed logging for debugging
  ENABLE_PERFORMANCE_MONITORING: true, // Enable performance monitoring
  
  // Update timestamp settings
  UPDATE_TIMESTAMP_ENABLED: true, // Enable automatic timestamp updates
  TIMESTAMP_CELL: 'A1', // Cell to display the last update timestamp
  TIMESTAMP_FORMAT: 'MM/dd/yyyy HH:mm:ss', // Date/time format for timestamp
  TIMESTAMP_LABEL: 'Last Updated: ', // Label prefix for timestamp
  
  // Manual update button configuration
  MANUAL_UPDATE_BUTTON_ENABLED: true, // Enable manual update buttons
  MANUAL_UPDATE_BUTTON_POSITION: 'A1', // Position for manual update button
  MANUAL_UPDATE_BUTTON_STYLE: {
    backgroundColor: '#4285f4',
    fontColor: 'white',
    fontSize: 14,
    fontWeight: 'bold'
  }
};

/**
 * Main webhook handler function
 * This function is called when Smartsheet sends a webhook notification
 */
async function doPost(e) {
  const startTime = new Date().getTime();
  let processedEvents = 0;
  
  try {
    // Enhanced webhook request validation and debugging
    logActivity('INFO', 'Webhook request received', {
      hasEvent: !!e,
      hasPostData: !!(e && e.postData),
      hasContents: !!(e && e.postData && e.postData.contents),
      contentType: e ? e.postData ? e.postData.type : 'no postData' : 'no event',
      contentLength: e && e.postData && e.postData.contents ? e.postData.contents.length : 0,
      headers: e ? Object.keys(e.headers || {}) : [],
      method: e ? e.parameter : 'no event'
    });
    
    // Validate webhook request
    if (!e) {
      throw new Error('Invalid webhook request: no event object received');
    }
    
    if (!e.postData) {
      throw new Error('Invalid webhook request: no postData received');
    }
    
    if (!e.postData.contents) {
      throw new Error('Invalid webhook request: no postData.contents received');
    }
    
    // Verify webhook signature if enabled
    if (CONFIG.ENABLE_WEBHOOK_VERIFICATION && CONFIG.WEBHOOK_SECRET) {
      const signature = e.headers['X-Smartsheet-Signature'];
      if (!verifyWebhookSignature(e.postData.contents, signature)) {
        throw new Error('Webhook signature verification failed');
      }
    }
    
    // Parse the webhook payload
    let payload;
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (parseError) {
      throw new Error(`Invalid JSON payload: ${parseError.message}`);
    }
    
    const events = payload.events || [];
    
    // Validate events array
    if (!Array.isArray(events)) {
      throw new Error('Invalid events format: expected array');
    }
    
    // Log the incoming webhook
    logActivity('INFO', 'Webhook received', {
      eventCount: events.length,
      timestamp: new Date().toISOString(),
      userAgent: e.headers['User-Agent'] || 'Unknown',
      ipAddress: e.headers['X-Forwarded-For'] || 'Unknown'
    });
    
    // Process events with rate limiting
    for (let i = 0; i < events.length; i++) {
      const event = events[i];
      
      // Rate limiting
      if (CONFIG.ENABLE_RATE_LIMITING && i > 0) {
        Utilities.sleep(CONFIG.RATE_LIMIT_DELAY);
      }
      
      try {
        await processSmartsheetEvent(event);
        processedEvents++;
      } catch (eventError) {
        logActivity('ERROR', 'Failed to process individual event', {
          eventIndex: i,
          event: event,
          error: eventError.toString()
        });
        // Continue processing other events
      }
    }
    
    const processingTime = new Date().getTime() - startTime;
    
    // Log successful processing
    logActivity('SUCCESS', 'Webhook processing completed', {
      processedEvents: processedEvents,
      totalEvents: events.length,
      processingTime: processingTime
    });
    
    // Return success response
    return ContentService
      .createTextOutput(JSON.stringify({ 
        status: 'success', 
        processed: processedEvents,
        total: events.length,
        processingTime: processingTime
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    const processingTime = new Date().getTime() - startTime;
    
    logActivity('ERROR', 'Webhook processing failed', {
      error: error.toString(),
      stack: error.stack,
      processingTime: processingTime,
      processedEvents: processedEvents
    });
    
    return ContentService
      .createTextOutput(JSON.stringify({ 
        status: 'error', 
        message: error.toString(),
        processingTime: processingTime
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Process individual Smartsheet events
 */
async function processSmartsheetEvent(event) {
  const startTime = new Date().getTime();
  
  try {
    // Validate event structure
    if (!event || !event.objectType || !event.eventType || !event.object) {
      throw new Error('Invalid event structure');
    }
    
    // Only process cell update events
    if (event.objectType !== 'cell' || event.eventType !== 'update') {
      if (CONFIG.ENABLE_DETAILED_LOGGING) {
        logActivity('INFO', 'Skipping non-cell update event', {
          eventType: event.eventType,
          objectType: event.objectType
        });
      }
      return;
    }
    
    const { objectId, columnId, rowId, value } = event.object;
    
    // Validate required fields
    if (!columnId || !rowId) {
      throw new Error('Missing required fields: columnId or rowId');
    }
    
    // Determine Smartsheet source from the event
    let smartsheetSource = 'primary';
    if (CONFIG.MULTI_SMARTSHEET_ENABLED && event.sheetId) {
      // Try to identify the Smartsheet source by sheet ID
      for (const [sourceKey, source] of Object.entries(CONFIG.SMARTSHEET_SOURCES)) {
        if (source.id == event.sheetId) {
          smartsheetSource = sourceKey;
          break;
        }
      }
    }
    
    // Get the mapping for this cell with retry logic
    const mapping = await retryOperation(() => getCellMapping(columnId, rowId, smartsheetSource), 'getCellMapping');
    
    if (!mapping) {
      if (CONFIG.ENABLE_DETAILED_LOGGING) {
        logActivity('INFO', 'No mapping found for cell', {
          columnId: columnId,
          rowId: rowId,
          smartsheetSource: smartsheetSource,
          sheetId: event.sheetId
        });
      }
      return;
    }
    
    // Update the Google Sheets cell with retry logic
    await retryOperation(() => updateGoogleSheetCell(mapping.sheetName, mapping.cellRange, value), 'updateGoogleSheetCell');
    
    // Update timestamp if enabled
    if (CONFIG.UPDATE_TIMESTAMP_ENABLED) {
      await retryOperation(() => updateTimestamp(mapping.sheetName), 'updateTimestamp');
    }
    
    const processingTime = new Date().getTime() - startTime;
    
    logActivity('SUCCESS', 'Cell updated successfully', {
      smartsheetCell: `${columnId}:${rowId}`,
      smartsheetSource: smartsheetSource,
      googleSheetCell: `${mapping.sheetName}!${mapping.cellRange}`,
      value: value,
      processingTime: processingTime,
      timestampUpdated: CONFIG.UPDATE_TIMESTAMP_ENABLED
    });
    
  } catch (error) {
    const processingTime = new Date().getTime() - startTime;
    
    logActivity('ERROR', 'Failed to process event', {
      error: error.toString(),
      event: event,
      processingTime: processingTime
    });
    throw error;
  }
}

/**
 * Get cell mapping from the mapping sheet
 */
function getCellMapping(columnId, rowId, smartsheetSource = 'primary') {
  try {
    const mappingSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.MAPPING_SHEET_NAME);
    if (!mappingSheet) {
      logActivity('ERROR', 'Mapping sheet not found', { sheetName: CONFIG.MAPPING_SHEET_NAME });
      return null;
    }
    
    const data = mappingSheet.getDataRange().getValues();
    const headers = data[0];
    
    // Determine column indices based on mapping structure
    let sourceColIndex, columnIdColIndex, rowIdColIndex, sheetNameColIndex, cellRangeColIndex, descriptionColIndex;
    
    if (CONFIG.MULTI_SMARTSHEET_ENABLED && headers.includes('SmartsheetSource')) {
      // Enhanced mapping structure with Smartsheet source
      sourceColIndex = headers.indexOf('SmartsheetSource');
      columnIdColIndex = headers.indexOf('SmartsheetColumnId');
      rowIdColIndex = headers.indexOf('SmartsheetRowId');
      sheetNameColIndex = headers.indexOf('GoogleSheetName');
      cellRangeColIndex = headers.indexOf('GoogleSheetCell');
      descriptionColIndex = headers.indexOf('Description');
    } else {
      // Legacy mapping structure
      sourceColIndex = -1; // No source column
      columnIdColIndex = headers.indexOf('SmartsheetColumnId');
      rowIdColIndex = headers.indexOf('SmartsheetRowId');
      sheetNameColIndex = headers.indexOf('GoogleSheetName');
      cellRangeColIndex = headers.indexOf('GoogleSheetCell');
      descriptionColIndex = headers.indexOf('Description');
    }
    
    // Find the row that matches the Smartsheet column and row IDs
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      
      // Check if this mapping matches the criteria
      const matchesSource = sourceColIndex === -1 || row[sourceColIndex] === smartsheetSource;
      const matchesColumn = row[columnIdColIndex] == columnId;
      const matchesRow = row[rowIdColIndex] == rowId;
      
      if (matchesSource && matchesColumn && matchesRow) {
        return {
          smartsheetSource: sourceColIndex !== -1 ? row[sourceColIndex] : 'primary',
          sheetName: row[sheetNameColIndex],
          cellRange: row[cellRangeColIndex],
          description: row[descriptionColIndex] || ''
        };
      }
    }
    
    return null;
    
  } catch (error) {
    logActivity('ERROR', 'Failed to get cell mapping', {
      error: error.toString(),
      columnId: columnId,
      rowId: rowId,
      smartsheetSource: smartsheetSource
    });
    return null;
  }
}

/**
 * Update a cell in Google Sheets
 */
function updateGoogleSheetCell(sheetName, cellRange, value) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
    if (!sheet) {
      throw new Error(`Sheet '${sheetName}' not found`);
    }
    
    sheet.getRange(cellRange).setValue(value);
    
  } catch (error) {
    logActivity('ERROR', 'Failed to update Google Sheet cell', {
      error: error.toString(),
      sheetName: sheetName,
      cellRange: cellRange,
      value: value
    });
    throw error;
  }
}

/**
 * Log activities to the log sheet
 */
function logActivity(level, message, details = {}) {
  try {
    let logSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.LOG_SHEET_NAME);
    
    // Create log sheet if it doesn't exist
    if (!logSheet) {
      logSheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet(CONFIG.LOG_SHEET_NAME);
      logSheet.getRange('A1:D1').setValues([['Timestamp', 'Level', 'Message', 'Details']]);
      logSheet.getRange('A:D').setFontWeight('bold');
    }
    
    const timestamp = new Date().toISOString();
    const detailsJson = JSON.stringify(details);
    
    logSheet.appendRow([timestamp, level, message, detailsJson]);
    
    // Keep only last 1000 log entries
    const maxRows = 1000;
    if (logSheet.getLastRow() > maxRows) {
      logSheet.deleteRows(2, logSheet.getLastRow() - maxRows);
    }
    
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
}

/**
 * Manual sync function - can be triggered manually or via time-based trigger
 */
function manualSync(smartsheetSource = null) {
  try {
    logActivity('INFO', 'Manual sync started', {
      smartsheetSource: smartsheetSource || 'all'
    });
    
    // Get all mappings
    const mappings = getAllMappings();
    if (mappings.length === 0) {
      logActivity('WARN', 'No mappings found for manual sync');
      return;
    }
    
    let updateCount = 0;
    const updatedSheets = new Set();
    
    // If specific source is provided, only sync that source
    if (smartsheetSource) {
      if (!CONFIG.MULTI_SMARTSHEET_ENABLED || !CONFIG.SMARTSHEET_SOURCES[smartsheetSource]) {
        throw new Error(`Invalid Smartsheet source: ${smartsheetSource}`);
      }
      
      // Get Smartsheet data for specific source
      const smartsheetData = getSmartsheetData(smartsheetSource);
      if (!smartsheetData || smartsheetData.length === 0) {
        logActivity('WARN', `No Smartsheet data found for source: ${smartsheetSource}`);
        return;
      }
      
      // Process mappings for this source only
      const sourceMappings = mappings.filter(mapping => 
        mapping.smartsheetSource === smartsheetSource
      );
      
      sourceMappings.forEach(mapping => {
        const cellData = smartsheetData.find(cell => 
          cell.columnId == mapping.smartsheetColumnId && 
          cell.rowId == mapping.smartsheetRowId
        );
        
        if (cellData) {
          updateGoogleSheetCell(mapping.sheetName, mapping.cellRange, cellData.value);
          updatedSheets.add(mapping.sheetName);
          updateCount++;
        }
      });
      
    } else {
      // Sync all sources
      if (CONFIG.MULTI_SMARTSHEET_ENABLED) {
        for (const [sourceKey, source] of Object.entries(CONFIG.SMARTSHEET_SOURCES)) {
          try {
            const smartsheetData = getSmartsheetData(sourceKey);
            if (!smartsheetData || smartsheetData.length === 0) {
              logActivity('WARN', `No Smartsheet data found for source: ${sourceKey}`);
              continue;
            }
            
            const sourceMappings = mappings.filter(mapping => 
              mapping.smartsheetSource === sourceKey
            );
            
            sourceMappings.forEach(mapping => {
              const cellData = smartsheetData.find(cell => 
                cell.columnId == mapping.smartsheetColumnId && 
                cell.rowId == mapping.smartsheetRowId
              );
              
              if (cellData) {
                updateGoogleSheetCell(mapping.sheetName, mapping.cellRange, cellData.value);
                updatedSheets.add(mapping.sheetName);
                updateCount++;
              }
            });
          } catch (sourceError) {
            logActivity('ERROR', `Failed to sync source: ${sourceKey}`, {
              error: sourceError.toString()
            });
          }
        }
      } else {
        // Legacy single Smartsheet sync
        const smartsheetData = getSmartsheetData();
        if (!smartsheetData || smartsheetData.length === 0) {
          logActivity('WARN', 'No Smartsheet data found for manual sync');
          return;
        }
        
        mappings.forEach(mapping => {
          const cellData = smartsheetData.find(cell => 
            cell.columnId == mapping.smartsheetColumnId && 
            cell.rowId == mapping.smartsheetRowId
          );
          
          if (cellData) {
            updateGoogleSheetCell(mapping.sheetName, mapping.cellRange, cellData.value);
            updatedSheets.add(mapping.sheetName);
            updateCount++;
          }
        });
      }
    }
    
    // Update timestamps for all sheets that were modified
    if (CONFIG.UPDATE_TIMESTAMP_ENABLED) {
      updatedSheets.forEach(sheetName => {
        try {
          updateTimestamp(sheetName);
        } catch (error) {
          logActivity('WARN', 'Failed to update timestamp', {
            sheetName: sheetName,
            error: error.toString()
          });
        }
      });
    }
    
    logActivity('SUCCESS', 'Manual sync completed', {
      smartsheetSource: smartsheetSource || 'all',
      totalMappings: mappings.length,
      updatedCells: updateCount
    });
    
  } catch (error) {
    logActivity('ERROR', 'Manual sync failed', {
      smartsheetSource: smartsheetSource,
      error: error.toString(),
      stack: error.stack
    });
  }
}

/**
 * Get all cell mappings from the mapping sheet
 */
function getAllMappings() {
  try {
    const mappingSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.MAPPING_SHEET_NAME);
    if (!mappingSheet) {
      return [];
    }
    
    const data = mappingSheet.getDataRange().getValues();
    const headers = data[0];
    const mappings = [];
    
    // Determine column indices based on mapping structure
    let sourceColIndex, columnIdColIndex, rowIdColIndex, sheetNameColIndex, cellRangeColIndex, descriptionColIndex;
    
    if (CONFIG.MULTI_SMARTSHEET_ENABLED && headers.includes('SmartsheetSource')) {
      // Enhanced mapping structure with Smartsheet source
      sourceColIndex = headers.indexOf('SmartsheetSource');
      columnIdColIndex = headers.indexOf('SmartsheetColumnId');
      rowIdColIndex = headers.indexOf('SmartsheetRowId');
      sheetNameColIndex = headers.indexOf('GoogleSheetName');
      cellRangeColIndex = headers.indexOf('GoogleSheetCell');
      descriptionColIndex = headers.indexOf('Description');
    } else {
      // Legacy mapping structure
      sourceColIndex = -1; // No source column
      columnIdColIndex = headers.indexOf('SmartsheetColumnId');
      rowIdColIndex = headers.indexOf('SmartsheetRowId');
      sheetNameColIndex = headers.indexOf('GoogleSheetName');
      cellRangeColIndex = headers.indexOf('GoogleSheetCell');
      descriptionColIndex = headers.indexOf('Description');
    }
    
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      mappings.push({
        smartsheetSource: sourceColIndex !== -1 ? row[sourceColIndex] : 'primary',
        smartsheetColumnId: row[columnIdColIndex],
        smartsheetRowId: row[rowIdColIndex],
        sheetName: row[sheetNameColIndex],
        cellRange: row[cellRangeColIndex],
        description: row[descriptionColIndex] || ''
      });
    }
    
    return mappings;
    
  } catch (error) {
    logActivity('ERROR', 'Failed to get all mappings', { error: error.toString() });
    return [];
  }
}

/**
 * Get data from Smartsheet using the API
 */
function getSmartsheetData(smartsheetSource = 'primary') {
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
    
    // Extract cell data
    const cells = [];
    data.rows.forEach(row => {
      row.cells.forEach(cell => {
        if (cell.value !== null && cell.value !== undefined) {
          cells.push({
            columnId: cell.columnId,
            rowId: row.id,
            value: cell.value
          });
        }
      });
    });
    
    return cells;
    
  } catch (error) {
    logActivity('ERROR', 'Failed to get Smartsheet data', { error: error.toString() });
    return [];
  }
}

/**
 * Setup function - creates the mapping sheet and log sheet
 */
function setup() {
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    
    // Create mapping sheet with support for multiple Smartsheets
    let mappingSheet = spreadsheet.getSheetByName(CONFIG.MAPPING_SHEET_NAME);
    if (!mappingSheet) {
      mappingSheet = spreadsheet.insertSheet(CONFIG.MAPPING_SHEET_NAME);
      
      if (CONFIG.MULTI_SMARTSHEET_ENABLED) {
        // Enhanced mapping sheet with Smartsheet source column
        mappingSheet.getRange('A1:F1').setValues([
          ['SmartsheetSource', 'SmartsheetColumnId', 'SmartsheetRowId', 'GoogleSheetName', 'GoogleSheetCell', 'Description']
        ]);
        mappingSheet.getRange('A:F').setFontWeight('bold');
        
        // Add sample mappings for each Smartsheet source
        const sampleMappings = [];
        Object.keys(CONFIG.SMARTSHEET_SOURCES).forEach((sourceKey, index) => {
          const source = CONFIG.SMARTSHEET_SOURCES[sourceKey];
          sampleMappings.push([
            sourceKey, // SmartsheetSource
            `COLUMN_ID_${index + 1}`, // SmartsheetColumnId
            `ROW_ID_${index + 1}`, // SmartsheetRowId
            source.name, // GoogleSheetName
            `A${index + 1}`, // GoogleSheetCell
            `${source.description} - Sample Mapping` // Description
          ]);
        });
        
        if (sampleMappings.length > 0) {
          mappingSheet.getRange(2, 1, sampleMappings.length, 6).setValues(sampleMappings);
        }
      } else {
        // Legacy mapping sheet structure
        mappingSheet.getRange('A1:E1').setValues([
          ['SmartsheetColumnId', 'SmartsheetRowId', 'GoogleSheetName', 'GoogleSheetCell', 'Description']
        ]);
        mappingSheet.getRange('A:E').setFontWeight('bold');
      }
    }
    
    // Create log sheet
    let logSheet = spreadsheet.getSheetByName(CONFIG.LOG_SHEET_NAME);
    if (!logSheet) {
      logSheet = spreadsheet.insertSheet(CONFIG.LOG_SHEET_NAME);
      logSheet.getRange('A1:F1').setValues([['Timestamp', 'Level', 'Message', 'Details', 'ProcessingTime', 'MemoryUsage']]);
      logSheet.getRange('A:F').setFontWeight('bold');
    }
    
    // Initialize timestamps if enabled
    if (CONFIG.UPDATE_TIMESTAMP_ENABLED) {
      try {
        const timestampCount = initializeTimestamps();
        logActivity('INFO', 'Setup completed with timestamp initialization', {
          timestampsInitialized: timestampCount
        });
      } catch (timestampError) {
        logActivity('WARN', 'Setup completed but timestamp initialization failed', {
          error: timestampError.toString()
        });
      }
    } else {
      logActivity('INFO', 'Setup completed successfully');
    }
    
    // Create manual update button in Software_Timeline sheet (if enabled)
    if (CONFIG.MANUAL_UPDATE_BUTTON_ENABLED) {
      try {
        const buttonResult = createManualUpdateButtonInSoftwareTimeline();
        logActivity('INFO', 'Manual update button setup completed for Software_Timeline', {
          buttonResult: buttonResult
        });
      } catch (buttonError) {
        logActivity('WARN', 'Setup completed but manual update button creation failed', {
          error: buttonError.toString()
        });
      }
    }
    
  } catch (error) {
    console.error('Setup failed:', error);
    logActivity('ERROR', 'Setup failed', {
      error: error.toString()
    });
  }
}

/**
 * Test function to verify the integration is working
 */
function testIntegration() {
  try {
    logActivity('INFO', 'Integration test started');
    
    // Test Smartsheet API connection
    const smartsheetData = getSmartsheetData();
    logActivity('INFO', 'Smartsheet API test', {
      dataReceived: smartsheetData.length > 0,
      cellCount: smartsheetData.length
    });
    
    // Test mapping retrieval
    const mappings = getAllMappings();
    logActivity('INFO', 'Mapping test', {
      mappingsFound: mappings.length
    });
    
    logActivity('SUCCESS', 'Integration test completed');
    
  } catch (error) {
    logActivity('ERROR', 'Integration test failed', { error: error.toString() });
  }
}

/**
 * Retry operation with exponential backoff
 */
async function retryOperation(operation, operationName, maxRetries = CONFIG.MAX_RETRIES) {
  let lastError;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      if (CONFIG.ENABLE_DETAILED_LOGGING) {
        logActivity('WARN', `Operation failed, attempt ${attempt}/${maxRetries}`, {
          operation: operationName,
          error: error.toString(),
          attempt: attempt
        });
      }
      
      if (attempt < maxRetries) {
        // Exponential backoff
        const delay = CONFIG.RETRY_DELAY * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw new Error(`${operationName} failed after ${maxRetries} attempts: ${lastError.message}`);
}

/**
 * Verify webhook signature
 */
function verifyWebhookSignature(payload, signature) {
  try {
    if (!CONFIG.WEBHOOK_SECRET || !signature) {
      return false;
    }
    
    // Create HMAC signature
    const hmac = Utilities.computeHmacSha256Signature(payload, CONFIG.WEBHOOK_SECRET);
    const expectedSignature = Utilities.base64Encode(hmac);
    
    return signature === expectedSignature;
  } catch (error) {
    logActivity('ERROR', 'Webhook signature verification failed', {
      error: error.toString()
    });
    return false;
  }
}

/**
 * Enhanced logging with performance monitoring
 */
function logActivity(level, message, details = {}) {
  try {
    let logSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.LOG_SHEET_NAME);
    
    // Create log sheet if it doesn't exist
    if (!logSheet) {
      logSheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet(CONFIG.LOG_SHEET_NAME);
      logSheet.getRange('A1:F1').setValues([['Timestamp', 'Level', 'Message', 'Details', 'ProcessingTime', 'MemoryUsage']]);
      logSheet.getRange('A:F').setFontWeight('bold');
    }
    
    const timestamp = new Date().toISOString();
    const detailsJson = JSON.stringify(details);
    const processingTime = details.processingTime || 0;
    const memoryUsage = CONFIG.ENABLE_PERFORMANCE_MONITORING ? getMemoryUsage() : 0;
    
    logSheet.appendRow([timestamp, level, message, detailsJson, processingTime, memoryUsage]);
    
    // Keep only last N log entries
    const maxRows = CONFIG.MAX_LOG_ENTRIES + 1; // +1 for header
    if (logSheet.getLastRow() > maxRows) {
      logSheet.deleteRows(2, logSheet.getLastRow() - maxRows);
    }
    
    // Auto-resize columns for better readability
    logSheet.autoResizeColumns(1, 6);
    
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
}



/**
 * Batch update Google Sheets cells for better performance
 */


/**
 * Health check endpoint for monitoring
 */
function doGet(e) {
  try {
    const healthCheck = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      config: {
        smartsheetConfigured: !!CONFIG.SMARTSHEET_ACCESS_TOKEN && CONFIG.SMARTSHEET_ACCESS_TOKEN !== 'YOUR_SMARTSHEET_ACCESS_TOKEN',
        webhookConfigured: !!CONFIG.WEBHOOK_SECRET && CONFIG.WEBHOOK_SECRET !== 'YOUR_WEBHOOK_SECRET',
        rateLimiting: CONFIG.ENABLE_RATE_LIMITING,
        detailedLogging: CONFIG.ENABLE_DETAILED_LOGGING,
        performanceMonitoring: CONFIG.ENABLE_PERFORMANCE_MONITORING
      },
      stats: {
        mappingCount: getAllMappings().length,
        logCount: getLogCount()
      }
    };
    
    return ContentService
      .createTextOutput(JSON.stringify(healthCheck, null, 2))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    const errorResponse = {
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.toString()
    };
    
    return ContentService
      .createTextOutput(JSON.stringify(errorResponse, null, 2))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Get log count for health check
 */
function getLogCount() {
  try {
    const logSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.LOG_SHEET_NAME);
    return logSheet ? logSheet.getLastRow() - 1 : 0;
  } catch (error) {
    return 0;
  }
}

/**
 * Update timestamp in the specified sheet
 */
function updateTimestamp(sheetName) {
  try {
    if (!CONFIG.UPDATE_TIMESTAMP_ENABLED) {
      return;
    }
    
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
    if (!sheet) {
      throw new Error(`Sheet '${sheetName}' not found`);
    }
    
    const now = new Date();
    const timestamp = Utilities.formatDate(now, Session.getScriptTimeZone(), CONFIG.TIMESTAMP_FORMAT);
    const timestampText = CONFIG.TIMESTAMP_LABEL + timestamp;
    
    // Update the timestamp cell
    sheet.getRange(CONFIG.TIMESTAMP_CELL).setValue(timestampText);
    
    // Format the timestamp cell for better visibility
    const timestampRange = sheet.getRange(CONFIG.TIMESTAMP_CELL);
    timestampRange.setFontWeight('bold');
    timestampRange.setFontColor('#666666');
    timestampRange.setFontSize(10);
    
    if (CONFIG.ENABLE_DETAILED_LOGGING) {
      logActivity('INFO', 'Timestamp updated', {
        sheetName: sheetName,
        timestamp: timestamp,
        cell: CONFIG.TIMESTAMP_CELL
      });
    }
    
  } catch (error) {
    logActivity('ERROR', 'Failed to update timestamp', {
      sheetName: sheetName,
      error: error.toString()
    });
    throw error;
  }
}

/**
 * Update timestamp for all sheets
 */
function updateAllTimestamps() {
  try {
    if (!CONFIG.UPDATE_TIMESTAMP_ENABLED) {
      return;
    }
    
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const sheets = spreadsheet.getSheets();
    
    let updatedCount = 0;
    
    sheets.forEach(sheet => {
      // Skip system sheets
      if (sheet.getName() === CONFIG.MAPPING_SHEET_NAME || 
          sheet.getName() === CONFIG.LOG_SHEET_NAME ||
          sheet.getName() === 'TestReports') {
        return;
      }
      
      try {
        updateTimestamp(sheet.getName());
        updatedCount++;
      } catch (error) {
        logActivity('WARN', 'Failed to update timestamp for sheet', {
          sheetName: sheet.getName(),
          error: error.toString()
        });
      }
    });
    
    logActivity('SUCCESS', 'All timestamps updated', {
      sheetsUpdated: updatedCount
    });
    
    return updatedCount;
    
  } catch (error) {
    logActivity('ERROR', 'Failed to update all timestamps', {
      error: error.toString()
    });
    throw error;
  }
}

/**
 * Initialize timestamp cells in all sheets
 */
function initializeTimestamps() {
  try {
    if (!CONFIG.UPDATE_TIMESTAMP_ENABLED) {
      return;
    }
    
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const sheets = spreadsheet.getSheets();
    
    let initializedCount = 0;
    
    sheets.forEach(sheet => {
      // Skip system sheets
      if (sheet.getName() === CONFIG.MAPPING_SHEET_NAME || 
          sheet.getName() === CONFIG.LOG_SHEET_NAME ||
          sheet.getName() === 'TestReports') {
        return;
      }
      
      try {
        // Check if timestamp cell is empty or doesn't exist
        const timestampRange = sheet.getRange(CONFIG.TIMESTAMP_CELL);
        const currentValue = timestampRange.getValue();
        
        if (!currentValue || currentValue === '') {
          updateTimestamp(sheet.getName());
          initializedCount++;
        }
      } catch (error) {
        // Cell might not exist, create it
        try {
          updateTimestamp(sheet.getName());
          initializedCount++;
        } catch (innerError) {
          logActivity('WARN', 'Failed to initialize timestamp for sheet', {
            sheetName: sheet.getName(),
            error: innerError.toString()
          });
        }
      }
    });
    
    logActivity('SUCCESS', 'Timestamp initialization completed', {
      sheetsInitialized: initializedCount
    });
    
    return initializedCount;
    
  } catch (error) {
    logActivity('ERROR', 'Failed to initialize timestamps', {
      error: error.toString()
    });
    throw error;
  }
}

/**
 * Get timestamp configuration
 */
function getTimestampConfig() {
  return {
    enabled: CONFIG.UPDATE_TIMESTAMP_ENABLED,
    cell: CONFIG.TIMESTAMP_CELL,
    format: CONFIG.TIMESTAMP_FORMAT,
    label: CONFIG.TIMESTAMP_LABEL,
    timezone: Session.getScriptTimeZone()
  };
}

/**
 * Set timestamp configuration
 */
function setTimestampConfig(config) {
  try {
    if (config.enabled !== undefined) {
      CONFIG.UPDATE_TIMESTAMP_ENABLED = config.enabled;
    }
    if (config.cell) {
      CONFIG.TIMESTAMP_CELL = config.cell;
    }
    if (config.format) {
      CONFIG.TIMESTAMP_FORMAT = config.format;
    }
    if (config.label) {
      CONFIG.TIMESTAMP_LABEL = config.label;
    }
    
    logActivity('INFO', 'Timestamp configuration updated', {
      config: getTimestampConfig()
    });
    
    return getTimestampConfig();
    
  } catch (error) {
    logActivity('ERROR', 'Failed to update timestamp configuration', {
      error: error.toString()
    });
    throw error;
  }
}
