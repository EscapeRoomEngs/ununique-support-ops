import {
  Body,
  Button,
  Container,
  Heading,
  Title,
} from "@escaperoomengs/ununique-design-system-web";
import { useState } from "react";
import { assignees, tickets as mockTickets } from "../tickets/mockTickets";
import { ticketStatusLabels, type Ticket, type TicketStatus } from "../tickets/types";
import { getPendingTickets, getTicketStatusCounts } from "./dashboardState";

const statusOrder: TicketStatus[] = [
  "new",
  "in_progress",
  "waiting_customer",
  "resolved",
];

type DashboardLoadState = "ready" | "loading" | "error";

interface DashboardPageProps {
  initialLoadState?: DashboardLoadState;
  onTicketOpen?: (ticketId: string) => void;
  tickets?: Ticket[];
}

function formatUpdatedAt(updatedAt: string): string {
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(updatedAt));
}

export function DashboardPage({
  initialLoadState = "ready",
  onTicketOpen,
  tickets = mockTickets,
}: DashboardPageProps) {
  const [loadState, setLoadState] = useState<DashboardLoadState>(initialLoadState);
  const statusCounts = getTicketStatusCounts(tickets);
  const pendingTickets = getPendingTickets(tickets);

  return (
    <section className="dashboard-page" aria-labelledby="dashboard-heading">
      <header>
        <Heading fontStyle="Large" id="dashboard-heading">대시보드</Heading>
        <Body fontColor="secondary">티켓 처리 현황과 우선 처리 항목을 확인하세요.</Body>
      </header>

      {loadState === "loading" ? (
        <Container
          direction="column"
          align="flex-start"
          spacing={16}
          bgColor="primary"
          borderColor="default"
          radius={8}
          role="status"
          className="dashboard-page__state"
        >
          <Body>대시보드를 불러오는 중입니다.</Body>
        </Container>
      ) : loadState === "error" ? (
        <Container
          direction="column"
          align="flex-start"
          spacing={16}
          bgColor="primary"
          borderColor="default"
          radius={8}
          role="status"
          className="dashboard-page__state"
        >
          <Body>대시보드를 불러올 수 없습니다. 다시 시도해 주세요.</Body>
          <Button text="다시 시도" property="outlined" onClick={() => setLoadState("ready")} />
        </Container>
      ) : (
        <>
          <Container
            direction="column"
            align="stretch"
            spacing={16}
            bgColor="primary"
            borderColor="default"
            radius={8}
            role="region"
            className="dashboard-page__summary-section"
            aria-labelledby="ticket-status-summary-heading"
          >
            <Heading
              fontStyle="Medium"
              id="ticket-status-summary-heading"
            >
              상태별 티켓
            </Heading>
            <div className="dashboard-page__summary-grid">
              {statusOrder.map((status) => (
                <Container
                  key={status}
                  direction="column"
                  align="stretch"
                  spacing={8}
                  bgColor="primary"
                  borderColor="default"
                  radius={8}
                  className="dashboard-page__summary-card"
                >
                  <Body fontColor="secondary">{ticketStatusLabels[status]}</Body>
                  <Title fontStyle="Large" role="presentation">
                    {statusCounts[status]}건
                  </Title>
                </Container>
              ))}
            </div>
          </Container>

          <Container
            direction="column"
            align="stretch"
            spacing={16}
            bgColor="primary"
            borderColor="default"
            radius={8}
            role="region"
            className="dashboard-page__pending-section"
            aria-labelledby="pending-ticket-heading"
          >
            <Heading
              fontStyle="Medium"
              id="pending-ticket-heading"
            >
              처리 대기 티켓
            </Heading>
            {pendingTickets.length === 0 ? (
              <Container direction="column" align="flex-start" spacing={16} role="status">
                <Body>처리 대기 티켓이 없습니다.</Body>
              </Container>
            ) : (
              <div className="dashboard-page__table-scroll">
                <table className="ticket-list-page__table">
                  <thead>
                    <tr>
                      <th scope="col">티켓 번호</th>
                      <th scope="col">제목</th>
                      <th scope="col">고객</th>
                      <th scope="col">상태</th>
                      <th scope="col">담당자</th>
                      <th scope="col">최종 업데이트</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingTickets.map((ticket) => {
                      const assignee = assignees.find(({ id }) => id === ticket.assigneeId);

                      return (
                        <tr key={ticket.id}>
                          <td>{ticket.id}</td>
                          <td>
                            <Button
                              text={ticket.subject}
                              property="outlined"
                              aria-label={`${ticket.id} ${ticket.subject} 열기`}
                              disabled={!onTicketOpen}
                              onClick={() => onTicketOpen?.(ticket.id)}
                            />
                          </td>
                          <td>{ticket.customerName}</td>
                          <td>{ticketStatusLabels[ticket.status]}</td>
                          <td>{assignee?.name ?? "미배정"}</td>
                          <td>{formatUpdatedAt(ticket.updatedAt)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Container>
        </>
      )}
    </section>
  );
}
