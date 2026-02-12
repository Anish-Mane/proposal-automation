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
        const spreadsheetId = process.env.GOOGLE_INVENTORY_SHEET_ID;

        console.log('Fetching Latest Working...');
        const res = await sheets.spreadsheets.values.get({
            spreadsheetId,
            range: "'Latest Working'!A:D",
        });

        const rows = res.data.values;
        if (!rows || rows.length === 0) {
            console.log('No data found.');
            return;
        }

        console.log(`Found ${rows.length} rows.`);
        let items = 0;
        let categories = 0;

        let currentCategory = 'General';

        // Logic match with src/lib/google-sheets.ts
        for (let i = 1; i < rows.length; i++) {
            const row = rows[i];
            const name = row[1] ? String(row[1]).trim() : ''; // Col B
            if (!name) continue;

            const rawQty = row[4]; // Col E
            const isHeader = !rawQty || String(rawQty).trim() === '';
            const rowCat = row[0] ? String(row[0]).trim() : '';

            if (isHeader && rowCat) {
                currentCategory = rowCat;
                categories++;
            } else {
                items++;
                if (items <= 5) {
                    console.log(`Item: ${name} | Qty: ${rawQty} | Cat: ${rowCat || currentCategory}`);
                }
            }
        }

        console.log(`\nSummary:`);
        console.log(`Categories detected: ${categories}`);
        console.log(`Items detected: ${items}`);

        if (items > 0) {
            console.log('✅ Inventory parsing logic appears correct.');
        } else {
            console.error('❌ No items detected. Check column mapping or sheet structure.');
        }

    } catch (err) {
        console.error('Error:', err);
    }
}

test();
