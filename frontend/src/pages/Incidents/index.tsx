import { PageContainer } from "../../layout/PageContainer";
import { PageTitle } from "../../components/shared/PageTitle";
import { EmptyState } from "../../components/shared/EmptyState";
import { AlertOctagon } from "lucide-react";

export default function Incidents() {
  return (
    <PageContainer>
      <PageTitle 
        title="Incidents" 
        description="Review and investigate detected security incidents."
      />
      <EmptyState 
        title="No Incidents Selected"
        description="Incident listing and details will be implemented in the next phase."
        icon={AlertOctagon}
      />
    </PageContainer>
  );
}
