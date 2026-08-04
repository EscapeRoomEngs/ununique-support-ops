import {
  Body,
  Button,
  Container,
  Dialog,
  Dropdown,
  Heading,
  Label,
  TextField,
  type DropdownOption,
} from "@escaperoomengs/ununique-design-system-web";
import { useState } from "react";
import { assignees, tickets as mockTickets } from "./mockTickets";
import { findTicketById } from "./ticketDetailState";
import type { TicketUpdate } from "./ticketProcessingState";
import { ticketStatusLabels, type Ticket } from "./types";

interface TicketDetailPageProps {
  ticketId: string;
  onBackToList: () => void;
  onTicketUpdate?: (update: TicketUpdate) => void;
  tickets?: Ticket[];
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
  onTicketUpdate,
  tickets = mockTickets,
}: TicketDetailPageProps) {
  const [loadState, setLoadState] = useState<TicketDetailLoadState>(initialLoadState);
  const [draftStatus, setDraftStatus] = useState<string>("");
  const [draftAssigneeId, setDraftAssigneeId] = useState("");
  const [reply, setReply] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);
  const [isUpdated, setIsUpdated] = useState(false);
  const ticket = findTicketById(tickets, ticketId);

  if (loadState === "loading" || loadState === "error" || !ticket) {
    const message = loadState === "loading"
      ? "티켓을 불러오는 중입니다."
      : loadState === "error"
        ? "티켓을 불러올 수 없습니다. 다시 시도해 주세요."
        : "티켓을 찾을 수 없습니다.";

    return (
      <section className="uui-root ticket-detail-page">
        <Container
          direction="column"
          align="stretch"
          spacing={24}
          className="ticket-detail-page__content"
        >
          <Container
            direction="column"
            align="flex-start"
            spacing={16}
            bgColor="primary"
            borderColor="default"
            radius={8}
            role="status"
            className="ticket-detail-page__state"
          >
            <Body>{message}</Body>
            {loadState === "error" ? (
              <Button text="다시 시도" property="outlined" onClick={() => setLoadState("ready")} />
            ) : null}
            <Button text="티켓 목록으로 돌아가기" property="outlined" onClick={onBackToList} />
          </Container>
        </Container>
      </section>
    );
  }

  const assignee = assignees.find(({ id }) => id === ticket.assigneeId);
  const selectedStatus = draftStatus || ticket.status;
  const selectedAssigneeId = draftAssigneeId || ticket.assigneeId;
  const statusOptions: DropdownOption[] = Object.entries(ticketStatusLabels).map(([id, name]) => ({ id, name }));
  const assigneeOptions: DropdownOption[] = assignees.map(({ id, name }) => ({ id, name }));
  const hasChanges = selectedStatus !== ticket.status || selectedAssigneeId !== ticket.assigneeId || Boolean(reply.trim());

  function confirmUpdate() {
    onTicketUpdate?.({
      status: selectedStatus as TicketUpdate["status"],
      assigneeId: selectedAssigneeId,
      reply,
    });
    setIsConfirming(false);
    setIsUpdated(true);
  }

  return (
    <section className="uui-root ticket-detail-page" aria-labelledby="ticket-detail-heading">
      <Container
        direction="column"
        align="stretch"
        spacing={24}
        className="ticket-detail-page__content"
      >
        <header className="ticket-detail-page__header">
          <div>
            <Heading fontStyle="Large" id="ticket-detail-heading">{ticket.subject}</Heading>
            <Body fontColor="secondary">{ticket.id} · {ticketStatusLabels[ticket.status]} · {assignee?.name ?? "미배정"}</Body>
          </div>
          <Button text="티켓 목록으로 돌아가기" property="outlined" onClick={onBackToList} />
        </header>

        <Container
          direction="column"
          align="stretch"
          spacing={16}
          bgColor="primary"
          borderColor="default"
          radius={8}
          role="region"
          className="ticket-detail-page__section"
          aria-labelledby="ticket-message-heading"
        >
          <Heading
            fontStyle="Medium"
            id="ticket-message-heading"
          >
            문의 내용
          </Heading>
          <Body>{ticket.message}</Body>
        </Container>

        <Container
          direction="column"
          align="stretch"
          spacing={16}
          bgColor="primary"
          borderColor="default"
          radius={8}
          role="region"
          className="ticket-detail-page__section"
          aria-labelledby="ticket-customer-heading"
        >
          <Heading
            fontStyle="Medium"
            id="ticket-customer-heading"
          >
            고객 정보
          </Heading>
          <dl className="ticket-detail-page__customer-list">
            <div><dt>회사명</dt><dd>{ticket.customer.organizationName}</dd></div>
            <div><dt>담당자</dt><dd>{ticket.customer.contactName}</dd></div>
            <div><dt>이메일</dt><dd>{ticket.customer.email}</dd></div>
            <div><dt>요금제</dt><dd>{ticket.customer.planName}</dd></div>
          </dl>
        </Container>

        <Container
          direction="column"
          align="stretch"
          spacing={16}
          bgColor="primary"
          borderColor="default"
          radius={8}
          role="region"
          className="ticket-detail-page__section"
          aria-labelledby="ticket-processing-heading"
        >
          <Heading
            fontStyle="Medium"
            id="ticket-processing-heading"
          >
            티켓 처리
          </Heading>
          <div className="ticket-detail-page__processing">
            <fieldset className="ticket-detail-page__filter-group">
              <legend>상태</legend>
              <Dropdown
                className="ticket-detail-page__filter-dropdown"
                keyValue={{ id: "id", name: "name" }}
                optionList={statusOptions}
                selected={statusOptions.find((option) => option.id === selectedStatus)}
                onChange={(option) => { setDraftStatus(String(option.id)); setIsUpdated(false); }}
              />
            </fieldset>
            <fieldset className="ticket-detail-page__filter-group">
              <legend>담당자</legend>
              <Dropdown
                className="ticket-detail-page__filter-dropdown"
                keyValue={{ id: "id", name: "name" }}
                optionList={assigneeOptions}
                selected={assigneeOptions.find((option) => option.id === selectedAssigneeId)}
                onChange={(option) => { setDraftAssigneeId(String(option.id)); setIsUpdated(false); }}
              />
            </fieldset>
            <div className="ticket-detail-page__processing-field">
              <Label htmlFor="ticket-reply" fontColor="secondary">답변</Label>
              <TextField id="ticket-reply" size="Large" value={reply} onChange={(value) => { setReply(value); setIsUpdated(false); }} />
            </div>
            <div className="ticket-detail-page__processing-actions">
              <Button text="변경사항 저장" disabled={!hasChanges} onClick={() => setIsConfirming(true)} />
              {isUpdated ? (
                <Body role="status">
                  티켓이 업데이트되었습니다. 변경사항과 처리 이력을 확인하세요.
                </Body>
              ) : null}
            </div>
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
          className="ticket-detail-page__section"
          aria-labelledby="ticket-history-heading"
        >
          <Heading
            fontStyle="Medium"
            id="ticket-history-heading"
          >
            처리 이력
          </Heading>
          <ol className="ticket-detail-page__history">
            {ticket.history.map((historyItem) => (
              <li key={historyItem.id}>
                <Body>{historyItem.message}</Body>
                <Body fontColor="secondary">{historyItem.actorName} · {formatDateTime(historyItem.createdAt)}</Body>
              </li>
            ))}
          </ol>
        </Container>
      </Container>
      {isConfirming ? (
        <Dialog
          title="티켓 변경사항을 저장할까요?"
          messages={`상태: ${ticketStatusLabels[selectedStatus as TicketUpdate["status"]]}\n담당자: ${assignees.find(({ id }) => id === selectedAssigneeId)?.name ?? "미배정"}${reply.trim() ? `\n답변: ${reply.trim()}` : ""}`}
          btns={[
            { text: "취소", property: "outlined", onClick: () => setIsConfirming(false) },
            { text: "저장", onClick: confirmUpdate },
          ]}
        />
      ) : null}
    </section>
  );
}
