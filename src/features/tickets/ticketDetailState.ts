import type { Ticket } from "./types";

export function findTicketById(tickets: Ticket[], ticketId: string): Ticket | undefined {
  return tickets.find((ticket) => ticket.id === ticketId);
}
