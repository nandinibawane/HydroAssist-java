
import {
  Bookmark,
  History,
  BellRing,
  MapPin,
  Activity,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import PageHeader from "../components/PageHeader";
import SectionCard from "../components/SectionCard";

export default function Workspace() {
  const { user } = useAuth();

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user?.name?.split(" ")[0] || "User"}`}
        subtitle="Your personalized groundwater intelligence workspace"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Saved Districts */}
        <SectionCard
          title={
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-teal" />
              <span>Saved Districts</span>
            </div>
          }
          className="h-fit"
        >
          <div className="flex flex-col items-center text-center py-6">
            <MapPin className="w-8 h-8 text-muted mb-3" />
            <p className="text-sm font-medium text-ink">
              No saved districts yet
            </p>
            <p className="text-xs text-muted mt-1">
              Saved district functionality will be available
              once user preferences are integrated.
            </p>
          </div>
        </SectionCard>

        {/* Recent Activity */}
        <SectionCard
          title={
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-teal" />
              <span>Recent Activity</span>
            </div>
          }
          className="h-fit"
        >
          <div className="flex flex-col items-center text-center py-6">
            <Activity className="w-8 h-8 text-muted mb-3" />
            <p className="text-sm font-medium text-ink">
              No recent activity
            </p>
            <p className="text-xs text-muted mt-1">
              Your activity history will appear here
              when activity tracking is implemented.
            </p>
          </div>
        </SectionCard>

        {/* Alerts */}
        <SectionCard
          title={
            <div className="flex items-center gap-2">
              <BellRing className="w-4 h-4 text-over" />
              <span>Alerts</span>
            </div>
          }
          className="h-fit"
        >
          <div className="flex flex-col items-center text-center py-6">
            <BellRing className="w-8 h-8 text-muted mb-3" />
            <p className="text-sm font-medium text-ink">
              No new alerts
            </p>
            <p className="text-xs text-muted mt-1">
              Groundwater alerts will appear here
              when the alert service is integrated.
            </p>
          </div>
        </SectionCard>

      </div>
    </>
  );
}
