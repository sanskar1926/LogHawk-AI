import { useQuery } from "@tanstack/react-query";
import { DashboardService } from "../../services/DashboardService";
import { QueryKeys } from "../../query";

export const useDashboard = () => {
  const query = useQuery({
    queryKey: QueryKeys.DASHBOARD.KPIS, // or a more general key
    queryFn: () => DashboardService.getDashboardData(),
    refetchInterval: 1500, // Live real-time polling every 1.5 seconds
  });

  return {
    data: query.data?.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
};
