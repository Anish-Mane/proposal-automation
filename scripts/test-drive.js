const dotenv = require('dotenv');
dotenv.config({ path: '.env' });
const { google } = require('googleapis');

async function testDrive() {
    console.log("Testing Google Drive Connection...");

    const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
    const folderId = process.env.GOOGLE_ESTIMATES_FOLDER_ID;

    if (!email || !key || !folderId) {
        console.error("❌ Missing environment variables!");
        return;
    }

    const auth = new google.auth.GoogleAuth({
        credentials: { client_email: email, private_key: key },
        scopes: ['https://www.googleapis.com/auth/drive.readonly']
    });

    const drive = google.drive({ version: 'v3', auth });

    try {
        console.log(`Listing files in folder: ${folderId}`);
        const res = await drive.files.list({
            q: `'${folderId}' in parents and trashed = false`,
            fields: 'files(id, name, mimeType)',
            orderBy: 'modifiedTime desc',
            supportsAllDrives: true,
            includeItemsFromAllDrives: true
        });

        const files = res.data.files || [];
        console.log(`Found ${files.length} files.`);
        files.forEach(f => console.log(` - ${f.name} (${f.mimeType})`));

    } catch (error) {
        console.error("❌ Drive Error:", error.message);
    }
}

testDrive();
