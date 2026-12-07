import { useQuery } from "@tanstack/react-query";
import { InvestigationService } from "../../services/InvestigationService";
import { QueryKeys } from "../../query";

export function useInvestigation() {
  return useQuery({
    queryKey: QueryKeys.INVESTIGATION.DATA,
    queryFn: () => InvestigationService.getInvestigationData(),
  });
}
