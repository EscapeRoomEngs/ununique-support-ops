import type { Ticket, TicketFilters } from "./types";

export type { Ticket, TicketFilters } from "./types";

export function filterTickets(tickets: Ticket[], filters: TicketFilters): Ticket[] {
  const keyword = filters.keyword.trim().toLocaleLowerCase();

  return tickets.filter((ticket) => {
    const matchesKeyword = !keyword || [ticket.id, ticket.subject, ticket.customerName]
      .some((value) => value.toLocaleLowerCase().includes(keyword));
    const matchesStatus = filters.status === "all" || ticket.status === filters.status;
    const matchesAssignee = filters.assigneeId === "all" || ticket.assigneeId === filters.assigneeId;

    return matchesKeyword && matchesStatus && matchesAssignee;
  });
}

export function getPage(tickets: Ticket[], currentPage: number, pageSize: number): Ticket[] {
  const startIndex = Math.max(currentPage - 1, 0) * pageSize;
  return tickets.slice(startIndex, startIndex + pageSize);
}

export function togglePageSelection(
  selectedTicketIds: Set<string>,
  pageTickets: Ticket[],
  shouldSelect: boolean,
): Set<string> {
  const nextSelection = new Set(selectedTicketIds);

  pageTickets.forEach((ticket) => {
    if (shouldSelect) {
      nextSelection.add(ticket.id);
    } else {
      nextSelection.delete(ticket.id);
    }
  });

  return nextSelection;
}
