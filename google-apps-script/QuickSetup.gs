/**
 * Quick Setup Script for Smartsheet to Google Sheets Integration
 * Run this function to set up the integration quickly
 */

/**
 * Quick setup function - configures everything in one go
 */
function quickSetup() {
  try {
    console.log('Starting quick setup...');
    
    // Step 1: Create required sheets
    setup();
    console.log('✓ Sheets created');
    
    // Step 2: Create mappings automatically if enabled, else samples
    if (typeof CONFIG !== 'undefined' && CONFIG.AUTO_MAPPING_ENABLED) {
      try {
        const created = autoCreateMappings({ includeAllSources: CONFIG.MULTI_SMARTSHEET_ENABLED, googleSheetName: 'Software_Timeline' });
        console.log(`✓ Automatic mappings created (${created})`);
      } catch (err) {
        console.log('⚠️  Auto mapping failed, falling back to sample mappings');
        createSampleMapping();
        console.log('✓ Sample mappings created');
      }
    } else {
      createSampleMapping();
      console.log('✓ Sample mappings created');
    }
    
    // Step 3: Test the configuration
    const testResult = testIntegration();
    console.log('✓ Integration test completed');
    
    // Step 4: Get status
    const status = getIntegrationStatus();
    console.log('✓ Status retrieved');
    
    // Display results
    console.log('\n=== SETUP COMPLETE ===');
    console.log('Configuration Status:', status.isConfigured ? '✓ Configured' : '✗ Not Configured');
    console.log('Mappings Created:', status.mappingCount);
    console.log('Log Entries:', status.logCount);
    
    if (!status.isConfigured) {
      console.log('\n⚠️  IMPORTANT: You need to configure the following:');
      console.log('1. Update CONFIG.SMARTSHEET_ACCESS_TOKEN with your Smartsheet access token');
      console.log('2. Update CONFIG.SMARTSHEET_SHEET_ID with your Smartsheet sheet ID');
      console.log('3. Deploy the web app and get the webhook URL');
      console.log('4. Set up the webhook in Smartsheet');
    }
    
    console.log('\nNext steps:');
    console.log('1. Update the CONFIG object with your Smartsheet credentials');
    console.log('2. Deploy the web app (Deploy → New deployment → Web app)');
    console.log('3. Set up the webhook in Smartsheet using the web app URL');
    console.log('4. Update the cell mappings in the "CellMapping" sheet');
    console.log('5. Test the integration with testIntegration()');
    
    return {
      success: true,
      status: status,
      message: 'Quick setup completed successfully'
    };
    
  } catch (error) {
    console.error('Quick setup failed:', error);
    return {
      success: false,
      error: error.toString(),
      message: 'Quick setup failed'
    };
  }
}

/**
 * Configuration wizard - guides user through setup
 */
function configurationWizard() {
  try {
    console.log('=== SMARTSHEET TO GOOGLE SHEETS INTEGRATION WIZARD ===\n');
    
    // Step 1: Check current configuration
    console.log('Step 1: Checking current configuration...');
    const status = getIntegrationStatus();
    
    if (status.isConfigured) {
      console.log('✓ Configuration appears to be set up');
    } else {
      console.log('✗ Configuration not complete');
      console.log('You need to update the CONFIG object with:');
      console.log('- SMARTSHEET_ACCESS_TOKEN');
      console.log('- SMARTSHEET_SHEET_ID');
    }
    
    // Step 2: Check sheets
    console.log('\nStep 2: Checking required sheets...');
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const mappingSheet = spreadsheet.getSheetByName(CONFIG.MAPPING_SHEET_NAME);
    const logSheet = spreadsheet.getSheetByName(CONFIG.LOG_SHEET_NAME);
    
    if (mappingSheet) {
      console.log('✓ Mapping sheet exists');
    } else {
      console.log('✗ Mapping sheet missing - will create');
    }
    
    if (logSheet) {
      console.log('✓ Log sheet exists');
    } else {
      console.log('✗ Log sheet missing - will create');
    }
    
    // Step 3: Test Smartsheet connection
    console.log('\nStep 3: Testing Smartsheet connection...');
    if (status.isConfigured) {
      const smartsheetInfo = getSmartsheetInfo();
      if (smartsheetInfo) {
        console.log('✓ Smartsheet connection successful');
        console.log(`  Sheet: ${smartsheetInfo.sheetName}`);
        console.log(`  Columns: ${smartsheetInfo.totalColumns}`);
        console.log(`  Rows: ${smartsheetInfo.totalRows}`);
      } else {
        console.log('✗ Smartsheet connection failed');
      }
    } else {
      console.log('⚠️  Skipping - configuration not complete');
    }
    
    // Step 4: Check mappings
    console.log('\nStep 4: Checking cell mappings...');
    if (mappingSheet) {
      const mappingCount = mappingSheet.getLastRow() - 1;
      console.log(`✓ Found ${mappingCount} mappings`);
      
      if (mappingCount === 0) {
        console.log('⚠️  No mappings found - you may want to create some');
      }
    } else {
      console.log('✗ No mapping sheet found');
    }
    
    // Step 5: Recommendations
    console.log('\nStep 5: Recommendations...');
    
    if (!status.isConfigured) {
      console.log('1. Update the CONFIG object with your Smartsheet credentials');
    }
    
    if (!mappingSheet || mappingSheet.getLastRow() <= 1) {
      console.log('2. Run createSampleMapping() to create example mappings');
    }
    
    console.log('3. Deploy the web app to get a webhook URL');
    console.log('4. Set up the webhook in Smartsheet');
    console.log('5. Test the integration with testIntegration()');
    
    console.log('\n=== WIZARD COMPLETE ===');
    
    return {
      success: true,
      status: status,
      recommendations: [
        'Update CONFIG with Smartsheet credentials',
        'Create cell mappings',
        'Deploy web app',
        'Set up webhook',
        'Test integration'
      ]
    };
    
  } catch (error) {
    console.error('Configuration wizard failed:', error);
    return {
      success: false,
      error: error.toString()
    };
  }
}

