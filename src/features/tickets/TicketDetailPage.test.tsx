import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { TicketDetailPage } from "./TicketDetailPage";

expect.extend(toHaveNoViolations);

describe("TicketDetailPage", () => {
  it("uses a full-width flex column for page content", () => {
    render(<TicketDetailPage ticketId="TKT-1001" onBackToList={() => undefined} />);

    expect(document.querySelector(".ticket-detail-page__content")).toHaveClass("flex");
  });

  it("uses a full-width reply control", () => {
    render(<TicketDetailPage ticketId="TKT-1001" onBackToList={() => undefined} />);

    expect(screen.getByRole("textbox", { name: "답변" }).parentElement).toHaveClass("w-full");
  });

  it("renders the inquiry, customer, and processing history", () => {
    render(<TicketDetailPage ticketId="TKT-1001" onBackToList={() => undefined} />);

    expect(screen.getByRole("heading", { name: "결제 내역 확인 요청" })).toBeVisible();
    expect(screen.getByText("결제 내역을 확인하고 싶습니다.")).toBeVisible();
    expect(screen.getByText("주식회사 유니크")).toBeVisible();
    expect(screen.getByRole("heading", { name: "처리 이력" })).toBeVisible();
  });

  it("returns to the ticket list when the return action is selected", async () => {
    const onBackToList = vi.fn();
    const user = userEvent.setup();

    render(<TicketDetailPage ticketId="TKT-1001" onBackToList={onBackToList} />);

    await user.click(screen.getByRole("button", { name: "티켓 목록으로 돌아가기" }));
    expect(onBackToList).toHaveBeenCalledOnce();
  });

  it("announces loading while ticket data is unavailable", () => {
    render(<TicketDetailPage ticketId="TKT-1001" initialLoadState="loading" onBackToList={() => undefined} />);

    expect(screen.getByRole("status")).toHaveTextContent("티켓을 불러오는 중입니다");
  });

  it("announces an error and retries the local ticket detail", async () => {
    const user = userEvent.setup();

    render(<TicketDetailPage ticketId="TKT-1001" initialLoadState="error" onBackToList={() => undefined} />);

    expect(screen.getByRole("status")).toHaveTextContent("티켓을 불러올 수 없습니다");
    await user.click(screen.getByRole("button", { name: "다시 시도" }));
    expect(screen.getByText("결제 내역을 확인하고 싶습니다.")).toBeVisible();
  });

  it("explains an unknown ticket ID", () => {
    render(<TicketDetailPage ticketId="TKT-9999" onBackToList={() => undefined} />);

    expect(screen.getByRole("status")).toHaveTextContent("티켓을 찾을 수 없습니다");
  });

  it("confirms draft processing changes before emitting an update", async () => {
    const onTicketUpdate = vi.fn();
    const user = userEvent.setup();

    render(<TicketDetailPage ticketId="TKT-1001" onBackToList={() => undefined} onTicketUpdate={onTicketUpdate} />);

    await user.type(screen.getByRole("textbox", { name: "답변" }), "확인 후 안내드리겠습니다.");
    await user.click(screen.getByRole("button", { name: "변경사항 저장" }));

    expect(onTicketUpdate).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog", { name: "티켓 변경사항을 저장할까요?" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "저장" }));
    expect(onTicketUpdate).toHaveBeenCalledWith(expect.objectContaining({ reply: "확인 후 안내드리겠습니다." }));
    expect(screen.getByRole("status")).toHaveTextContent("티켓이 업데이트되었습니다");
  });

  it("cancels the confirmation with Escape and restores focus to the save action", async () => {
    const onTicketUpdate = vi.fn();
    const user = userEvent.setup();
    render(<TicketDetailPage ticketId="TKT-1001" onBackToList={() => undefined} onTicketUpdate={onTicketUpdate} />);

    await user.type(screen.getByRole("textbox", { name: "답변" }), "답변 초안");
    const save = screen.getByRole("button", { name: "변경사항 저장" });
    fireEvent.click(save);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeVisible();
    const cancel = screen.getByRole("button", { name: "취소" });
    expect(cancel).toHaveFocus();
    await user.click(dialog);
    expect(dialog).toBeVisible();
    expect(cancel).toHaveFocus();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(save).toHaveFocus();
    expect(screen.getByRole("textbox", { name: "답변" })).toHaveValue("답변 초안");
    expect(onTicketUpdate).not.toHaveBeenCalled();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(
      <TicketDetailPage ticketId="TKT-1001" onBackToList={() => undefined} />,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
