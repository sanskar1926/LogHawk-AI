import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { MITREData } from "../types";

export const BottomAnalytics = ({ data }: { data: MITREData['analytics'] }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6 animate-in fade-in duration-700 delay-600">
      <Card>
        <CardHeader className="border-b border-border/50">
          <CardTitle className="text-lg text-text">Detection Success Rate</CardTitle>
        </CardHeader>
        <CardContent className="p-4 h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.successRate} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" vertical={false} />
              <XAxis dataKey="time" stroke="#718096" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} stroke="#718096" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1A202C', borderColor: '#2D3748', borderRadius: '6px' }}
                itemStyle={{ color: '#E2E8F0' }}
              />
              <Area type="monotone" dataKey="rate" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorRate)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b border-border/50">
          <CardTitle className="text-lg text-text">Technique Frequency</CardTitle>
        </CardHeader>
        <CardContent className="p-4 h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.techniqueFrequency} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorFreq" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" vertical={false} />
              <XAxis dataKey="time" stroke="#718096" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#718096" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1A202C', borderColor: '#2D3748', borderRadius: '6px' }}
                itemStyle={{ color: '#E2E8F0' }}
              />
              <Area type="monotone" dataKey="count" stroke="#3B82F6" strokeWidth={2} fillOpacity={1} fill="url(#colorFreq)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};
