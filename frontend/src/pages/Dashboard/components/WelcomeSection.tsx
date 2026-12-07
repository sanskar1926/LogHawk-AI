import { useEffect, useState } from "react";
import { CheckCircle } from "lucide-react";
import { H2, Body, MutedText } from "../../../components/ui/typography";

export const WelcomeSection = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(date);
  };

  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 py-4 animate-in fade-in duration-500">
      <div>
        <MutedText>Good Morning,</MutedText>
        <H2 className="mb-0">Welcome back to LogHawk AI</H2>
        <Body className="text-secondary-text mt-1 flex items-center gap-2">
          {formatDate(time)} • {formatTime(time)}
        </Body>
      </div>
      <div className="flex items-center gap-4 text-sm bg-sidebar border border-border px-4 py-2 rounded-lg shadow-sm">
        <div className="flex items-center gap-2 border-r border-border pr-4">
          <span className="text-secondary-text">System Status:</span>
          <span className="flex items-center text-success font-medium gap-1">
            <CheckCircle className="w-4 h-4" /> Healthy
          </span>
        </div>
        <div className="text-secondary-text">
          Last Updated: <span className="text-text font-medium">{formatTime(time)}</span>
        </div>
      </div>
    </div>
  );
};
