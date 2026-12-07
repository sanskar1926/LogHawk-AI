import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import type { MITREData } from "../types";

export const DetectionCoverage = ({ data }: { data: MITREData['detectionCoverage'] }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6 animate-in fade-in duration-700 delay-400">
      <Card>
        <CardHeader className="border-b border-border/50">
          <CardTitle className="text-lg">Coverage by Tactic</CardTitle>
        </CardHeader>
        <CardContent className="p-4 h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data.byTactic}>
              <PolarGrid stroke="#2D3748" />
              <PolarAngleAxis dataKey="name" tick={{ fill: '#718096', fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#718096' }} />
              <Radar name="Coverage" dataKey="value" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.4} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1A202C', borderColor: '#2D3748', borderRadius: '6px' }}
                itemStyle={{ color: '#E2E8F0' }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b border-border/50">
          <CardTitle className="text-lg">Coverage by Severity</CardTitle>
        </CardHeader>
        <CardContent className="p-4 h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.bySeverity} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#2D3748" />
              <XAxis type="number" domain={[0, 100]} stroke="#718096" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis dataKey="name" type="category" stroke="#E2E8F0" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                contentStyle={{ backgroundColor: '#1A202C', borderColor: '#2D3748', borderRadius: '6px' }}
              />
              <Bar dataKey="value" fill="#10B981" radius={[0, 4, 4, 0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};
