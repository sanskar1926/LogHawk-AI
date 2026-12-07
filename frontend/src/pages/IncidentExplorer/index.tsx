import { useIncidents } from "../../hooks/query/useIncidents";
import { IncidentToolbar } from "./components/IncidentToolbar";
import { SearchBar } from "./components/SearchBar";
import { IncidentFilters } from "./components/IncidentFilters";
import { IncidentTable } from "./components/IncidentTable";
import { IncidentDrawer } from "./components/IncidentDrawer";
import { Pagination, PaginationItem } from "../../components/ui/navigation";

const IncidentExplorer = () => {
  const {
    incidents,
    searchQuery, setSearchQuery,
    selectedSeverity, setSelectedSeverity,
    selectedStatus, setSelectedStatus,
    selectedIncident, setSelectedIncident,
    page, setPage, pagination,
    isError, error
  } = useIncidents();

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center w-full h-[50vh] text-danger gap-4">
        <h2 className="text-xl font-bold">Failed to load Incidents</h2>
        <p className="text-secondary-text">{error instanceof Error ? error.message : "Backend unavailable"}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8 overflow-x-hidden min-h-screen relative">
      <IncidentToolbar />

      <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between w-full">
          <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        </div>
        <IncidentFilters 
          selectedSeverity={selectedSeverity} setSelectedSeverity={setSelectedSeverity}
          selectedStatus={selectedStatus} setSelectedStatus={setSelectedStatus}
        />
      </div>

      <div className="flex-1 animate-in fade-in duration-700 delay-150">
        <IncidentTable 
          incidents={incidents} 
          onRowClick={(incident) => setSelectedIncident(incident)} 
        />
      </div>

      <div className="flex items-center justify-between border-t border-border/50 pt-4 mt-auto">
        <span className="text-sm text-secondary-text">
          Showing {incidents.length} of {pagination.total} incidents
        </span>
        <Pagination>
          <PaginationItem 
            disabled={page <= 1}
            onClick={() => page > 1 && setPage(page - 1)}
          >
            &lt;
          </PaginationItem>
          <PaginationItem active>{page}</PaginationItem>
          <PaginationItem 
            disabled={page >= pagination.totalPages}
            onClick={() => page < pagination.totalPages && setPage(page + 1)}
          >
            &gt;
          </PaginationItem>
        </Pagination>
      </div>

      <IncidentDrawer 
        incidentId={selectedIncident?.id || null} 
        isOpen={!!selectedIncident} 
        onClose={() => setSelectedIncident(null)} 
      />
    </div>
  );
};

export default IncidentExplorer;
