import { describe, expect, it } from "vitest";
import { tickets } from "../tickets/mockTickets";
import { getPendingTickets, getTicketStatusCounts } from "./dashboardState";

describe("dashboardState", () => {
  it("counts every ticket once by status", () => {
    expect(getTicketStatusCounts(tickets)).toEqual({
      new: 3,
      in_progress: 3,
      waiting_customer: 3,
      resolved: 3,
    });
  });

  it("returns only new and in-progress tickets for the queue", () => {
    const pendingTickets = getPendingTickets(tickets);

    expect(pendingTickets.map(({ status }) => status))
      .toEqual(expect.arrayContaining(["new", "in_progress"]));
    expect(pendingTickets).toHaveLength(6);
  });
});
