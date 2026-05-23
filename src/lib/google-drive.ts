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
        // Step 1: Find all subfolders inside the estimates folder
        const subfolderResponse = await drive.files.list({
            q: `'${folderId}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
            fields: 'files(id, name)',
            supportsAllDrives: true,
            includeItemsFromAllDrives: true,
        });

        const subfolders = subfolderResponse.data.files || [];
        console.log(`[Google Drive] Found ${subfolders.length} subfolders in estimates folder:`, subfolders.map(f => f.name));

        // Step 2: Collect all folder IDs to search (root + all subfolders)
        const allFolderIds = [folderId, ...subfolders.map(f => f.id).filter(Boolean) as string[]];

        // Step 3: Fetch spreadsheets from all folders in parallel
        const fileArrays = await Promise.all(
            allFolderIds.map(id =>
                drive.files.list({
                    q: `'${id}' in parents and (mimeType = 'application/vnd.google-apps.spreadsheet' or mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') and trashed = false`,
                    fields: 'files(id, name, mimeType, createdTime, modifiedTime)',
                    orderBy: 'modifiedTime desc',
                    supportsAllDrives: true,
                    includeItemsFromAllDrives: true,
                }).then(res => res.data.files || [])
            )
        );

        // Step 4: Flatten and deduplicate by file ID
        const seen = new Set<string>();
        const allFiles: DriveFile[] = [];
        for (const files of fileArrays) {
            for (const file of files) {
                if (file.id && !seen.has(file.id)) {
                    seen.add(file.id);
                    allFiles.push(file as DriveFile);
                }
            }
        }

        console.log(`[Google Drive] Found ${allFiles.length} total estimate files across all subfolders.`);
        return allFiles;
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
