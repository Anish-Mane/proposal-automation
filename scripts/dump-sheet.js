
const { google } = require('googleapis');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function checkSheet() {
    const auth = new google.auth.GoogleAuth({
        credentials: { client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL, private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n') },
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    const sheets = google.sheets({ version: 'v4', auth });
    const spreadsheetId = process.argv[2] || process.env.GOOGLE_INVENTORY_SHEET_ID;
    console.log(`Dumping sheet: ${spreadsheetId}`);
    const meta = await sheets.spreadsheets.get({ spreadsheetId });
    const titles = meta.data.sheets.map(s => s.properties.title);
    const results = {};
    for (const title of titles) {
        const response = await sheets.spreadsheets.values.get({ spreadsheetId, range: `'${title}'!A1:Z2` });
        results[title] = response.data.values || [];
    }
    fs.writeFileSync('debug_sheet.json', JSON.stringify(results, null, 2));
}
checkSheet();