/**
 * Validate configuration and provide detailed feedback
 */
function validateConfiguration() {
  try {
    console.log('=== CONFIGURATION VALIDATION ===\n');
    
    const results = {
      config: {},
      sheets: {},
      mappings: {},
      api: {},
      overall: true
    };
    
    // Check configuration
    console.log('1. Configuration Check:');
    results.config.accessToken = !!CONFIG.SMARTSHEET_ACCESS_TOKEN && CONFIG.SMARTSHEET_ACCESS_TOKEN !== 'YOUR_SMARTSHEET_ACCESS_TOKEN';
    results.config.sheetId = !!CONFIG.SMARTSHEET_SHEET_ID && CONFIG.SMARTSHEET_SHEET_ID !== 'YOUR_SMARTSHEET_SHEET_ID';
    
    console.log(`   Access Token: ${results.config.accessToken ? '✓' : '✗'}`);
    console.log(`   Sheet ID: ${results.config.sheetId ? '✓' : '✗'}`);
    
    // Check sheets
    console.log('\n2. Sheets Check:');
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const mappingSheet = spreadsheet.getSheetByName(CONFIG.MAPPING_SHEET_NAME);
    const logSheet = spreadsheet.getSheetByName(CONFIG.LOG_SHEET_NAME);
    
    results.sheets.mappingSheet = !!mappingSheet;
    results.sheets.logSheet = !!logSheet;
    
    console.log(`   Mapping Sheet: ${results.sheets.mappingSheet ? '✓' : '✗'}`);
    console.log(`   Log Sheet: ${results.sheets.logSheet ? '✓' : '✗'}`);
    
    // Check mappings
    console.log('\n3. Mappings Check:');
    if (mappingSheet) {
      const mappingCount = mappingSheet.getLastRow() - 1;
      results.mappings.count = mappingCount;
      results.mappings.hasMappings = mappingCount > 0;
      
      console.log(`   Mappings Found: ${mappingCount}`);
      
      if (mappingCount > 0) {
        const validation = validateMappings();
        results.mappings.valid = validation.isValid;
        console.log(`   Valid Mappings: ${validation.isValid ? '✓' : '✗'}`);
        
        if (!validation.isValid) {
          console.log(`   Errors: ${validation.errors.length}`);
          console.log(`   Warnings: ${validation.warnings.length}`);
        }
      }
    } else {
      results.mappings.count = 0;
      results.mappings.hasMappings = false;
      console.log('   No mapping sheet found');
    }
    
    // Check API connection
    console.log('\n4. API Connection Check:');
    if (results.config.accessToken && results.config.sheetId) {
      const smartsheetInfo = getSmartsheetInfo();
      results.api.connected = !!smartsheetInfo;
      
      if (smartsheetInfo) {
        console.log('   ✓ Connected to Smartsheet');
        console.log(`   Sheet: ${smartsheetInfo.sheetName}`);
        console.log(`   Columns: ${smartsheetInfo.totalColumns}`);
        console.log(`   Rows: ${smartsheetInfo.totalRows}`);
      } else {
        console.log('   ✗ Failed to connect to Smartsheet');
      }
    } else {
      results.api.connected = false;
      console.log('   ⚠️  Skipped - configuration incomplete');
    }
    
    // Overall assessment
    console.log('\n5. Overall Assessment:');
    results.overall = results.config.accessToken && 
                     results.config.sheetId && 
                     results.sheets.mappingSheet && 
                     results.sheets.logSheet && 
                     results.mappings.hasMappings && 
                     results.api.connected;
    
    console.log(`   Integration Ready: ${results.overall ? '✓' : '✗'}`);
    
    if (results.overall) {
      console.log('\n🎉 Your integration is ready to use!');
    } else {
      console.log('\n⚠️  Some issues need to be resolved:');
      
      if (!results.config.accessToken || !results.config.sheetId) {
        console.log('   - Update CONFIG with Smartsheet credentials');
      }
      
      if (!results.sheets.mappingSheet || !results.sheets.logSheet) {
        console.log('   - Run setup() to create required sheets');
      }
      
      if (!results.mappings.hasMappings) {
        console.log('   - Create cell mappings in the mapping sheet');
      }
      
      if (!results.api.connected) {
        console.log('   - Check Smartsheet credentials and sheet ID');
      }
    }
    
    return results;
    
  } catch (error) {
    console.error('Configuration validation failed:', error);
    return {
      error: error.toString(),
      overall: false
    };
  }
}
