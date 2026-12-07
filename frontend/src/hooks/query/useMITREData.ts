import { useQuery } from "@tanstack/react-query";
import { MITREService } from "../../services/MITREService";
import { QueryKeys } from "../../query";

export const useMITREData = () => {
  return useQuery({
    queryKey: QueryKeys.MITRE.DATA,
    queryFn: () => MITREService.getMITREData(),
    refetchInterval: 30000,
  });
};
