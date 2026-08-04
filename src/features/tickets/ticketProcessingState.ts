import { assignees } from "./mockTickets";
import { ticketStatusLabels, type Ticket, type TicketStatus } from "./types";

export interface TicketUpdate {
  status: TicketStatus;
  assigneeId: string;
  reply: string;
}

function getDirectionParticle(word: string): "로" | "으로" {
  const lastCharacter = word.at(-1);

  if (!lastCharacter) {
    return "으로";
  }

  const syllableIndex = (lastCharacter.codePointAt(0) ?? 0) - 0xac00;

  if (syllableIndex < 0 || syllableIndex >= 11172) {
    return "으로";
  }

  const finalConsonantIndex = syllableIndex % 28;

  return finalConsonantIndex === 0 || finalConsonantIndex === 8 ? "로" : "으로";
}

export function applyTicketUpdate(ticket: Ticket, update: TicketUpdate, updatedAt: string): Ticket {
  const history = [...ticket.history];

  if (ticket.status !== update.status) {
    const statusName = ticketStatusLabels[update.status];
    const statusWithParticle = `${statusName}${getDirectionParticle(statusName)}`;

    history.unshift({
      id: `${ticket.id}-status-${updatedAt}`,
      message: `상태가 ${statusWithParticle} 변경되었습니다.`,
      actorName: "운영자",
      createdAt: updatedAt,
    });
  }

  if (ticket.assigneeId !== update.assigneeId) {
    const assignee = assignees.find(({ id }) => id === update.assigneeId);
    history.unshift({
      id: `${ticket.id}-assignee-${updatedAt}`,
      message: `담당자가 ${assignee?.name ?? "미배정"}로 변경되었습니다.`,
      actorName: "운영자",
      createdAt: updatedAt,
    });
  }

  const reply = update.reply.trim();
  if (reply) {
    history.unshift({
      id: `${ticket.id}-reply-${updatedAt}`,
      message: `답변이 등록되었습니다: ${reply}`,
      actorName: "운영자",
      createdAt: updatedAt,
    });
  }

  return { ...ticket, status: update.status, assigneeId: update.assigneeId, updatedAt, history };
}
