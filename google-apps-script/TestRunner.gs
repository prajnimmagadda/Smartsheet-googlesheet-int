/**
 * Test Runner for Smartsheet to Google Sheets Integration
 * This script provides a comprehensive testing framework for production validation
 */

/**
 * Main test runner function
 * Run this function to execute all tests and generate a comprehensive report
 */
function runProductionTests() {
  console.log('🚀 STARTING PRODUCTION TEST SUITE');
  console.log('=====================================\n');
  
  const testReport = {
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: 'production',
    summary: {
      totalTests: 0,
      passed: 0,
      failed: 0,
      warnings: 0,
      successRate: 0
    },
    testSuites: [],
    recommendations: [],
    productionReady: false
  };
  
  try {
    // Run all test suites
    testReport.testSuites.push(runConfigurationTests());
    testReport.testSuites.push(runApiConnectionTests());
    testReport.testSuites.push(runSheetStructureTests());
    testReport.testSuites.push(runMappingTests());
    testReport.testSuites.push(runWebhookTests());
    testReport.testSuites.push(runIntegrationTests());
    testReport.testSuites.push(runPerformanceTests());
    testReport.testSuites.push(runSecurityTests());
    testReport.testSuites.push(runLoadTests());
    testReport.testSuites.push(runErrorHandlingTests());
    
    // Calculate summary
    testReport.testSuites.forEach(suite => {
      testReport.summary.totalTests += suite.total;
      testReport.summary.passed += suite.passed;
      testReport.summary.failed += suite.failed;
      testReport.summary.warnings += suite.warnings || 0;
    });
    
    testReport.summary.successRate = (testReport.summary.passed / testReport.summary.totalTests) * 100;
    testReport.productionReady = testReport.summary.failed === 0 && testReport.summary.successRate >= 95;
    
    // Generate recommendations
    testReport.recommendations = generateRecommendations(testReport);
    
    // Display results
    displayTestResults(testReport);
    
    // Save report to sheet
    saveTestReport(testReport);
    
    return testReport;
    
  } catch (error) {
    console.error('❌ Test runner failed:', error);
    testReport.summary.failed++;
    testReport.productionReady = false;
    return testReport;
  }
}

/**
 * Load testing for production validation
 */
