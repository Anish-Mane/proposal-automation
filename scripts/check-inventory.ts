
import { getMasterInventory, getAllEstimates } from '../src/app/actions';

async function test() {
    console.log("Checking estimates...");
    const estimates = await getAllEstimates();
    console.log(`Found ${estimates.length} estimates.`);
    estimates.forEach(e => console.log(` - ${e.fileName} (${e.items.length} items)`));

    console.log("\nChecking master inventory...");
    const inventory = await getMasterInventory();
    console.log(`Found ${inventory.length} unique inventory items.`);
    if (inventory.length > 0) {
        console.log("Sample items:", inventory.slice(0, 5).map(i => i.name));
    }
}

test().catch(console.error);
