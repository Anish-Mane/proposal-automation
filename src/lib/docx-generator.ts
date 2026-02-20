import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import { saveAs } from 'file-saver';

export const generateDocx = async (data: any, templateUrl: string = '/Template.docx') => {
    try {
        // 1. Load the template file (with cache busting)
        const response = await fetch(`${templateUrl}?t=${Date.now()}`);
        if (!response.ok) {
            throw new Error(`Failed to load template: ${response.statusText}`);
        }
        const arrayBuffer = await response.arrayBuffer();

        // 2. Init PizZip with the content
        const zip = new PizZip(arrayBuffer);

        // Pre-processing: Clean up XML tags inside placeholders and loops
        // WARNING: Aggressive cleaning can break the DOCX structure. Using a safer, limited approach.
        let docContent = zip.files['word/document.xml'].asText();

        try {
            // Safer Cleaner: Only remove specific "noise" tags like proofErr, lang, grammar
            // This avoids stripping structural tags like w:p, w:r, w:t
            docContent = docContent.replace(/<w:proofErr[^>]*\/>/g, '');
            docContent = docContent.replace(/<w:lang[^>]*\/>/g, '');
            docContent = docContent.replace(/<w:gramE[^>]*\/>/g, '');

            // Also standard placeholder cleaner (only inside braces)
            // But verify we don't cross structure boundaries
            docContent = docContent.replace(/{{(.*?)}}/g, (match, inner) => {
                if (inner.includes('<')) {
                    const cleanedInner = inner.replace(/<[^>]+>/g, '');
                    return `{{${cleanedInner}}}`;
                }
                return match;
            });

            zip.file('word/document.xml', docContent);
        } catch (e) {
            console.error("XML Cleaning failed", e);
        }

        // 3. Init Docxtemplater
        const doc = new Docxtemplater(zip, {
            paragraphLoop: true,
            linebreaks: true,
            nullGetter: () => { return ""; } // return empty string instead of throwing error
        });

        // 4. Render the document (replace variables)
        doc.render(data);

        // 5. Generate the output
        const blob = doc.getZip().generate({
            type: 'blob',
            mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        });

        // 6. Save the file
        const fileName = `${data.proposalTitle || 'Proposal'}_${data.clientName || 'Client'}.docx`;
        saveAs(blob, fileName);

    } catch (error: any) {
        console.error('Error generating document:', error);

        // Helper to show detailed error from docxtemplater
        let msg = error.message;
        if (error.properties && error.properties.errors) {
            msg += "\n" + error.properties.errors.map((e: any) => e.message).join("\n");
        }

        alert(`Failed to generate Word document:\n${msg}`);
    }
};
