import { Card, CardHeader, CardTitle, CardContent } from "../../../components/ui/Card";

export const ThreatScore = () => {
  const score = 72; // Static value from requirements
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <Card className="flex flex-col items-center justify-center text-center">
      <CardHeader className="pb-2">
        <CardTitle>Threat Score</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center flex-1 w-full relative">
        <svg className="w-40 h-40 transform -rotate-90">
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="currentColor"
            strokeWidth="12"
            fill="transparent"
            className="text-sidebar"
          />
          <circle
            cx="80"
            cy="80"
            r={radius}
            stroke="currentColor"
            strokeWidth="12"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="text-warning animate-pulse"
            style={{ transition: "stroke-dashoffset 1s ease-in-out" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center top-8">
          <span className="text-4xl font-bold text-text">{score}%</span>
          <span className="text-xs text-secondary-text mt-1">ELEVATED</span>
        </div>
      </CardContent>
    </Card>
  );
};
