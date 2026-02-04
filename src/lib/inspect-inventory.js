const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

const filePath = path.resolve(__dirname, '../../../Office Inventory/Indronovation Inventory Main 2025.xlsx');
const outputPath = path.resolve(__dirname, 'inventory-sample.json');

try {
    const workbook = XLSX.readFile(filePath);
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

    fs.writeFileSync(outputPath, JSON.stringify(jsonData.slice(0, 50), null, 2));
    console.log('Sample written to inventory-sample.json');
} catch (error) {
    console.error('Error reading excel file:', error);
}
