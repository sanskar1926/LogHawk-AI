import { useQuery } from "@tanstack/react-query";
import { MITREService } from "../../services/MITREService";
import { QueryKeys } from "../../query";

export const useMITRE = () => {
  const query = useQuery({
    queryKey: QueryKeys.MITRE.TECHNIQUES,
    queryFn: () => MITREService.getTechniques(),
  });

  return {
    techniques: query.data?.data || [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
};
