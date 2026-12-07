import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import type { ThreatIntelData } from "../types";

export const ThreatDistribution = ({ data }: { data: ThreatIntelData['distribution'] }) => {
  const ChartWidget = ({ title, chartData, color }: { title: string, chartData: any[], color: string }) => (
    <Card className="h-full">
      <CardHeader className="pb-2 border-b border-border/50">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-4 h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" horizontal={true} vertical={false} />
            <XAxis type="number" stroke="#718096" fontSize={10} tickLine={false} axisLine={false} />
            <YAxis dataKey="name" type="category" stroke="#E2E8F0" fontSize={11} width={80} tickLine={false} axisLine={false} />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              contentStyle={{ backgroundColor: '#1A202C', borderColor: '#2D3748', borderRadius: '6px' }}
            />
            <Bar dataKey="value" radius={[0, 4, 4, 0]}>
              {chartData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6 animate-in fade-in duration-700 delay-500">
      <ChartWidget title="Distribution by Attack Type" chartData={data.attackTypes} color="#3B82F6" />
      <ChartWidget title="Distribution by Country" chartData={data.countries} color="#F59E0B" />
      <ChartWidget title="MITRE Tactics Covered" chartData={data.mitreTactics} color="#10B981" />
      <ChartWidget title="Risk Levels" chartData={data.riskLevels} color="#EF4444" />
    </div>
  );
};
