import { useState } from "react";
import { Body, Button, Heading } from "@escaperoomengs/ununique-design-system-web";
import { DashboardPage } from "../features/dashboard/DashboardPage";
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
    <AppShell activeScreen={activeScreen} onNavigate={navigate}>
      {screen.name === "dashboard" ? <DashboardPage onTicketOpen={openTicket} /> : null}
      {screen.name === "tickets" ? <TicketListPage onTicketOpen={openTicket} /> : null}
      {screen.name === "ticket-detail" ? (
        <section aria-labelledby="selected-ticket-heading" className="ticket-detail-placeholder">
          <Heading fontStyle="Large" id="selected-ticket-heading">티켓 상세</Heading>
          <Body>선택한 티켓: {screen.ticketId}</Body>
          <Button text="티켓 목록으로 돌아가기" property="outlined" onClick={() => setScreen({ name: "tickets" })} />
        </section>
      ) : null}
    </AppShell>
  );
}
