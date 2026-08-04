import { useState } from "react";
import { ThemeProvider } from "@escaperoomengs/ununique-design-system-web";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { TicketDetailPage } from "../features/tickets/TicketDetailPage";
import { TicketListPage } from "../features/tickets/TicketListPage";
import { tickets as initialTickets } from "../features/tickets/mockTickets";
import { applyTicketUpdate, type TicketUpdate } from "../features/tickets/ticketProcessingState";
import { AppShell } from "../shared/layout/AppShell";

type AppScreen =
  | { name: "dashboard" }
  | { name: "tickets" }
  | { name: "ticket-detail"; ticketId: string };

export default function App() {
  const [screen, setScreen] = useState<AppScreen>({ name: "dashboard" });
  const [tickets, setTickets] = useState(initialTickets);

  function openTicket(ticketId: string) {
    setScreen({ name: "ticket-detail", ticketId });
  }

  function navigate(name: "dashboard" | "tickets") {
    setScreen(name === "dashboard" ? { name: "dashboard" } : { name: "tickets" });
  }

  function updateTicket(ticketId: string, update: TicketUpdate) {
    const updatedAt = new Date().toISOString();
    setTickets((currentTickets) => currentTickets.map((ticket) => (
      ticket.id === ticketId ? applyTicketUpdate(ticket, update, updatedAt) : ticket
    )));
  }

  const activeScreen = screen.name === "ticket-detail" ? "tickets" : screen.name;

  return (
    <ThemeProvider theme="red">
      <AppShell activeScreen={activeScreen} onNavigate={navigate}>
        {screen.name === "dashboard" ? <DashboardPage tickets={tickets} onTicketOpen={openTicket} /> : null}
        {screen.name === "tickets" ? <TicketListPage tickets={tickets} onTicketOpen={openTicket} /> : null}
        {screen.name === "ticket-detail" ? (
          <TicketDetailPage
            ticketId={screen.ticketId}
            tickets={tickets}
            onTicketUpdate={(update) => updateTicket(screen.ticketId, update)}
            onBackToList={() => setScreen({ name: "tickets" })}
          />
        ) : null}
      </AppShell>
    </ThemeProvider>
  );
}
