'use server';

import { google } from 'googleapis';
import { googleAuth } from '@/lib/google-client';
import * as sheetLib from '@/lib/google-sheets';
import { revalidatePath } from 'next/cache';

const sheets = google.sheets({ version: 'v4', auth: googleAuth });

export async function getProjectList() {
    const spreadsheetId = process.env.PROJECTS_MASTER_SHEET_ID || process.env.GOOGLE_INVENTORY_SHEET_ID;
    if (!spreadsheetId) return [];

    try {
        const response = await sheets.spreadsheets.get({
            spreadsheetId,
        });
        const sheetNames = response.data.sheets?.map(s => s.properties?.title || '').filter(name =>
            name && name !== 'Latest Working' && name !== 'Office Assets' && name !== 'Master Inventory'
        ) || [];
        return sheetNames;
    } catch (error) {
        console.error("Failed to fetch project list:", error);
        return [];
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
    return await sheetLib.getProjectLogs(name);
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
