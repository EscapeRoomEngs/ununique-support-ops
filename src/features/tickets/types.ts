export type TicketStatus = "new" | "in_progress" | "waiting_customer" | "resolved";

export const ticketStatusLabels: Record<TicketStatus, string> = {
  new: "신규",
  in_progress: "처리 중",
  waiting_customer: "고객 응답 대기",
  resolved: "처리 완료",
};

export interface Assignee {
  id: string;
  name: string;
}

export interface Ticket {
  id: string;
  subject: string;
  customerName: string;
  status: TicketStatus;
  assigneeId: string;
  updatedAt: string;
}

export interface TicketFilters {
  keyword: string;
  status: TicketStatus | "all";
  assigneeId: string | "all";
}
