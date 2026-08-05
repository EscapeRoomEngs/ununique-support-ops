import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { TicketListPage } from "./TicketListPage";

expect.extend(toHaveNoViolations);

describe("TicketListPage", () => {
  it("groups filters and ticket results into distinct named regions", () => {
    render(<TicketListPage />);

    const filterRegion = screen.getByRole("region", { name: "티켓 검색 및 필터" });
    const searchField = screen.getByRole("textbox", { name: "검색어" });

    expect(filterRegion).toHaveClass("ticket-list-page__filter-panel");
    expect(searchField.closest(".ticket-list-page__filter-search"))
      .toHaveClass("ticket-list-page__filter-search");
    expect(within(filterRegion).getByRole("group", { name: "상태" }))
      .toHaveClass("ticket-list-page__filter-control");
    expect(within(filterRegion).getByRole("group", { name: "담당자" }))
      .toHaveClass("ticket-list-page__filter-control");
    expect(screen.getByRole("region", { name: "검색 결과" }))
      .toHaveClass("ticket-list-page__table-surface");
    expect(document.querySelector(".ticket-list-page__content"))
      .toHaveStyle({ gap: "24px" });
  });

  it("keeps a level-one page heading and level-two section headings", () => {
    render(<TicketListPage />);

    expect(screen.getByRole("heading", { name: "티켓 목록", level: 1 })).toBeVisible();
    expect(screen.getByRole("heading", { name: "티켓 검색 및 필터" }).tagName)
      .toBe("H2");
    expect(screen.getByRole("heading", { name: "티켓 검색 및 필터", level: 2 }))
      .toBeVisible();
    expect(screen.getByRole("heading", { name: "검색 결과", level: 2 }))
      .toBeVisible();
    expect(screen.getByLabelText("검색어")).toHaveAttribute("id", "ticket-search");
  });

  it("uses the design system full-width controls for filters", () => {
    render(<TicketListPage />);

    expect(screen.getByRole("textbox", { name: "검색어" }).parentElement).toHaveClass("w-full");
    expect(within(screen.getByRole("group", { name: "상태" })).getByRole("combobox").parentElement)
      .toHaveClass("w-full");
    expect(within(screen.getByRole("group", { name: "담당자" })).getByRole("combobox").parentElement)
      .toHaveClass("w-full");
  });

  it("keeps keyboard focus on the search field", async () => {
    const user = userEvent.setup();
    render(<TicketListPage />);

    await user.tab();

    expect(screen.getByRole("textbox", { name: "검색어" })).toHaveFocus();
  });

  it("filters tickets when an operator selects New with the keyboard", async () => {
    const user = userEvent.setup();
    render(<TicketListPage />);

    const statusFilter = within(screen.getByRole("group", { name: "상태" })).getByRole(
      "combobox",
      { name: "전체 상태" },
    );
    statusFilter.focus();
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");

    expect(screen.getByText("결제 내역 확인 요청")).toBeVisible();
    expect(screen.queryByText("로그인 오류 문의")).not.toBeInTheDocument();
  });

  it("filters visible tickets when an operator searches by keyword", async () => {
    const user = userEvent.setup();

    render(<TicketListPage />);

    expect(screen.getByText("결제 내역 확인 요청")).toBeVisible();
    expect(screen.getByText("로그인 오류 문의")).toBeVisible();

    await user.type(screen.getByRole("textbox", { name: "검색어" }), "결제");

    expect(screen.getByText("결제 내역 확인 요청")).toBeVisible();
    expect(screen.queryByText("로그인 오류 문의")).not.toBeInTheDocument();
  });

  it("filters tickets by status", async () => {
    const user = userEvent.setup();

    render(<TicketListPage />);

    const statusFilter = within(screen.getByRole("group", { name: "상태" }));
    await user.click(statusFilter.getByRole("combobox", { name: "전체 상태" }));
    await user.click(screen.getByRole("option", { name: "신규" }));

    expect(screen.getByText("결제 내역 확인 요청")).toBeVisible();
    expect(screen.queryByText("로그인 오류 문의")).not.toBeInTheDocument();
  });

  it("selects every ticket on the current page", async () => {
    const user = userEvent.setup();

    render(<TicketListPage />);

    await user.click(screen.getByRole("checkbox", { name: "현재 페이지 티켓 전체 선택" }));

    expect(screen.getByText("5건 선택됨")).toBeVisible();
    expect(screen.getByRole("checkbox", { name: "TKT-1001 선택" })).toBeChecked();
  });

  it("moves to the next ticket page", async () => {
    const user = userEvent.setup();

    render(<TicketListPage />);

    await user.click(screen.getByRole("button", { name: "다음 페이지" }));

    expect(screen.getByText("정산 영수증 발급 요청")).toBeVisible();
    expect(screen.queryByText("결제 내역 확인 요청")).not.toBeInTheDocument();
  });

  it("opens a ticket when its subject is activated", async () => {
    const onTicketOpen = vi.fn();
    const user = userEvent.setup();

    render(<TicketListPage onTicketOpen={onTicketOpen} />);

    await user.click(screen.getByRole("button", { name: "TKT-1001 결제 내역 확인 요청 열기" }));
    expect(onTicketOpen).toHaveBeenCalledWith("TKT-1001");
  });

  it("shows a reset action when no ticket matches", async () => {
    const user = userEvent.setup();

    render(<TicketListPage />);

    await user.type(screen.getByRole("textbox", { name: "검색어" }), "없는 문의");

    expect(screen.getByRole("status")).toHaveTextContent("조건에 맞는 티켓이 없습니다");
    const resetButton = screen.getByRole("button", { name: "필터 초기화" });
    expect(resetButton).toHaveClass("ticket-list-page__filter-reset");
    expect(resetButton.parentElement).toHaveClass("ticket-list-page__filters");
    await user.click(resetButton);
    expect(screen.getByText("결제 내역 확인 요청")).toBeVisible();
  });

  it("announces loading while ticket data is unavailable", () => {
    render(<TicketListPage initialLoadState="loading" />);

    expect(screen.getByRole("status")).toHaveTextContent("티켓을 불러오는 중입니다");
  });

  it("explains a loading error and lets the operator retry", async () => {
    const user = userEvent.setup();

    render(<TicketListPage initialLoadState="error" />);

    expect(screen.getByRole("status")).toHaveTextContent("티켓을 불러올 수 없습니다");
    await user.click(screen.getByRole("button", { name: "다시 시도" }));
    expect(screen.getByText("결제 내역 확인 요청")).toBeVisible();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<TicketListPage />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
