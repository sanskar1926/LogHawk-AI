import { RefreshCw, Download, FileText, Plus } from "lucide-react";
import { PageHeader } from "../../../components/ui/utility";
import { Button } from "../../../components/ui/Button";

export const IncidentToolbar = () => {
  return (
    <PageHeader 
      title="Incident Explorer"
      description="Professional incident investigation workspace"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <FileText className="h-4 w-4" />
            Export PDF
          </Button>
          <Button variant="primary" size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Create Investigation
          </Button>
        </div>
      }
    />
  );
};
