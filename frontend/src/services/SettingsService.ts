import { MockAdapter } from "../adapters";

export const SettingsService = {
  getSettings: async () => {
    return MockAdapter.getSettings();
  }
};
