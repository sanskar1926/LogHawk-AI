import { useQuery } from "@tanstack/react-query";
import { ThreatIntelService } from "../../services/ThreatIntelService";
import { QueryKeys } from "../../query";

export const useThreatIntel = () => {
  const query = useQuery({
    queryKey: QueryKeys.THREAT_INTEL.ALL,
    queryFn: () => ThreatIntelService.getThreats(),
  });

  return {
    threats: query.data?.data || [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
};
