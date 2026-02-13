'use server';

import { google } from 'googleapis';
import { googleAuth } from '@/lib/google-client';
import * as sheetLib from '@/lib/google-sheets';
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
    // Try to find the project, checking for [COMPLETED] prefix if needed
    let sheetName = name;
    let isCompleted = false;

    // We need to check if the sheet exists, or if it has the [COMPLETED] prefix
    // Since getProjectLogs takes the sheet name, we'll let it handle the data fetching,
    // but we need to know the *actual* sheet name to pass to it.

    // Quick check: if the name passed *already* has the prefix, respect it (though unlikely from URL usually)
    if (name.startsWith('[COMPLETED] ')) {
        isCompleted = true;
    } else {
        // If we are looking for "Project A", it might be "[COMPLETED] Project A"
        // We can try to fetch logs for "Project A". If that returns null, try "[COMPLETED] Project A".
        // efficient enough for now?
        // Or we can rely on a helper to find the real title.

        // Let's rely on sheetLib to find the sheet or we can just try both.
        // Actually, getProjectLogs relies on accessing the sheet by name. 
        // If we want to support the URL /projects/ProjectName for a completed project, we need to try both.

        // Check if "ProjectName" exists
        // This is a bit expensive to check existence by fetching all sheets.
        // Let's try to fetch logs for original name first.
        const logs = await sheetLib.getProjectLogs(name);
        if (logs) {
            return { ...logs, isCompleted: false, actualSheetName: name };
        }

        // If not found, try completed name
        const completedName = `[COMPLETED] ${name}`;
        const completedLogs = await sheetLib.getProjectLogs(completedName);
        if (completedLogs) {
            return { ...completedLogs, isCompleted: true, actualSheetName: completedName };
        }

        return null;
    }

    const data = await sheetLib.getProjectLogs(sheetName);
    if (data) {
        return { ...data, isCompleted, actualSheetName: sheetName };
    }
    return null;
}

export async function addPurchase(projectName: string, formData: FormData) {
    const data = {
        date: formData.get('date') as string || new Date().toISOString().split('T')[0],
        component: formData.get('component') as string,
        qty: Number(formData.get('qty')),
        receivedBy: formData.get('receivedBy') as string,
        invoiceNo: formData.get('invoiceNo') as string,
        unitPrice: Number(formData.get('unitPrice')) || 0,
    };

    const success = await sheetLib.logPurchase(projectName, data);
    if (success) {
        revalidatePath(`/projects/${projectName}`);
    }
    return success;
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
