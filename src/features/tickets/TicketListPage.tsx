import {
  Body,
  Button,
  Checkbox,
  Container,
  Dropdown,
  Heading,
  Label,
  Pagination,
  TextField,
  type DropdownOption,
} from "@escaperoomengs/ununique-design-system-web";
import { useMemo, useState } from "react";
import { assignees, tickets as mockTickets } from "./mockTickets";
import { filterTickets, getPage, togglePageSelection } from "./ticketListState";
import { ticketStatusLabels, type Ticket, type TicketFilters } from "./types";

const pageSize = 5;

const initialFilters: TicketFilters = {
  keyword: "",
  status: "all",
  assigneeId: "all",
};

type TicketListLoadState = "ready" | "loading" | "error";

interface TicketListPageProps {
  initialLoadState?: TicketListLoadState;
  onTicketOpen?: (ticketId: string) => void;
  tickets?: Ticket[];
}

const statusOptions = [
  { id: "all", name: "전체 상태" },
  ...Object.entries(ticketStatusLabels).map(([id, name]) => ({ id, name })),
];

const assigneeOptions: DropdownOption[] = [
  { id: "all", name: "전체 담당자" },
  ...assignees.map(({ id, name }) => ({ id, name })),
];

function formatUpdatedAt(updatedAt: string): string {
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(updatedAt));
}

