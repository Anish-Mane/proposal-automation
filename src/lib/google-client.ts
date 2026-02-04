import { google } from 'googleapis';

if (!process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY) {
    throw new Error('Missing Google Service Account credentials in .env');
}

// Handle private key newlines for Vercel/Env variables
const privateKey = process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n');

export const googleAuth = new google.auth.GoogleAuth({
    credentials: {
        client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        private_key: privateKey,
    },
    scopes: [
        'https://www.googleapis.com/auth/spreadsheets',
        'https://www.googleapis.com/auth/drive.readonly',
    ],
});
