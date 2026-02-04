const dotenv = require('dotenv');
dotenv.config({ path: '.env' });
const { google } = require('googleapis');

async function testConnection() {
    console.log("Testing Google Cloud Connection...");

    // 1. Auth Headers
    const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
    const sheetId = process.env.GOOGLE_INVENTORY_SHEET_ID;

    if (!email || !key || !sheetId) {
        console.error("❌ Missing environment variables!");
        return;
    }

    const auth = new google.auth.GoogleAuth({
        credentials: { client_email: email, private_key: key },
        scopes: ['https://www.googleapis.com/auth/spreadsheets']
    });

    const sheets = google.sheets({ version: 'v4', auth });

    // 2. Test 'Latest Working' parsing
    try {
        console.log("--- Latest Working (Peek A1:E15) ---");
        const res = await sheets.spreadsheets.values.get({
            spreadsheetId: sheetId,
            range: "'Latest Working'!A1:E15"
        });
        const rows = res.data.values || [];
        rows.forEach((row, i) => {
            const name = row[0] || '';
            const qty = row[3] || ''; // Col D

            let type = "ITEM";
            if (name && (!qty || qty.trim() === '')) type = "CATEGORY [HEADER]";
            if (!name) type = "EMPTY";

            console.log(`Row ${i + 1}: [${type}] ${name} | Qty: ${qty}`);
        });
    } catch (error) {
        console.error("❌ Failed to fetch 'Latest Working':", error.message);
    }

    // 3. Test 'Office Assets' parsing
    try {
        console.log("\n--- Office Assets (Peek B1:E10) ---");
        // Since name is Col B (index 1 in A:E), we fetch A:E to align with logic
        const res = await sheets.spreadsheets.values.get({
            spreadsheetId: sheetId,
            range: "'Office Assets'!A1:E10"
        });
        const rows = res.data.values || [];
        rows.forEach((row, i) => {
            const name = row[1]; // Col B
            const qty = row[4];  // Col E
            console.log(`Row ${i + 1}: Name=${name} | Qty=${qty}`);
        });
    } catch (error) {
        console.error("❌ Failed to fetch 'Office Assets':", error.message);
    }
}

testConnection();
