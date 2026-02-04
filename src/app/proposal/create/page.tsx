import { getAllEstimates, getEnrichedInventory } from '@/app/actions';
import ProposalEditor from '@/components/proposal-editor';

export default async function CreateProposalPage() {
    const estimates = await getAllEstimates();
    const inventory = await getEnrichedInventory();

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold tracking-tight mb-8">Create New Proposal</h1>
            <ProposalEditor initialEstimates={estimates} masterInventory={inventory} />
        </div>
    );
}
