import type { Incident } from "../types";
import { TimelineItem } from "../../../components/ui/data-display";

interface IncidentTimelineProps {
  timeline: Incident["timeline"];
}

export const IncidentTimeline = ({ timeline }: IncidentTimelineProps) => {
  return (
    <div className="space-y-1">
      {timeline.map((event, idx) => (
        <TimelineItem
          key={event.id}
          time={event.time}
          title={event.action}
          description={event.description ? `${event.description} — By ${event.actor}` : `By ${event.actor}`}
          isLast={idx === timeline.length - 1}
        />
      ))}
    </div>
  );
};