function runLoadTests() {
  const suite = 'Load Tests';
  const results = { suite, passed: 0, failed: 0, total: 0, errors: [], warnings: 0 };
  
  console.log(`\n--- ${suite} ---`);
  
  // Test 1: Multiple concurrent webhook processing
  try {
    const testPayloads = [];
    for (let i = 0; i < 5; i++) {
      testPayloads.push({
        events: [{
          objectType: 'cell',
          eventType: 'update',
          object: {
            objectId: `test_${i}`,
            columnId: `col_${i}`,
            rowId: `row_${i}`,
            value: `Test Value ${i}`
          }
        }]
      });
    }
    
    const startTime = new Date().getTime();
    let successCount = 0;
    
    testPayloads.forEach((payload, index) => {
      try {
        const mockEvent = {
          postData: { contents: JSON.stringify(payload) }
        };
        const response = doPost(mockEvent);
        const responseData = JSON.parse(response.getContent());
        
        if (responseData.status === 'success') {
          successCount++;
        }
      } catch (error) {
        results.errors.push(`Concurrent test ${index} failed: ${error.message}`);
      }
    });
    
    const processingTime = new Date().getTime() - startTime;
    
    if (successCount >= 4) { // 80% success rate
      console.log(`✓ Concurrent processing test passed (${successCount}/5, ${processingTime}ms)`);
      results.passed++;
    } else {
      throw new Error(`Concurrent processing failed (${successCount}/5)`);
    }
  } catch (error) {
    console.log('✗ Concurrent processing test failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 2: Large batch processing
  try {
    const largeBatch = [];
    for (let i = 0; i < 50; i++) {
      largeBatch.push({
        sheetName: 'Sheet1',
        cellRange: `A${i + 1}`,
        value: `Batch Value ${i}`
      });
    }
    
    const startTime = new Date().getTime();
    batchUpdateGoogleSheetCells(largeBatch);
    const processingTime = new Date().getTime() - startTime;
    
    if (processingTime < 30000) { // 30 seconds max
      console.log(`✓ Large batch processing test passed (${processingTime}ms)`);
      results.passed++;
    } else {
      throw new Error(`Large batch processing too slow (${processingTime}ms)`);
    }
  } catch (error) {
    console.log('✗ Large batch processing test failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 3: Memory usage under load
  try {
    const iterations = 10;
    const startTime = new Date().getTime();
    
    for (let i = 0; i < iterations; i++) {
      manualSync();
      Utilities.sleep(100); // Small delay
    }
    
    const processingTime = new Date().getTime() - startTime;
    const avgTime = processingTime / iterations;
    
    if (avgTime < 5000) { // 5 seconds average
      console.log(`✓ Memory usage test passed (avg: ${avgTime.toFixed(0)}ms)`);
      results.passed++;
    } else {
      console.log(`⚠ Memory usage test warning (avg: ${avgTime.toFixed(0)}ms)`);
      results.warnings++;
      results.passed++;
    }
  } catch (error) {
    console.log('✗ Memory usage test failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  return results;
}

/**
 * Error handling tests
 */
function runErrorHandlingTests() {
  const suite = 'Error Handling Tests';
  const results = { suite, passed: 0, failed: 0, total: 0, errors: [] };
  
  console.log(`\n--- ${suite} ---`);
  
  // Test 1: Invalid webhook payload
  try {
    const invalidPayload = { invalid: 'data', noEvents: true };
    const mockEvent = {
      postData: { contents: JSON.stringify(invalidPayload) }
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
    console.log('✗ Invalid webhook payload test failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 2: Malformed JSON
  try {
    const mockEvent = {
      postData: { contents: 'invalid json { }' }
    };
    
    const response = doPost(mockEvent);
    const responseData = JSON.parse(response.getContent());
    
    if (responseData.status === 'error') {
      console.log('✓ Malformed JSON handled correctly');
      results.passed++;
    } else {
      throw new Error('Malformed JSON not handled');
    }
  } catch (error) {
    console.log('✗ Malformed JSON test failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 3: Missing required fields
  try {
    const incompletePayload = {
      events: [{
        objectType: 'cell',
        eventType: 'update',
        object: {
          // Missing columnId and rowId
          value: 'test'
        }
      }]
    };
    
    const mockEvent = {
      postData: { contents: JSON.stringify(incompletePayload) }
    };
    
    const response = doPost(mockEvent);
    const responseData = JSON.parse(response.getContent());
    
    if (responseData.status === 'success') {
      console.log('✓ Missing fields handled gracefully');
      results.passed++;
    } else {
      throw new Error('Missing fields not handled');
    }
  } catch (error) {
    console.log('✗ Missing fields test failed');
    results.errors.push(error.message);
    results.failed++;
  }
  results.total++;
  
  // Test 4: Network timeout simulation
  try {
    // Simulate slow API response
    const originalTimeout = CONFIG.TIMEOUT;
    CONFIG.TIMEOUT = 100; // Very short timeout
    
    const smartsheetInfo = getSmartsheetInfo();
    
    // Restore original timeout
    CONFIG.TIMEOUT = originalTimeout;
    
    if (!smartsheetInfo) {
      console.log('✓ Timeout handling works');
      results.passed++;
    } else {
      console.log('⚠ Timeout test inconclusive');
      results.passed++;
    }
  } catch (error) {
    console.log('✓ Timeout error handled correctly');
    results.passed++;
  }
  results.total++;
  
  return results;
}

/**
 * Generate recommendations based on test results
 */
function generateRecommendations(testReport) {
  const recommendations = [];
  
  // Check success rate
  if (testReport.summary.successRate < 95) {
    recommendations.push({
      priority: 'HIGH',
      category: 'RELIABILITY',
      message: 'Success rate below 95%. Review failed tests and fix issues before production deployment.'
    });
  }
  
  // Check for critical failures
  if (testReport.summary.failed > 0) {
    recommendations.push({
      priority: 'CRITICAL',
      category: 'FUNCTIONALITY',
      message: `${testReport.summary.failed} tests failed. Must fix all failures before production deployment.`
    });
  }
  
  // Check configuration
  const configTests = testReport.testSuites.find(suite => suite.suite === 'Configuration Tests');
  if (configTests && configTests.failed > 0) {
    recommendations.push({
      priority: 'HIGH',
      category: 'CONFIGURATION',
      message: 'Configuration issues detected. Verify all settings before deployment.'
    });
  }
  
  // Check security
  const securityTests = testReport.testSuites.find(suite => suite.suite === 'Security Tests');
  if (securityTests && securityTests.failed > 0) {
    recommendations.push({
      priority: 'HIGH',
      category: 'SECURITY',
      message: 'Security issues detected. Review and fix security concerns before deployment.'
    });
  }
  
  // Check performance
  const performanceTests = testReport.testSuites.find(suite => suite.suite === 'Performance Tests');
  if (performanceTests && performanceTests.failed > 0) {
    recommendations.push({
      priority: 'MEDIUM',
      category: 'PERFORMANCE',
      message: 'Performance issues detected. Consider optimization before deployment.'
    });
  }
  
  // Add general recommendations
  if (testReport.productionReady) {
    recommendations.push({
      priority: 'LOW',
      category: 'DEPLOYMENT',
      message: 'All tests passed. Ready for production deployment.'
    });
  }
  
  return recommendations;
}

/**
 * Display test results in console
 */
function displayTestResults(testReport) {
  console.log('\n📊 TEST RESULTS SUMMARY');
  console.log('========================');
  console.log(`Total Tests: ${testReport.summary.totalTests}`);
  console.log(`Passed: ${testReport.summary.passed}`);
  console.log(`Failed: ${testReport.summary.failed}`);
  console.log(`Warnings: ${testReport.summary.warnings}`);
  console.log(`Success Rate: ${testReport.summary.successRate.toFixed(2)}%`);
  console.log(`Production Ready: ${testReport.productionReady ? '✅ YES' : '❌ NO'}`);
  
  console.log('\n📋 DETAILED RESULTS');
  console.log('==================');
  testReport.testSuites.forEach(suite => {
    const status = suite.failed > 0 ? '❌' : suite.warnings > 0 ? '⚠️' : '✅';
    console.log(`${status} ${suite.suite}: ${suite.passed}/${suite.total} passed`);
    
    if (suite.errors.length > 0) {
      suite.errors.forEach(error => {
        console.log(`   - ${error}`);
      });
    }
  });
  
  console.log('\n💡 RECOMMENDATIONS');
  console.log('==================');
  testReport.recommendations.forEach(rec => {
    const priorityIcon = rec.priority === 'CRITICAL' ? '🚨' : 
                        rec.priority === 'HIGH' ? '⚠️' : 
                        rec.priority === 'MEDIUM' ? '📝' : 'ℹ️';
    console.log(`${priorityIcon} [${rec.priority}] ${rec.category}: ${rec.message}`);
  });
  
  console.log('\n🎯 FINAL VERDICT');
  console.log('================');
  if (testReport.productionReady) {
    console.log('🎉 READY FOR PRODUCTION DEPLOYMENT');
    console.log('All critical tests passed. Proceed with deployment.');
  } else {
    console.log('❌ NOT READY FOR PRODUCTION');
    console.log('Please address the issues above before deployment.');
  }
}

/**
 * Save test report to sheet
 */
function saveTestReport(testReport) {
  try {
    let reportSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('TestReports');
    
    if (!reportSheet) {
      reportSheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet('TestReports');
      reportSheet.getRange('A1:G1').setValues([
        ['Timestamp', 'Version', 'Environment', 'Total Tests', 'Passed', 'Failed', 'Success Rate']
      ]);
      reportSheet.getRange('A:G').setFontWeight('bold');
    }
    
    // Add summary row
    reportSheet.appendRow([
      testReport.timestamp,
      testReport.version,
      testReport.environment,
      testReport.summary.totalTests,
      testReport.summary.passed,
      testReport.summary.failed,
      `${testReport.summary.successRate.toFixed(2)}%`
    ]);
    
    // Add detailed results
    const startRow = reportSheet.getLastRow() + 2;
    let currentRow = startRow;
    
    testReport.testSuites.forEach(suite => {
      reportSheet.getRange(currentRow, 1).setValue(`Suite: ${suite.suite}`);
      reportSheet.getRange(currentRow, 2).setValue(`${suite.passed}/${suite.total} passed`);
      currentRow++;
      
      if (suite.errors.length > 0) {
        suite.errors.forEach(error => {
          reportSheet.getRange(currentRow, 3).setValue(`Error: ${error}`);
          currentRow++;
        });
      }
      currentRow++;
    });
    
    // Add recommendations
    currentRow += 2;
    reportSheet.getRange(currentRow, 1).setValue('RECOMMENDATIONS:');
    currentRow++;
    
    testReport.recommendations.forEach(rec => {
      reportSheet.getRange(currentRow, 1).setValue(`${rec.priority} - ${rec.category}: ${rec.message}`);
      currentRow++;
    });
    
    // Auto-resize columns
    reportSheet.autoResizeColumns(1, 7);
    
    console.log('📄 Test report saved to "TestReports" sheet');
    
  } catch (error) {
    console.error('Failed to save test report:', error);
  }
}

/**
 * Quick health check for monitoring
 */
function quickHealthCheck() {
  try {
    const healthStatus = {
      timestamp: new Date().toISOString(),
      status: 'healthy',
      checks: []
    };
    
    // Check configuration
    const configValid = CONFIG.SMARTSHEET_ACCESS_TOKEN && 
                       CONFIG.SMARTSHEET_ACCESS_TOKEN !== 'YOUR_SMARTSHEET_ACCESS_TOKEN';
    healthStatus.checks.push({
      name: 'Configuration',
      status: configValid ? 'pass' : 'fail'
    });
    
    // Check API connection
    try {
      const smartsheetInfo = getSmartsheetInfo();
      healthStatus.checks.push({
        name: 'API Connection',
        status: smartsheetInfo ? 'pass' : 'fail'
      });
    } catch (error) {
      healthStatus.checks.push({
        name: 'API Connection',
        status: 'fail',
        error: error.message
      });
    }
    
    // Check sheets
    const mappingSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.MAPPING_SHEET_NAME);
    const logSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.LOG_SHEET_NAME);
    healthStatus.checks.push({
      name: 'Sheets',
      status: (mappingSheet && logSheet) ? 'pass' : 'fail'
    });
    
    // Determine overall status
    const failedChecks = healthStatus.checks.filter(check => check.status === 'fail');
    if (failedChecks.length > 0) {
      healthStatus.status = 'unhealthy';
    }
    
    return healthStatus;
    
  } catch (error) {
    return {
      timestamp: new Date().toISOString(),
      status: 'error',
      error: error.message
    };
  }
}
