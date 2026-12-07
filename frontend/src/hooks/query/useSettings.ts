import { useQuery } from "@tanstack/react-query";
import { SettingsService } from "../../services/SettingsService";
import { QueryKeys } from "../../query";

export const useSettings = () => {
  const query = useQuery({
    queryKey: QueryKeys.SETTINGS.ALL,
    queryFn: () => SettingsService.getSettings(),
  });

  return {
    settings: query.data?.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
};
