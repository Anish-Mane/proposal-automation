
const { google } = require('googleapis');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function checkSheet() {
    const auth = new google.auth.GoogleAuth({
        credentials: {
            client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
            private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        },
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });
    const spreadsheetId = process.env.GOOGLE_INVENTORY_SHEET_ID;

    try {
        const meta = await sheets.spreadsheets.get({ spreadsheetId });
        const titles = meta.data.sheets.map(s => s.properties.title);
        console.log('JSON_START');
        console.log(JSON.stringify({ titles }, null, 2));

        const results = {};
        for (const title of titles) {
            try {
                const response = await sheets.spreadsheets.values.get({
                    spreadsheetId,
                    range: `'${title}'!A1:Z1`,
                });
                results[title] = response.data.values ? response.data.values[0] : [];
            } catch (e) {
                results[title] = 'ERROR: ' + e.message;
            }
        }
        console.log('HEADERS_START');
        console.log(JSON.stringify(results, null, 2));
        console.log('JSON_END');
    } catch (err) {
        console.error('CRITICAL_ERROR:', err.message);
    }
}

checkSheet();
