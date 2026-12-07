import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { ThreatIntelData } from "../types";

export const ThreatTimeline = ({ data }: { data: ThreatIntelData['timeline'] }) => {
  return (
    <Card className="mb-6 animate-in fade-in duration-700 delay-500">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-4">
        <CardTitle className="text-lg">Threat Timeline</CardTitle>
        <div className="flex gap-2">
          {['Today', '24 Hours', '7 Days', '30 Days'].map((period) => (
            <button 
              key={period}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${period === '24 Hours' ? 'bg-primary text-primary-foreground' : 'bg-white/5 text-secondary-text hover:bg-white/10 hover:text-text'}`}
            >
              {period}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorEvents" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" vertical={false} />
              <XAxis dataKey="time" stroke="#718096" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#718096" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1A202C', borderColor: '#2D3748', borderRadius: '6px' }}
                itemStyle={{ color: '#E2E8F0' }}
              />
              <Area type="monotone" dataKey="events" stroke="#EF4444" strokeWidth={2} fillOpacity={1} fill="url(#colorEvents)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
