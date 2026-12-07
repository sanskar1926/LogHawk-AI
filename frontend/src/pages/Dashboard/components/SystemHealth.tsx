import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { StatusIndicator } from "../../../components/ui/data-display";
import { useDashboard } from "../../../hooks/query/useDashboard";

export const SystemHealth = () => {
  const { data, isLoading } = useDashboard();
  if (isLoading || !data) return null;
  const mockSystemHealth = data.systemHealth;
  return (
    <Card>
      <CardHeader>
        <CardTitle>System Health</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {mockSystemHealth.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-sidebar">
              <span className="text-sm font-medium text-text">{item.component}</span>
              <div className="flex items-center gap-2 text-xs text-secondary-text capitalize">
                <StatusIndicator status={item.status === "healthy" ? "online" : "offline"} />
                {item.status}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
