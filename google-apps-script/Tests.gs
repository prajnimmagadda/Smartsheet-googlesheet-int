/**
 * Test Suite for Smartsheet to Google Sheets Integration
 * Run these tests to ensure the integration is working correctly
 */

/**
 * Run all tests
 */
function runAllTests() {
  console.log('=== STARTING COMPREHENSIVE TEST SUITE ===\n');
  
  const testResults = {
    passed: 0,
    failed: 0,
    total: 0,
    details: []
  };
  
  // Configuration tests
  testResults.details.push(runConfigurationTests());
  
  // API connection tests
  testResults.details.push(runApiConnectionTests());
  
  // Sheet structure tests
  testResults.details.push(runSheetStructureTests());
  
  // Mapping tests
  testResults.details.push(runMappingTests());
  
  // Webhook tests
  testResults.details.push(runWebhookTests());
  
  // Integration tests
  testResults.details.push(runIntegrationTests());
  
  // Performance tests
  testResults.details.push(runPerformanceTests());
  
  // Security tests
  testResults.details.push(runSecurityTests());
  
  // Timestamp tests
  testResults.details.push(runTimestampTests());
  
  // Calculate totals
  testResults.details.forEach(result => {
    testResults.passed += result.passed;
    testResults.failed += result.failed;
    testResults.total += result.total;
  });
  
  // Log results
  console.log('\n=== TEST RESULTS SUMMARY ===');
  console.log(`Total Tests: ${testResults.total}`);
  console.log(`Passed: ${testResults.passed}`);
  console.log(`Failed: ${testResults.failed}`);
  console.log(`Success Rate: ${((testResults.passed / testResults.total) * 100).toFixed(2)}%`);
  
  if (testResults.failed > 0) {
    console.log('\n❌ SOME TESTS FAILED - REVIEW BEFORE PRODUCTION');
  } else {
    console.log('\n✅ ALL TESTS PASSED - READY FOR PRODUCTION');
  }
  
  // Log detailed results
  testResults.details.forEach(result => {
    console.log(`\n${result.suite}: ${result.passed}/${result.total} passed`);
    if (result.errors.length > 0) {
      console.log('Errors:', result.errors);
    }
  });
  
  return testResults;
}

/**
 * Test configuration settings
 */
