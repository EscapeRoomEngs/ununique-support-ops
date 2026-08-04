import { describe, expect, it } from "vitest";
import {
  filterTickets,
  getPage,
  togglePageSelection,
} from "./ticketListState";
import type { Ticket } from "./types";

const ticketDetail: Pick<Ticket, "message" | "customer" | "history"> = {
  message: "테스트 문의입니다.",
  customer: {
    organizationName: "테스트 회사",
    contactName: "테스트 담당자",
    email: "test@example.com",
    planName: "Growth",
  },
  history: [],
};

const tickets: Ticket[] = [
  {
    id: "TKT-1001",
    subject: "결제 내역 확인 요청",
    customerName: "주식회사 유니크",
    status: "new",
    assigneeId: "jiyun",
    updatedAt: "2026-08-03T09:10:00+09:00",
    ...ticketDetail,
  },
  {
    id: "TKT-1002",
    subject: "로그인 오류 문의",
    customerName: "스튜디오 알파",
    status: "in_progress",
    assigneeId: "minsu",
    updatedAt: "2026-08-03T08:45:00+09:00",
    ...ticketDetail,
  },
  {
    id: "TKT-1003",
    subject: "권한 변경 요청",
    customerName: "베타 컴퍼니",
    status: "waiting_customer",
    assigneeId: "jiyun",
    updatedAt: "2026-08-02T17:20:00+09:00",
    ...ticketDetail,
  },
];

describe("ticket list state", () => {
  it("matches a case-insensitive keyword against ticket ID, subject, and customer name", () => {
    expect(
      filterTickets(tickets, {
        keyword: "결제",
        status: "all",
        assigneeId: "all",
      }),
    ).toEqual([tickets[0]]);

    expect(
      filterTickets(tickets, {
        keyword: "tkt-1002",
        status: "all",
        assigneeId: "all",
      }),
    ).toEqual([tickets[1]]);
  });

  it("requires both status and assignee filters when both are selected", () => {
    expect(
      filterTickets(tickets, {
        keyword: "",
        status: "new",
        assigneeId: "jiyun",
      }),
    ).toEqual([tickets[0]]);
  });

  it("returns the requested one-based page without changing the source list", () => {
    expect(getPage(tickets, 2, 2)).toEqual([tickets[2]]);
    expect(tickets).toHaveLength(3);
  });

  it("adds and removes only the current page ticket IDs from selection", () => {
    const page = [tickets[0], tickets[1]];
    const selected = togglePageSelection(new Set(["TKT-1003"]), page, true);

    expect(selected).toEqual(new Set(["TKT-1001", "TKT-1002", "TKT-1003"]));
    expect(togglePageSelection(selected, page, false)).toEqual(new Set(["TKT-1003"]));
  });
});