export function TicketListPage({ initialLoadState = "ready", onTicketOpen, tickets = mockTickets }: TicketListPageProps) {
  const [filters, setFilters] = useState<TicketFilters>(initialFilters);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadState, setLoadState] = useState<TicketListLoadState>(initialLoadState);
  const [selectedTicketIds, setSelectedTicketIds] = useState<Set<string>>(
    new Set(),
  );

  const filteredTickets = useMemo(
    () => filterTickets(tickets, filters),
    [filters, tickets],
  );
  const totalPageCount = Math.max(Math.ceil(filteredTickets.length / pageSize), 1);
  const currentPageTickets = getPage(filteredTickets, currentPage, pageSize);
  const areCurrentPageTicketsSelected = currentPageTickets.length > 0
    && currentPageTickets.every((ticket) => selectedTicketIds.has(ticket.id));
  const hasActiveFilters = Boolean(
    filters.keyword || filters.status !== "all" || filters.assigneeId !== "all",
  );

  function updateFilters(nextFilters: TicketFilters) {
    const visibleTicketIds = new Set(
      filterTickets(tickets, nextFilters).map((ticket) => ticket.id),
    );

    setFilters(nextFilters);
    setCurrentPage(1);
    setSelectedTicketIds((currentSelection) => new Set(
      [...currentSelection].filter((ticketId) => visibleTicketIds.has(ticketId)),
    ));
  }

  function resetFilters() {
    setFilters(initialFilters);
    setCurrentPage(1);
    setSelectedTicketIds(new Set());
  }

  return (
    <section className="uui-root ticket-list-page" aria-labelledby="ticket-list-heading">
      <Container
        direction="column"
        align="stretch"
        spacing={24}
        className="ticket-list-page__content"
      >
        <header>
          <Heading fontStyle="Large" id="ticket-list-heading">티켓 목록</Heading>
          <Body fontColor="secondary">고객 문의를 검색하고 처리 상태를 확인하세요.</Body>
        </header>

        <section>
          <Container
            direction="column"
            align="stretch"
            spacing={16}
            bgColor="primary"
            borderColor="default"
            radius={8}
            role="region"
            aria-labelledby="ticket-filter-heading"
            className="ticket-list-page__filter-panel"
          >
            <Heading fontStyle="Medium" id="ticket-filter-heading">
              티켓 검색 및 필터
            </Heading>
            <div className="ticket-list-page__filters">
              <Container
                direction="column"
                align="stretch"
                spacing={8}
                className="ticket-list-page__filter-search"
              >
                <Label htmlFor="ticket-search" fontColor="secondary">검색어</Label>
                <TextField
                  id="ticket-search"
                  placeholder="티켓 번호, 제목, 고객명을 입력하세요"
                  size="Large"
                  value={filters.keyword}
                  onChange={(keyword) => updateFilters({ ...filters, keyword })}
                />
              </Container>

              <fieldset className="ticket-list-page__filter-group ticket-list-page__filter-control">
                <legend>상태</legend>
                <Dropdown
                  className="ticket-list-page__filter-dropdown"
                  keyValue={{ id: "id", name: "name" }}
                  optionList={statusOptions}
                  selected={statusOptions.find((option) => option.id === filters.status)}
                  onChange={(option) => updateFilters({
                    ...filters,
                    status: String(option.id) as TicketFilters["status"],
                  })}
                />
              </fieldset>

              <fieldset className="ticket-list-page__filter-group ticket-list-page__filter-control">
                <legend>담당자</legend>
                <Dropdown
                  className="ticket-list-page__filter-dropdown"
                  keyValue={{ id: "id", name: "name" }}
                  optionList={assigneeOptions}
                  selected={assigneeOptions.find((option) => option.id === filters.assigneeId)}
                  onChange={(option) => updateFilters({
                    ...filters,
                    assigneeId: String(option.id),
                  })}
                />
              </fieldset>

              {hasActiveFilters && (
                <Button
                  text="필터 초기화"
                  property="outlined"
                  className="ticket-list-page__filter-reset"
                  onClick={resetFilters}
                />
              )}
            </div>
          </Container>
        </section>

        <section>
          <Container
            direction="column"
            align="stretch"
            spacing={16}
            bgColor="primary"
            borderColor="default"
            radius={8}
            role="region"
            aria-labelledby="ticket-results-heading"
            className="ticket-list-page__table-surface"
          >
            <div className="ticket-list-page__results-heading">
              <Heading fontStyle="Medium" id="ticket-results-heading">
                검색 결과
              </Heading>
              <Body fontColor="secondary" className="ticket-list-page__result-summary">
                <span>{filteredTickets.length}건</span>
                <span aria-live="polite">{selectedTicketIds.size}건 선택됨</span>
              </Body>
            </div>

            {loadState === "loading" ? (
              <div role="status">
                <Body>티켓을 불러오는 중입니다.</Body>
              </div>
            ) : loadState === "error" ? (
              <Container
                direction="column"
                align="flex-start"
                spacing={16}
                role="status"
              >
                <Body>티켓을 불러올 수 없습니다. 다시 시도해 주세요.</Body>
                <Button text="다시 시도" property="outlined" onClick={() => setLoadState("ready")} />
              </Container>
            ) : filteredTickets.length === 0 ? (
              <div role="status">
                <Body>조건에 맞는 티켓이 없습니다.</Body>
              </div>
            ) : (
              <>
                <div className="ticket-list-page__table-scroll">
                  <table className="ticket-list-page__table">
                    <thead>
                      <tr>
                        <th scope="col">
                          <Checkbox
                            id="select-current-page"
                            value=""
                            checked={areCurrentPageTicketsSelected}
                            aria-label="현재 페이지 티켓 전체 선택"
                            onChange={() => setSelectedTicketIds((currentSelection) => togglePageSelection(
                              currentSelection,
                              currentPageTickets,
                              !areCurrentPageTicketsSelected,
                            ))}
                          />
                        </th>
                        <th scope="col">티켓 번호</th>
                        <th scope="col">제목</th>
                        <th scope="col">고객</th>
                        <th scope="col">상태</th>
                        <th scope="col">담당자</th>
                        <th scope="col">최종 업데이트</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentPageTickets.map((ticket) => {
                        const assignee = assignees.find(({ id }) => id === ticket.assigneeId);

                        return (
                          <tr key={ticket.id}>
                            <td>
                              <Checkbox
                                id={`select-${ticket.id}`}
                                value=""
                                checked={selectedTicketIds.has(ticket.id)}
                                aria-label={`${ticket.id} 선택`}
                                onChange={() => setSelectedTicketIds((currentSelection) => togglePageSelection(
                                  currentSelection,
                                  [ticket],
                                  !currentSelection.has(ticket.id),
                                ))}
                              />
                            </td>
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

                {totalPageCount > 1 && (
                  <nav aria-label="티켓 페이지네이션" className="ticket-list-page__pagination">
                    <Pagination
                      currentPageIndex={currentPage - 1}
                      totalPageCnt={totalPageCount}
                      onPageChange={(pageIndex) => setCurrentPage(pageIndex + 1)}
                    />
                  </nav>
                )}
              </>
            )}
          </Container>
        </section>
      </Container>
    </section>
  );
}
