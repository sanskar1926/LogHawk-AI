import { FilterBar } from "../../../components/ui/utility";
import { Select } from "../../../components/ui/inputs";
const filterOptions = {
  severities: ["critical", "high", "medium", "low"],
  statuses: ["open", "investigating", "resolved", "closed"],
  attackTypes: ["Phishing", "Malware", "DDoS", "SQL Injection", "Brute Force", "Data Exfiltration"],
  timeRanges: ["Last 1 Hour", "Last 24 Hours", "Last 7 Days", "Last 30 Days"]
};

interface IncidentFiltersProps {
  selectedSeverity: string;
  setSelectedSeverity: (val: string) => void;
  selectedStatus: string;
  setSelectedStatus: (val: string) => void;
}

export const IncidentFilters = ({
  selectedSeverity, setSelectedSeverity,
  selectedStatus, setSelectedStatus
}: IncidentFiltersProps) => {
  return (
    <FilterBar>
      <div className="flex flex-wrap items-center gap-4 w-full">
        <div className="flex-1 min-w-[150px]">
          <label className="text-xs text-secondary-text mb-1 block">Severity</label>
          <Select value={selectedSeverity} onChange={(e) => setSelectedSeverity(e.target.value)}>
            <option value="all">All Severities</option>
            {filterOptions.severities.map(s => (
              <option key={s} value={s} className="capitalize">{s}</option>
            ))}
          </Select>
        </div>
        
        <div className="flex-1 min-w-[150px]">
          <label className="text-xs text-secondary-text mb-1 block">Status</label>
          <Select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}>
            <option value="all">All Statuses</option>
            {filterOptions.statuses.map(s => (
              <option key={s} value={s} className="capitalize">{s.replace('_', ' ')}</option>
            ))}
          </Select>
        </div>

        <div className="flex-1 min-w-[150px]">
          <label className="text-xs text-secondary-text mb-1 block">Attack Type</label>
          <Select defaultValue="all">
            <option value="all">All Types</option>
            {filterOptions.attackTypes.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
        </div>

        <div className="flex-1 min-w-[150px]">
          <label className="text-xs text-secondary-text mb-1 block">Time Range</label>
          <Select defaultValue="24 Hours">
            {filterOptions.timeRanges.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
        </div>
      </div>
    </FilterBar>
  );
};
