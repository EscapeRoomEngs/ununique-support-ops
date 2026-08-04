import {
  Body,
  Button,
  Container,
  Heading,
} from "@escaperoomengs/ununique-design-system-web";
import { useState } from "react";
import { assignees, tickets } from "./mockTickets";
import { findTicketById } from "./ticketDetailState";
import { ticketStatusLabels } from "./types";

interface TicketDetailPageProps {
  ticketId: string;
  onBackToList: () => void;
  initialLoadState?: TicketDetailLoadState;
}

type TicketDetailLoadState = "ready" | "loading" | "error";

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function TicketDetailPage({
  ticketId,
  onBackToList,
  initialLoadState = "ready",
}: TicketDetailPageProps) {
  const [loadState, setLoadState] = useState<TicketDetailLoadState>(initialLoadState);
  const ticket = findTicketById(tickets, ticketId);

  if (loadState === "loading" || loadState === "error" || !ticket) {
    const message = loadState === "loading"
      ? "티켓을 불러오는 중입니다."
      : loadState === "error"
        ? "티켓을 불러올 수 없습니다. 다시 시도해 주세요."
        : "티켓을 찾을 수 없습니다.";

    return (
      <section className="uui-root ticket-detail-page">
        <Container direction="column" align="stretch" className="ticket-detail-page__content">
          <div role="status" className="ticket-detail-page__state">
            <Body>{message}</Body>
            {loadState === "error" ? (
              <Button text="다시 시도" property="outlined" onClick={() => setLoadState("ready")} />
            ) : null}
            <Button text="티켓 목록으로 돌아가기" property="outlined" onClick={onBackToList} />
          </div>
        </Container>
      </section>
    );
  }

  const assignee = assignees.find(({ id }) => id === ticket.assigneeId);

  return (
    <section className="uui-root ticket-detail-page" aria-labelledby="ticket-detail-heading">
      <Container direction="column" align="stretch" className="ticket-detail-page__content">
        <header className="ticket-detail-page__header">
          <div>
            <Heading fontStyle="Large" id="ticket-detail-heading">{ticket.subject}</Heading>
            <Body fontColor="secondary">{ticket.id} · {ticketStatusLabels[ticket.status]} · {assignee?.name ?? "미배정"}</Body>
          </div>
          <Button text="티켓 목록으로 돌아가기" property="outlined" onClick={onBackToList} />
        </header>

        <section aria-labelledby="ticket-message-heading">
          <h2 id="ticket-message-heading" className="ticket-list-page__section-title">문의 내용</h2>
          <Body>{ticket.message}</Body>
        </section>

        <section aria-labelledby="ticket-customer-heading">
          <h2 id="ticket-customer-heading" className="ticket-list-page__section-title">고객 정보</h2>
          <dl className="ticket-detail-page__customer-list">
            <div><dt>회사명</dt><dd>{ticket.customer.organizationName}</dd></div>
            <div><dt>담당자</dt><dd>{ticket.customer.contactName}</dd></div>
            <div><dt>이메일</dt><dd>{ticket.customer.email}</dd></div>
            <div><dt>요금제</dt><dd>{ticket.customer.planName}</dd></div>
          </dl>
        </section>

        <section aria-labelledby="ticket-history-heading">
          <h2 id="ticket-history-heading" className="ticket-list-page__section-title">처리 이력</h2>
          <ol className="ticket-detail-page__history">
            {ticket.history.map((historyItem) => (
              <li key={historyItem.id}>
                <Body>{historyItem.message}</Body>
                <Body fontColor="secondary">{historyItem.actorName} · {formatDateTime(historyItem.createdAt)}</Body>
              </li>
            ))}
          </ol>
        </section>
      </Container>
    </section>
  );
}
