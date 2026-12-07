import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";

export interface DashboardMetricsResponse {
  totalIncidents: number;
  criticalIncidents: number;
  highIncidents: number;
  mediumIncidents: number;
  lowIncidents: number;
  resolvedIncidents: number;
  openIncidents: number;
  todayIncidents: number;
  systemHealth: string;
  lastUpdated: string;
}

export const DashboardAdapter = {
  getDashboardData: async () => {
    try {
      const response = await axios.get<DashboardMetricsResponse>(`${API_BASE_URL}/dashboard`);
      const apiData = response.data;
      
      let recentIncidents: any[] = [];
      let liveActivity: any[] = [];
      let attackCategories: any[] = [];
      let topThreat = "N/A";
      let recentDetection = "N/A";

      try {
        const incResponse = await axios.get(`${API_BASE_URL}/incidents?page=1&pageSize=15&sortBy=id&sortOrder=desc`);
        const incidents: any[] = incResponse.data?.data || [];

        recentIncidents = incidents.slice(0, 5).map((inc: any) => {
          const rawTime = inc.time || inc.timestamp;
          let formattedTime = "Recent";
          let isRecent = false;
          if (rawTime) {
            try {
              const d = new Date(rawTime);
              if (!isNaN(d.getTime())) {
                const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
                if (diffSec >= 0 && diffSec < 15) {
                  formattedTime = "Just now";
                  isRecent = true;
                } else if (diffSec >= 15 && diffSec < 60) {
                  formattedTime = `${diffSec}s ago`;
                  isRecent = true;
                } else {
                  formattedTime = d.toLocaleTimeString([], { hour12: true });
                }
              }
            } catch {}
          }
          return {
            id: `INC-${inc.id}`,
            severity: (inc.severity || "Medium").toLowerCase(),
            time: formattedTime,
            isRecent,
            rawTime,
            sourceIp: inc.sourceIp || inc.source_ip || "10.0.0.1",
            target: "server01",
            mitre: inc.mitre || inc.mitre_technique_name || inc.mitre_technique_id || "General Attack",
            status: inc.status || "Active",
            rawLog: inc.rawLog || ""
          };
        });

        liveActivity = incidents.slice(0, 6).map((inc: any) => {
          const rawTime = inc.time || inc.timestamp;
          let formattedTime = "Just now";
          let isRecent = false;
          if (rawTime) {
            try {
              const d = new Date(rawTime);
              if (!isNaN(d.getTime())) {
                const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
                if (diffSec >= 0 && diffSec < 15) {
                  formattedTime = "Just now";
                  isRecent = true;
                } else if (diffSec >= 15 && diffSec < 60) {
                  formattedTime = `${diffSec}s ago`;
                  isRecent = true;
                } else {
                  formattedTime = d.toLocaleTimeString([], { hour12: true });
                }
              }
            } catch {}
          }
          return {
            id: `act-${inc.id}`,
            time: formattedTime,
            isRecent,
            title: inc.attackType || inc.attack_type || "Security Event",
            sourceIp: inc.sourceIp || inc.source_ip || "10.0.0.1",
            target: "server01"
          };
        });

        const counts: Record<string, number> = {};
        incidents.forEach((inc: any) => {
          const cat = inc.attackType || inc.attack_type || "Other";
          counts[cat] = (counts[cat] || 0) + 1;
        });
        attackCategories = Object.entries(counts).map(([name, val]) => ({
          name,
          value: val
        }));

        if (incidents.length > 0) {
          recentDetection = incidents[0].attackType || incidents[0].attack_type || "Security Event";
          topThreat = incidents[0].sourceIp || incidents[0].source_ip || "10.0.0.1";
        }
      } catch (e) {
        console.warn("Failed to fetch recent incidents for dashboard:", e);
      }

      return {
        success: true,
        data: {
          kpis: [
            { id: 1, label: "Total Incidents", value: apiData.totalIncidents.toLocaleString(), trend: "Active", isPositive: false, description: "Total incidents detected" },
            { id: 2, label: "Critical Alerts", value: apiData.criticalIncidents.toLocaleString(), trend: "Active", isPositive: false, description: "Unresolved critical alerts" },
            { id: 3, label: "High Alerts", value: apiData.highIncidents.toLocaleString(), trend: "Active", isPositive: false, description: "Unresolved high severity alerts" },
            { id: 4, label: "Medium Alerts", value: apiData.mediumIncidents.toLocaleString(), trend: "Active", isPositive: false, description: "Unresolved medium severity alerts" },
            { id: 5, label: "Low Alerts", value: apiData.lowIncidents.toLocaleString(), trend: "Active", isPositive: false, description: "Unresolved low severity alerts" },
            { id: 6, label: "Open Incidents", value: apiData.openIncidents.toLocaleString(), trend: "Active", isPositive: false, description: "Total open incidents" },
            { id: 7, label: "Resolved Incidents", value: apiData.resolvedIncidents.toLocaleString(), trend: "Active", isPositive: true, description: "Total resolved incidents" },
            { id: 8, label: "Today's Incidents", value: apiData.todayIncidents.toLocaleString(), trend: "Active", isPositive: false, description: "Incidents detected today" },
          ],
          incidentTrend: [] as any[],
          severityDistribution: [
            { name: "Critical", value: apiData.criticalIncidents, color: "#EF4444" },
            { name: "High", value: apiData.highIncidents, color: "#F59E0B" },
            { name: "Medium", value: apiData.mediumIncidents, color: "#2563EB" },
            { name: "Low", value: apiData.lowIncidents, color: "#94A3B8" },
          ],
          attackCategories,
          liveActivity,
          recentIncidents,
          systemHealth: [
            { id: "health-1", component: "API System", status: apiData.systemHealth.toLowerCase() === "healthy" ? "healthy" : "disconnected" }
          ],
          quickStats: [
            { label: "Total Incidents", value: apiData.totalIncidents.toLocaleString() },
            { label: "Open Incidents", value: apiData.openIncidents.toLocaleString() },
            { label: "System Health", value: apiData.systemHealth },
            { label: "Last Updated", value: new Date(apiData.lastUpdated).toLocaleTimeString() },
          ],
          rightSidebarWidgets: {
            todaySummary: "Dashboard is actively receiving real-time SIEM event streams.",
            topThreat,
            recentDetection,
            upcomingReports: [],
            notificationSummary: `${apiData.criticalIncidents} Critical alerts require immediate attention.`
          }
        }
      };
    } catch (error) {
      console.error("Dashboard API Error:", error);
      throw error;
    }
  }
};
