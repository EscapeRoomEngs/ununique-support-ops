import { useState } from "react";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { TicketListPage } from "../features/tickets/TicketListPage";
import { AppShell } from "../shared/layout/AppShell";

type AppScreen = "dashboard" | "tickets";

export default function App() {
  const [screen, setScreen] = useState<AppScreen>("dashboard");

  return (
    <AppShell activeScreen={screen} onNavigate={setScreen}>
      {screen === "dashboard" ? <DashboardPage /> : <TicketListPage />}
    </AppShell>
  );
}
