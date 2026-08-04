import { describe, expect, it } from "vitest";
import { tickets } from "./mockTickets";
import { applyTicketUpdate } from "./ticketProcessingState";

describe("ticketProcessingState", () => {
  it("updates status and assignee and records reply history", () => {
    const updatedTicket = applyTicketUpdate(
      tickets[0],
      { status: "in_progress", assigneeId: "minsu", reply: "결제 내역을 확인해 드리겠습니다." },
      "2026-08-04T10:00:00+09:00",
    );

    expect(updatedTicket).toMatchObject({ status: "in_progress", assigneeId: "minsu" });
    expect(updatedTicket.history.map(({ message }) => message)).toEqual(expect.arrayContaining([
      "상태가 처리 중으로 변경되었습니다.",
      "담당자가 박민수로 변경되었습니다.",
      "답변이 등록되었습니다: 결제 내역을 확인해 드리겠습니다.",
    ]));
  });

  it("uses 로 for a status label that ends without a final consonant", () => {
    const updatedTicket = applyTicketUpdate(
      tickets[0],
      { status: "waiting_customer", assigneeId: "jiyun", reply: "" },
      "2026-08-04T10:00:00+09:00",
    );

    expect(updatedTicket.history[0]).toMatchObject({
      message: "상태가 고객 응답 대기로 변경되었습니다.",
    });
  });
});
