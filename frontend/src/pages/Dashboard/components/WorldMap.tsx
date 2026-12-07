import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { Map } from "lucide-react";

export const WorldMap = () => {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Interactive Attack Map</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col items-center justify-center min-h-[300px] border border-dashed border-border rounded-lg m-4 mt-0 bg-sidebar/50">
        <Map className="w-16 h-16 text-secondary-text mb-4 opacity-50" />
        <h3 className="text-lg font-semibold text-text">Coming in Phase 7</h3>
        <p className="text-sm text-secondary-text mt-2 text-center max-w-xs">
          The global threat visualization map will be implemented in a future update.
        </p>
      </CardContent>
    </Card>
  );
};
