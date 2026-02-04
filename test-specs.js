const { extractSpecs } = require('./src/lib/spec-extractor');

async function test() {
    console.log("Testing spec extraction...");
    const url = "https://robu.in/product/readytosky-2212-920kv-brushless-motors-cw-ccw-pair/";
    const specs = await extractSpecs(url, 'Motors');
    console.log("Result:", specs);
}

test();
