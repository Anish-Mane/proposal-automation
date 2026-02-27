'use server';

import { google } from 'googleapis';
import { googleAuth } from '@/lib/google-client';
import * as sheetLib from '@/lib/google-sheets';
import { uploadInvoiceFile } from '@/lib/google-drive';
import { revalidatePath } from 'next/cache';

const sheets = google.sheets({ version: 'v4', auth: googleAuth });

export async function getProjectList() {
    const spreadsheetId = process.env.PROJECTS_MASTER_SHEET_ID || process.env.GOOGLE_INVENTORY_SHEET_ID;
    if (!spreadsheetId) return { active: [], completed: [] };

    try {
        const response = await sheets.spreadsheets.get({
            spreadsheetId,
        });

        const allSheets = response.data.sheets?.map(s => s.properties?.title || '') || [];
        const validSheets = allSheets.filter(name =>
            name &&
            name !== 'Latest Working' &&
            name !== 'Office Assets' &&
            name !== 'Master Inventory' &&
            name !== 'Sheet1'
        );

        const active: string[] = [];
        const completed: string[] = [];

        validSheets.forEach(name => {
            if (name.startsWith('[COMPLETED] ')) {
                completed.push(name.replace('[COMPLETED] ', ''));
            } else {
                active.push(name);
            }
        });

        return { active, completed };
    } catch (error) {
        console.error("Failed to fetch project list:", error);
        return { active: [], completed: [] };
    }
}

export async function createProject(name: string, requirements: any[] = []) {
    const success = await sheetLib.createProjectTab(name, requirements);
    if (success) {
        revalidatePath('/projects');
    }
    return success;
}

export async function getProjectData(name: string) {
    // Robustly find the sheet name first
    const projectInfo = await sheetLib.findProjectSheetName(name);

    if (!projectInfo) {
        console.error(`Project "${name}" not found in sheets.`);
        return null;
    }

    const { foundName, isCompleted } = projectInfo;
    const data = await sheetLib.getProjectLogs(foundName);

    if (data) {
        return { ...data, isCompleted, actualSheetName: foundName };
    }
    return null;
}

export async function addPurchase(projectName: string, formData: FormData) {
    const invoiceFile = formData.get('invoiceFile') as File | null;

    // Upload invoice file to Drive if present
    let invoiceLink = '';
    let invoiceError = '';
    if (invoiceFile && invoiceFile.size > 0) {
        try {
            const arrayBuffer = await invoiceFile.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);
            const link = await uploadInvoiceFile(buffer, invoiceFile.name, invoiceFile.type || 'application/octet-stream');
            if (link) {
                invoiceLink = link;
            } else {
                invoiceError = 'Invoice uploaded but no link returned. Check Drive folder permissions.';
            }
        } catch (err: any) {
            console.error('Invoice upload error:', err);
            invoiceError = err?.message || 'Invoice upload failed.';
        }
    }

    const data = {
        date: formData.get('date') as string || new Date().toISOString().split('T')[0],
        component: formData.get('component') as string,
        qty: Number(formData.get('qty')),
        receivedBy: formData.get('receivedBy') as string,
        invoiceNo: formData.get('invoiceNo') as string,
        unitPrice: Number(formData.get('unitPrice')) || 0,
        shippingCost: Number(formData.get('shippingCost')) || 0,
        gstAmt: Number(formData.get('gstAmt')) || 0,
        invoiceLink,
    };

    const success = await sheetLib.logPurchase(projectName, data);
    if (success) {
        revalidatePath(`/projects/${projectName}`);
    }
    return { success, invoiceLink, invoiceError };
}

export async function addConsumption(projectName: string, formData: FormData) {
    const data = {
        date: formData.get('date') as string || new Date().toISOString().split('T')[0],
        component: formData.get('component') as string,
        qty: Number(formData.get('qty')),
        engineer: formData.get('engineer') as string,
    };

    const success = await sheetLib.logConsumption(projectName, data);
    if (success) {
        revalidatePath(`/projects/${projectName}`);
    }
    return success;
}

export async function deleteProject(projectName: string) {
    const success = await sheetLib.deleteProjectTab(projectName);
    if (success) {
        revalidatePath('/projects');
    }
    return success;
}

export async function completeProject(projectName: string) {
    const success = await sheetLib.markProjectCompleted(projectName);
    if (success) {
        revalidatePath('/projects');
    }
    return success;
}
