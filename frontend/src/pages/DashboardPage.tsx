import { useState } from "react";
import { Navigate, Routes, Route } from "react-router-dom";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardOverview from "@/components/dashboard/DashboardOverview";
import DashboardApplication from "@/components/dashboard/DashboardApplication";
import DashboardPortfolio from "@/components/dashboard/DashboardPortfolio";
import DashboardEvents from "@/components/dashboard/DashboardEvents";
import DashboardMessages from "@/components/dashboard/DashboardMessages";
import DashboardSettings from "@/components/dashboard/DashboardSettings";
import DashboardStartup from "@/components/dashboard/DashboardStartup";
import { flags } from "@/lib/flags";

const DashboardPage = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col md:flex-row">
      <DashboardSidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <main id="dashboard-main" className="min-w-0 flex-1 p-4 sm:p-6 md:p-8">
        <Routes>
          <Route index element={<DashboardOverview />} />
          {flags.dashboardV2 && <Route path="programs" element={<DashboardStartup />} />}
          <Route path="application" element={<DashboardApplication />} />
          <Route path="portfolio" element={<DashboardPortfolio />} />
          <Route path="events" element={<DashboardEvents />} />
          <Route path="messages" element={<DashboardMessages />} />
          <Route path="settings" element={<DashboardSettings />} />
          {/* Unknown dashboard paths go back to the overview instead of an empty panel. */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
};

export default DashboardPage;
