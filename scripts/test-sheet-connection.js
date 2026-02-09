require('dotenv').config();
const { google } = require('googleapis');

async function test() {
    console.log('Checking environment variables...');
    const required = ['GOOGLE_SERVICE_ACCOUNT_EMAIL', 'GOOGLE_PRIVATE_KEY', 'GOOGLE_INVENTORY_SHEET_ID'];
    const missing = required.filter(k => !process.env[k]);

    if (missing.length) {
        console.error('Missing variables:', missing.join(', '));
        process.exit(1);
    }

    try {
        const key = process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n');
        const auth = new google.auth.GoogleAuth({
            credentials: {
                client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
                private_key: key,
            },
            scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        });

        const sheets = google.sheets({ version: 'v4', auth });
        const id = process.env.GOOGLE_INVENTORY_SHEET_ID;

        console.log(`Connecting to sheet ID: ${id}...`);
        const res = await sheets.spreadsheets.get({ spreadsheetId: id });
        console.log(`✅ Success! Connected to sheet: "${res.data.properties.title}"`);
        console.log(`URL: ${res.data.spreadsheetUrl}`);
    } catch (err) {
        console.error('❌ Connection failed:', err.message);
        if (err.response) {
            console.error('Details:', JSON.stringify(err.response.data, null, 2));
        }
        process.exit(1);
    }
}

test();
