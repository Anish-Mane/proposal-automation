import { google } from 'googleapis';
import { googleAuth } from './google-client';
import { Readable } from 'stream';

const drive = google.drive({ version: 'v3', auth: googleAuth });

export async function uploadInvoiceFile(
    fileBuffer: Buffer,
    fileName: string,
    mimeType: string
): Promise<string | null> {
    const folderId = process.env.GOOGLE_INVOICES_FOLDER_ID || process.env.GOOGLE_ESTIMATES_FOLDER_ID;
    if (!folderId) {
        console.error('[Drive Upload] No folder ID set (GOOGLE_INVOICES_FOLDER_ID or GOOGLE_ESTIMATES_FOLDER_ID).');
        return null;
    }

    try {
        const stream = Readable.from(fileBuffer);

        const response = await drive.files.create({
            requestBody: {
                name: fileName,
                parents: [folderId],
            },
            media: {
                mimeType,
                body: stream,
            },
            fields: 'id, webViewLink',
        });

        const fileId = response.data.id;
        const webViewLink = response.data.webViewLink;

        if (!fileId) return null;

        // Make readable by anyone with the link
        await drive.permissions.create({
            fileId,
            requestBody: {
                role: 'reader',
                type: 'anyone',
            },
        });

        return webViewLink || `https://drive.google.com/file/d/${fileId}/view`;
    } catch (error) {
        console.error('[Drive Upload] Error uploading invoice file:', error);
        return null;
    }
}

export interface DriveFile {
    id: string;
    name: string;
    mimeType: string;
    createdTime?: string;
    modifiedTime?: string;
}

export async function listEstimateFiles(): Promise<DriveFile[]> {
    const folderId = process.env.GOOGLE_ESTIMATES_FOLDER_ID;
    if (!folderId) throw new Error("Missing GOOGLE_ESTIMATES_FOLDER_ID");

    try {
        const response = await drive.files.list({
            q: `'${folderId}' in parents and (mimeType = 'application/vnd.google-apps.spreadsheet' or mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') and trashed = false`,
            fields: 'files(id, name, mimeType, createdTime, modifiedTime)',
            orderBy: 'modifiedTime desc',
            supportsAllDrives: true,
            includeItemsFromAllDrives: true
        });

        console.log(`[Google Drive] Found ${response.data.files?.length} estimate files.`);
        if (response.data.files?.length === 0) {
            console.log(`[Google Drive] WARNING: No files found in folder ${folderId}`);
        }

        return (response.data.files as DriveFile[]) || [];
    } catch (error) {
        console.error("Error listing Drive files:", error);
        return [];
    }
}

export async function fetchFileContent(fileId: string, mimeType: string): Promise<ArrayBuffer | null> {
    try {
        let response;

        if (mimeType === 'application/vnd.google-apps.spreadsheet') {
            // If it's a native Google Sheet, export as XLSX
            response = await drive.files.export({
                fileId,
                mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            }, { responseType: 'arraybuffer' });
        } else {
            // If it's already an Excel file (or binary), get media
            response = await drive.files.get({
                fileId,
                alt: 'media'
            }, { responseType: 'arraybuffer' });
        }

        return response.data as ArrayBuffer;
    } catch (error) {
        console.error(`Error fetching file content for ${fileId}:`, error);
        return null;
    }
}
