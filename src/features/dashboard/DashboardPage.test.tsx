import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { tickets } from "../tickets/mockTickets";
import { DashboardPage } from "./DashboardPage";

describe("DashboardPage", () => {
  it("keeps pending ticket rows in a named, keyboard-focusable scroll region", () => {
    render(<DashboardPage />);

    const tableRegion = screen.getByRole("region", { name: "처리 대기 티켓 표" });
    expect(tableRegion).toHaveAttribute("tabindex", "0");
    expect(tableRegion).toContainElement(screen.getByRole("table"));
  });

  it("shows the ticket count for each status", () => {
    render(<DashboardPage />);

    const summary = screen.getByRole("region", { name: "상태별 티켓" });

    expect(within(summary).getByText("신규")).toBeVisible();
    expect(within(summary).getAllByText("3건")).toHaveLength(4);
  });

  it("opens a pending ticket through the supplied callback", async () => {
    const onTicketOpen = vi.fn();
    const user = userEvent.setup();

    render(<DashboardPage onTicketOpen={onTicketOpen} />);

    await user.click(screen.getByRole("button", { name: "TKT-1001 결제 내역 확인 요청 열기" }));
    expect(onTicketOpen).toHaveBeenCalledWith("TKT-1001");
  });

  it("disables a pending ticket link when no detail action is supplied", () => {
    render(<DashboardPage />);

    expect(screen.getByRole("button", { name: "TKT-1001 결제 내역 확인 요청 열기" })).toBeDisabled();
  });

  it("announces loading while the dashboard data is unavailable", () => {
    render(<DashboardPage initialLoadState="loading" />);

    expect(screen.getByRole("status")).toHaveTextContent("대시보드를 불러오는 중입니다");
  });

  it("announces an error and retries the local dashboard view", async () => {
    const user = userEvent.setup();

    render(<DashboardPage initialLoadState="error" />);

    expect(screen.getByRole("status")).toHaveTextContent("대시보드를 불러올 수 없습니다");
    await user.click(screen.getByRole("button", { name: "다시 시도" }));
    expect(screen.getByRole("heading", { name: "대시보드" })).toBeVisible();
  });

  it("explains when no ticket is waiting for processing", () => {
    const noPendingTickets = tickets.filter(
      ({ status }) => status === "waiting_customer" || status === "resolved",
    );

    render(<DashboardPage tickets={noPendingTickets} />);

    expect(screen.getByRole("status")).toHaveTextContent("처리 대기 티켓이 없습니다");
  });
});
