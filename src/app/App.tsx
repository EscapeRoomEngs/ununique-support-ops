import { useState } from "react";
import { ThemeProvider } from "@escaperoomengs/ununique-design-system-web";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { TicketDetailPage } from "../features/tickets/TicketDetailPage";
import { TicketListPage } from "../features/tickets/TicketListPage";
import { AppShell } from "../shared/layout/AppShell";

type AppScreen =
  | { name: "dashboard" }
  | { name: "tickets" }
  | { name: "ticket-detail"; ticketId: string };

export default function App() {
  const [screen, setScreen] = useState<AppScreen>({ name: "dashboard" });

  function openTicket(ticketId: string) {
    setScreen({ name: "ticket-detail", ticketId });
  }

  function navigate(name: "dashboard" | "tickets") {
    setScreen(name === "dashboard" ? { name: "dashboard" } : { name: "tickets" });
  }

  const activeScreen = screen.name === "ticket-detail" ? "tickets" : screen.name;

  return (
    <ThemeProvider theme="red">
      <AppShell activeScreen={activeScreen} onNavigate={navigate}>
        {screen.name === "dashboard" ? <DashboardPage onTicketOpen={openTicket} /> : null}
        {screen.name === "tickets" ? <TicketListPage onTicketOpen={openTicket} /> : null}
        {screen.name === "ticket-detail" ? (
          <TicketDetailPage
            ticketId={screen.ticketId}
            onBackToList={() => setScreen({ name: "tickets" })}
          />
        ) : null}
      </AppShell>
    </ThemeProvider>
  );
}