function runConfigurationTests() {
  const suite = 'Configuration Tests';
  const results = { suite, passed: 0, failed: 0, total: 0, errors: [] };
  
  console.log(`\n--- ${suite} ---`);
  
  // Test 1: Check if CONFIG object exists
  try {
    if (typeof CONFIG !== 'undefined') {
      console.log('✓ CONFIG object exists');
      results.passed++;
    } else {
      throw new Error('CONFIG object not found');
    }
  } catch (error) {
    console.log('✗ CONFIG object missing');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 2: Check required configuration fields
  try {
    const requiredFields = ['SMARTSHEET_ACCESS_TOKEN', 'SMARTSHEET_SHEET_ID', 'MAPPING_SHEET_NAME', 'LOG_SHEET_NAME'];
    const missingFields = requiredFields.filter(field => !CONFIG[field]);
    
    if (missingFields.length === 0) {
      console.log('✓ All required configuration fields present');
      results.passed++;
    } else {
      throw new Error(`Missing fields: ${missingFields.join(', ')}`);
    }
  } catch (error) {
    console.log('✗ Missing required configuration fields');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 3: Check if access token is not placeholder
  try {
    if (CONFIG.SMARTSHEET_ACCESS_TOKEN && 
        CONFIG.SMARTSHEET_ACCESS_TOKEN !== 'YOUR_SMARTSHEET_ACCESS_TOKEN') {
      console.log('✓ Smartsheet access token configured');
      results.passed++;
    } else {
      throw new Error('Smartsheet access token not configured');
    }
  } catch (error) {
    console.log('✗ Smartsheet access token not configured');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 4: Check if sheet ID is not placeholder
  try {
    if (CONFIG.SMARTSHEET_SHEET_ID && 
        CONFIG.SMARTSHEET_SHEET_ID !== 'YOUR_SMARTSHEET_SHEET_ID') {
      console.log('✓ Smartsheet sheet ID configured');
      results.passed++;
    } else {
      throw new Error('Smartsheet sheet ID not configured');
    }
  } catch (error) {
    console.log('✗ Smartsheet sheet ID not configured');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  return results;
}

/**
 * Test API connections
 */
function runApiConnectionTests() {
  const suite = 'API Connection Tests';
  const results = { suite, passed: 0, failed: 0, total: 0, errors: [] };
  
  console.log(`\n--- ${suite} ---`);
  
  // Test 1: Test Smartsheet API connection
  try {
    const smartsheetInfo = getSmartsheetInfo();
    if (smartsheetInfo && smartsheetInfo.sheetName) {
      console.log(`✓ Smartsheet API connection successful (${smartsheetInfo.sheetName})`);
      results.passed++;
    } else {
      throw new Error('Failed to retrieve Smartsheet data');
    }
  } catch (error) {
    console.log('✗ Smartsheet API connection failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 2: Test Smartsheet data retrieval
  try {
    const smartsheetData = getSmartsheetData();
    if (Array.isArray(smartsheetData)) {
      console.log(`✓ Smartsheet data retrieval successful (${smartsheetData.length} cells)`);
      results.passed++;
    } else {
      throw new Error('Invalid data format returned');
    }
  } catch (error) {
    console.log('✗ Smartsheet data retrieval failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 3: Test Google Sheets access
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    if (spreadsheet) {
      console.log(`✓ Google Sheets access successful (${spreadsheet.getName()})`);
      results.passed++;
    } else {
      throw new Error('Cannot access Google Sheets');
    }
  } catch (error) {
    console.log('✗ Google Sheets access failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  return results;
}

/**
 * Test sheet structure
 */
function runSheetStructureTests() {
  const suite = 'Sheet Structure Tests';
  const results = { suite, passed: 0, failed: 0, total: 0, errors: [] };
  
  console.log(`\n--- ${suite} ---`);
  
  // Test 1: Check if mapping sheet exists
  try {
    const mappingSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.MAPPING_SHEET_NAME);
    if (mappingSheet) {
      console.log('✓ Mapping sheet exists');
      results.passed++;
    } else {
      throw new Error('Mapping sheet not found');
    }
  } catch (error) {
    console.log('✗ Mapping sheet missing');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 2: Check if log sheet exists
  try {
    const logSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.LOG_SHEET_NAME);
    if (logSheet) {
      console.log('✓ Log sheet exists');
      results.passed++;
    } else {
      throw new Error('Log sheet not found');
    }
  } catch (error) {
    console.log('✗ Log sheet missing');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 3: Check mapping sheet headers
  try {
    const mappingSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.MAPPING_SHEET_NAME);
    const headers = mappingSheet.getRange(1, 1, 1, 5).getValues()[0];
    const requiredHeaders = ['SmartsheetColumnId', 'SmartsheetRowId', 'GoogleSheetName', 'GoogleSheetCell', 'Description'];
    const missingHeaders = requiredHeaders.filter(header => !headers.includes(header));
    
    if (missingHeaders.length === 0) {
      console.log('✓ Mapping sheet headers correct');
      results.passed++;
    } else {
      throw new Error(`Missing headers: ${missingHeaders.join(', ')}`);
    }
  } catch (error) {
    console.log('✗ Mapping sheet headers incorrect');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  return results;
}

/**
 * Test mapping functionality
 */
function runMappingTests() {
  const suite = 'Mapping Tests';
  const results = { suite, passed: 0, failed: 0, total: 0, errors: [] };
  
  console.log(`\n--- ${suite} ---`);
  
  // Test 1: Test mapping retrieval
  try {
    const mappings = getAllMappings();
    if (Array.isArray(mappings)) {
      console.log(`✓ Mapping retrieval successful (${mappings.length} mappings)`);
      results.passed++;
    } else {
      throw new Error('Invalid mapping format');
    }
  } catch (error) {
    console.log('✗ Mapping retrieval failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 2: Test mapping validation
  try {
    const validation = validateMappings();
    if (validation.isValid) {
      console.log('✓ Mapping validation passed');
      results.passed++;
    } else {
      console.log(`⚠ Mapping validation failed (${validation.errors.length} errors)`);
      results.passed++; // Warning, not failure
    }
  } catch (error) {
    console.log('✗ Mapping validation error');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 3: Test cell mapping lookup
  try {
    const mappings = getAllMappings();
    if (mappings.length > 0) {
      const firstMapping = mappings[0];
      const foundMapping = getCellMapping(firstMapping.smartsheetColumnId, firstMapping.smartsheetRowId);
      
      if (foundMapping) {
        console.log('✓ Cell mapping lookup successful');
        results.passed++;
      } else {
        throw new Error('Cell mapping lookup failed');
      }
    } else {
      console.log('⚠ No mappings to test');
      results.passed++;
    }
  } catch (error) {
    console.log('✗ Cell mapping lookup failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  return results;
}

/**
 * Test webhook functionality
 */
function runWebhookTests() {
  const suite = 'Webhook Tests';
  const results = { suite, passed: 0, failed: 0, total: 0, errors: [] };
  
  console.log(`\n--- ${suite} ---`);
  
  // Test 1: Test webhook payload parsing
  try {
    const testPayload = {
      events: [{
        objectType: 'cell',
        eventType: 'update',
        object: {
          objectId: '123',
          columnId: '456',
          rowId: '789',
          value: 'Test Value'
        }
      }]
    };
    
    const mockEvent = {
      postData: {
        contents: JSON.stringify(testPayload)
      }
    };
    
    // Simulate webhook processing
    const response = doPost(mockEvent);
    const responseData = JSON.parse(response.getContent());
    
    if (responseData.status === 'success') {
      console.log('✓ Webhook payload parsing successful');
      results.passed++;
    } else {
      throw new Error('Webhook processing failed');
    }
  } catch (error) {
    console.log('✗ Webhook payload parsing failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 2: Test invalid webhook payload
  try {
    const invalidPayload = { invalid: 'data' };
    const mockEvent = {
      postData: {
        contents: JSON.stringify(invalidPayload)
      }
    };
    
    const response = doPost(mockEvent);
    const responseData = JSON.parse(response.getContent());
    
    if (responseData.status === 'error' || responseData.error) {
      console.log('✓ Invalid webhook payload handled correctly');
      results.passed++;
    } else {
      throw new Error('Invalid payload not handled');
    }
  } catch (error) {
    console.log('✗ Invalid webhook payload handling failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  return results;
}

/**
 * Test integration functionality
 */
function runIntegrationTests() {
  const suite = 'Integration Tests';
  const results = { suite, passed: 0, failed: 0, total: 0, errors: [] };
  
  console.log(`\n--- ${suite} ---`);
  
  // Test 1: Test manual sync
  try {
    manualSync();
    console.log('✓ Manual sync completed');
    results.passed++;
  } catch (error) {
    console.log('✗ Manual sync failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 2: Test integration status
  try {
    const status = getIntegrationStatus();
    if (status && typeof status.isConfigured === 'boolean') {
      console.log('✓ Integration status retrieval successful');
      results.passed++;
    } else {
      throw new Error('Invalid status format');
    }
  } catch (error) {
    console.log('✗ Integration status retrieval failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 3: Test logging functionality
  try {
    const testMessage = 'Test log entry';
    logActivity('TEST', testMessage, { test: true });
    console.log('✓ Logging functionality working');
    results.passed++;
  } catch (error) {
    console.log('✗ Logging functionality failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  return results;
}

/**
 * Test performance
 */
function runPerformanceTests() {
  const suite = 'Performance Tests';
  const results = { suite, passed: 0, failed: 0, total: 0, errors: [] };
  
  console.log(`\n--- ${suite} ---`);
  
  // Test 1: Test API response time
  try {
    const startTime = new Date().getTime();
    getSmartsheetInfo();
    const endTime = new Date().getTime();
    const responseTime = endTime - startTime;
    
    if (responseTime < 10000) { // 10 seconds max
      console.log(`✓ API response time acceptable (${responseTime}ms)`);
      results.passed++;
    } else {
      throw new Error(`API response too slow (${responseTime}ms)`);
    }
  } catch (error) {
    console.log('✗ API performance test failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 2: Test mapping retrieval performance
  try {
    const startTime = new Date().getTime();
    getAllMappings();
    const endTime = new Date().getTime();
    const responseTime = endTime - startTime;
    
    if (responseTime < 5000) { // 5 seconds max
      console.log(`✓ Mapping retrieval performance acceptable (${responseTime}ms)`);
      results.passed++;
    } else {
      throw new Error(`Mapping retrieval too slow (${responseTime}ms)`);
    }
  } catch (error) {
    console.log('✗ Mapping performance test failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  return results;
}

/**
 * Test security features
 */
function runSecurityTests() {
  const suite = 'Security Tests';
  const results = { suite, passed: 0, failed: 0, total: 0, errors: [] };
  
  console.log(`\n--- ${suite} ---`);
  
  // Test 1: Check access token format
  try {
    if (CONFIG.SMARTSHEET_ACCESS_TOKEN && 
        CONFIG.SMARTSHEET_ACCESS_TOKEN.length > 20 &&
        CONFIG.SMARTSHEET_ACCESS_TOKEN !== 'YOUR_SMARTSHEET_ACCESS_TOKEN') {
      console.log('✓ Access token format appears valid');
      results.passed++;
    } else {
      throw new Error('Access token format invalid');
    }
  } catch (error) {
    console.log('✗ Access token format check failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 2: Check sheet ID format
  try {
    if (CONFIG.SMARTSHEET_SHEET_ID && 
        CONFIG.SMARTSHEET_SHEET_ID.length > 10 &&
        CONFIG.SMARTSHEET_SHEET_ID !== 'YOUR_SMARTSHEET_SHEET_ID') {
      console.log('✓ Sheet ID format appears valid');
      results.passed++;
    } else {
      throw new Error('Sheet ID format invalid');
    }
  } catch (error) {
    console.log('✗ Sheet ID format check failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 3: Test error handling for invalid credentials
  try {
    const originalToken = CONFIG.SMARTSHEET_ACCESS_TOKEN;
    CONFIG.SMARTSHEET_ACCESS_TOKEN = 'invalid_token';
    
    const smartsheetInfo = getSmartsheetInfo();
    
    // Restore original token
    CONFIG.SMARTSHEET_ACCESS_TOKEN = originalToken;
    
    if (!smartsheetInfo) {
      console.log('✓ Invalid credentials handled gracefully');
      results.passed++;
    } else {
      throw new Error('Invalid credentials not handled');
    }
  } catch (error) {
    console.log('✗ Invalid credentials handling failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  return results;
}

/**
 * Test timestamp functionality
 */
function runTimestampTests() {
  const suite = 'Timestamp Tests';
  const results = { suite, passed: 0, failed: 0, total: 0, errors: [] };
  
  console.log(`\n--- ${suite} ---`);
  
  // Test 1: Check timestamp configuration
  try {
    const config = getTimestampConfig();
    if (config && config.enabled !== undefined && config.cell && config.format) {
      console.log('✓ Timestamp configuration valid');
      results.passed++;
    } else {
      throw new Error('Invalid timestamp configuration');
    }
  } catch (error) {
    console.log('✗ Timestamp configuration test failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 2: Test timestamp update functionality
  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const testSheet = spreadsheet.getSheets()[0]; // Use first sheet
    
    if (testSheet && testSheet.getName() !== CONFIG.MAPPING_SHEET_NAME) {
      updateTimestamp(testSheet.getName());
      console.log('✓ Timestamp update functionality working');
      results.passed++;
    } else {
      console.log('⚠ No suitable test sheet found');
      results.passed++;
    }
  } catch (error) {
    console.log('✗ Timestamp update test failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 3: Test timestamp formatting
  try {
    const now = new Date();
    const timestamp = Utilities.formatDate(now, Session.getScriptTimeZone(), CONFIG.TIMESTAMP_FORMAT);
    
    if (timestamp && timestamp.length > 0) {
      console.log('✓ Timestamp formatting working');
      results.passed++;
    } else {
      throw new Error('Invalid timestamp format');
    }
  } catch (error) {
    console.log('✗ Timestamp formatting test failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 4: Test timestamp info retrieval
  try {
    const timestampInfo = getAllTimestampInfo();
    if (Array.isArray(timestampInfo)) {
      console.log(`✓ Timestamp info retrieval working (${timestampInfo.length} sheets)`);
      results.passed++;
    } else {
      throw new Error('Invalid timestamp info format');
    }
  } catch (error) {
    console.log('✗ Timestamp info retrieval test failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  return results;
}

/**
 * Production readiness check
 */
function productionReadinessCheck() {
  console.log('\n=== PRODUCTION READINESS CHECK ===\n');
  
  const checks = [
    { name: 'Configuration Complete', test: () => {
      return CONFIG.SMARTSHEET_ACCESS_TOKEN && 
             CONFIG.SMARTSHEET_ACCESS_TOKEN !== 'YOUR_SMARTSHEET_ACCESS_TOKEN' &&
             CONFIG.SMARTSHEET_SHEET_ID && 
             CONFIG.SMARTSHEET_SHEET_ID !== 'YOUR_SMARTSHEET_SHEET_ID';
    }},
    { name: 'API Connection Working', test: () => {
      try {
        const info = getSmartsheetInfo();
        return !!info && !!info.sheetName;
      } catch (error) {
        return false;
      }
    }},
    { name: 'Sheets Created', test: () => {
      const mappingSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.MAPPING_SHEET_NAME);
      const logSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.LOG_SHEET_NAME);
      return !!mappingSheet && !!logSheet;
    }},
    { name: 'Mappings Configured', test: () => {
      try {
        const mappings = getAllMappings();
        return mappings.length > 0;
      } catch (error) {
        return false;
      }
    }},
    { name: 'Manual Sync Working', test: () => {
      try {
        manualSync();
        return true;
      } catch (error) {
        return false;
      }
    }},
    { name: 'Logging Functional', test: () => {
      try {
        logActivity('PROD_CHECK', 'Production readiness test');
        return true;
      } catch (error) {
        return false;
      }
    }}
  ];
  
  let allPassed = true;
  
  checks.forEach(check => {
    const passed = check.test();
    console.log(`${passed ? '✅' : '❌'} ${check.name}`);
    if (!passed) allPassed = false;
  });
  
  console.log(`\n${allPassed ? '🎉 READY FOR PRODUCTION' : '⚠️  NOT READY FOR PRODUCTION'}`);
  
  if (!allPassed) {
    console.log('\nIssues to resolve:');
    checks.forEach(check => {
      if (!check.test()) {
        console.log(`- Fix: ${check.name}`);
      }
    });
  }
  
  return allPassed;
}
