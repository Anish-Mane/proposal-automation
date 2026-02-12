import { getProcurementData } from './actions';
import { getAllEstimates } from '@/app/actions';
import ProcurementDashboard from '@/components/procurement-dashboard';

// Force dynamic rendering to ensure fresh data
export const dynamic = 'force-dynamic';

export default async function ProcurementPage() {
    const [data, allEstimates] = await Promise.all([
        getProcurementData(),
        getAllEstimates()
    ]);

    return <ProcurementDashboard initialData={data} allEstimates={allEstimates} />;
}

