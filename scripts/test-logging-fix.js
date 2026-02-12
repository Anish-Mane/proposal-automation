
const { google } = require('googleapis');
const dotenv = require('dotenv');
const path = require('path');
const sheetLib = require('../src/lib/google-sheets');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function verifyLogging() {
    console.log('--- STARTING LOGGING VERIFICATION ---');
    const projectName = 'VERIFY_LOG_FIX_' + Date.now();

    try {
        console.log(`1. Creating project: ${projectName}`);
        await sheetLib.createProjectTab(projectName, [{ name: 'Test Battery', quantity: 5 }]);

        console.log('2. Logging Purchase (should go to A3)');
        await sheetLib.logPurchase(projectName, {
            date: '2026-02-11',
            component: 'Battery',
            qty: 10,
            receivedBy: 'Admin',
            invoiceNo: 'VERIFY-001',
            unitPrice: 500
        });

        console.log('3. Logging Consumption (should go to L3, NOT A4)');
        await sheetLib.logConsumption(projectName, {
            date: '2026-02-11',
            component: 'Battery',
            qty: 2,
            engineer: 'Eng-01'
        });

        console.log('4. Fetching Logs to verify placement');
        const logs = await sheetLib.getProjectLogs(projectName);
        console.log('Purchases:', JSON.stringify(logs.purchases, null, 2));
        console.log('Consumptions:', JSON.stringify(logs.consumptions, null, 2));

        if (logs.purchases.length === 1 && logs.consumptions.length === 1) {
            console.log('✅ Success: Logs are separated correctly.');
            if (logs.purchases[0].category) {
                console.log('✅ Success: Metadata (Category) was auto-populated.');
            } else {
                console.log('⚠️ Warning: Category was empty. Check if "Battery" exists in your Master Inventory.');
            }
        } else {
            console.error('❌ Failure: Log counts mismatch.');
        }

    } catch (err) {
        console.error('Verification Error:', err);
    }
}

verifyLogging();
