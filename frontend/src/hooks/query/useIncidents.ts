import { useQuery } from "@tanstack/react-query";
import { IncidentService } from "../../services/IncidentService";
import { QueryKeys } from "../../query";
import { useState } from "react";
import type { Incident } from "../../models";

export const useIncidents = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [page, setPage] = useState<number>(1);
  const [pageSize] = useState<number>(20);

  const incidentsQuery = useQuery({
    queryKey: [
      ...QueryKeys.INCIDENTS.ALL, 
      page, 
      pageSize, 
      searchQuery, 
      selectedSeverity, 
      selectedStatus
    ],
    queryFn: () => IncidentService.getIncidents(
      page, 
      pageSize, 
      searchQuery, 
      selectedSeverity === "all" ? undefined : selectedSeverity, 
      selectedStatus === "all" ? undefined : selectedStatus
    ),
    refetchInterval: 1500, // Live real-time polling every 1.5 seconds
  });

  const incidents = incidentsQuery.data?.data || [];
  const pagination = incidentsQuery.data?.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 };

  return {
    incidents,
    pagination,
    isLoading: incidentsQuery.isLoading,
    isError: incidentsQuery.isError,
    error: incidentsQuery.error,
    searchQuery,
    setSearchQuery: (val: string) => { setSearchQuery(val); setPage(1); },
    selectedSeverity,
    setSelectedSeverity: (val: string) => { setSelectedSeverity(val); setPage(1); },
    selectedStatus,
    setSelectedStatus: (val: string) => { setSelectedStatus(val); setPage(1); },
    selectedIncident,
    setSelectedIncident,
    page,
    setPage,
  };
};
