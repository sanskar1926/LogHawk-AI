import { SearchInput } from "../../../components/ui/inputs";

interface SearchBarProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
}

export const SearchBar = ({ searchQuery, setSearchQuery }: SearchBarProps) => {
  return (
    <div className="w-full">
      <SearchInput 
        placeholder="Search by ID, IP, Hostname, MITRE, Rule, Attack Type, User, or Status..." 
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full md:max-w-2xl"
      />
    </div>
  );
};
