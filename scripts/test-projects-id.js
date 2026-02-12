
require('dotenv').config();
const { google } = require('googleapis');

async function test() {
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
        const spreadsheetId = process.env.PROJECTS_MASTER_SHEET_ID;
        console.log(`Checking sheet ID: ${spreadsheetId}`);

        const res = await sheets.spreadsheets.get({ spreadsheetId });
        console.log(`✅ Success! Sheet Title: ${res.data.properties.title}`);

    } catch (err) {
        console.error('❌ Error accessing PROJECTS_MASTER_SHEET_ID:', err.message);
    }
}

test();
