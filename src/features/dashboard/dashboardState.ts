import type { Ticket, TicketStatus } from "../tickets/types";

const pendingStatuses = new Set<TicketStatus>(["new", "in_progress"]);

export function getTicketStatusCounts(tickets: Ticket[]): Record<TicketStatus, number> {
  return tickets.reduce<Record<TicketStatus, number>>(
    (counts, ticket) => ({
      ...counts,
      [ticket.status]: counts[ticket.status] + 1,
    }),
    { new: 0, in_progress: 0, waiting_customer: 0, resolved: 0 },
  );
}

export function getPendingTickets(tickets: Ticket[]): Ticket[] {
  return tickets.filter((ticket) => pendingStatuses.has(ticket.status));
}
