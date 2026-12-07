import { Card, CardContent } from "../../../components/ui/Card";
import { useDashboard } from "../../../hooks/query/useDashboard";

export const QuickStats = () => {
  const { data, isLoading } = useDashboard();
  if (isLoading || !data) return null;
  const mockQuickStats = data.quickStats;
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {mockQuickStats.map((stat, index) => (
        <Card key={index} className="bg-sidebar">
          <CardContent className="p-4 flex flex-col items-center text-center justify-center h-full">
            <span className="text-2xl font-bold tracking-tight text-text mb-1">{stat.value}</span>
            <span className="text-xs font-medium text-secondary-text uppercase tracking-wider">{stat.label}</span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
