import { useQuery } from "@tanstack/react-query";
import { IncidentAdapter } from "../../adapters/IncidentAdapter";
import { QueryKeys } from "../../query";

export const useIncident = (id: string | null) => {
  const query = useQuery({
    queryKey: [...QueryKeys.INCIDENTS.ALL, id],
    queryFn: () => IncidentAdapter.getIncident(id!),
    enabled: !!id,
  });

  return {
    incident: query.data?.data || null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
};
