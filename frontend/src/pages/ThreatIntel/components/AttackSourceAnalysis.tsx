import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";
import type { ThreatIntelData } from "../types";

export const AttackSourceAnalysis = ({ data }: { data: ThreatIntelData['sourceAnalysis'] }) => {
  const ListWidget = ({ title, items }: { title: string, items: Array<{ name?: string, ip?: string, count: number }> }) => (
    <Card>
      <CardHeader className="pb-3 border-b border-border/50">
        <CardTitle className="text-sm font-medium text-text">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ul className="divide-y divide-border/50">
          {items.map((item, i) => (
            <li key={i} className="flex justify-between items-center px-4 py-3 hover:bg-white/5 transition-colors">
              <span className="text-sm text-secondary-text truncate max-w-[70%]">{item.name || item.ip}</span>
              <span className="text-sm font-medium text-text bg-white/5 px-2 py-0.5 rounded">{item.count.toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6 animate-in fade-in duration-700 delay-200">
      <ListWidget title="Top Source Countries" items={data.topCountries} />
      <ListWidget title="Top Source IPs" items={data.topIps} />
      <ListWidget title="Top Destination Assets" items={data.topDestinations} />
      <ListWidget title="Top User Agents" items={data.topUserAgents} />
      <ListWidget title="Top Attack Types" items={data.topAttackTypes} />
      <ListWidget title="Top Detection Rules" items={data.topRules} />
    </div>
  );
};
