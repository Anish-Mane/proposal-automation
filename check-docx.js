const PizZip = require('pizzip');
const fs = require('fs');

const content = fs.readFileSync('public/Template.docx', 'binary');
const zip = new PizZip(content);
// Loop over all XML files in word/ (document, header, footer)
Object.keys(zip.files).forEach(filename => {
    if (filename.match(/word\/(document|header|footer)\d*\.xml/)) {
        console.log(`\n\n=== SCANNING: ${filename} ===`);
        let content = zip.files[filename].asText();

        // 1. Simulate Cleaning
        content = content.replace(/{{(?:(?!}}).)*}}/g, (match) => match.replace(/<[^>]+>/g, ''));
        // (Simplified cleaning for diagnostic)

        console.log("--- TAGS FOUND ---");
        const regex = /{?{[#\/](?:(?!}).)*}}?/g;
        let match;
        while ((match = regex.exec(content)) !== null) {
            console.log(`Match at ${match.index}: ${match[0]}`);
        }
        console.log("--- END TAGS ---");
    }
});
