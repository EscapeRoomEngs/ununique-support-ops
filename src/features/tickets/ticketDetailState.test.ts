import { describe, expect, it } from "vitest";
import { tickets } from "./mockTickets";
import { findTicketById } from "./ticketDetailState";

describe("ticketDetailState", () => {
  it("returns the inquiry detail for a known ticket ID", () => {
    expect(findTicketById(tickets, "TKT-1001")).toMatchObject({
      customer: { organizationName: "주식회사 유니크" },
      message: expect.any(String),
      history: expect.arrayContaining([
        expect.objectContaining({ actorName: expect.any(String) }),
      ]),
    });
  });

  it("returns undefined for an unknown ticket ID", () => {
    expect(findTicketById(tickets, "TKT-9999")).toBeUndefined();
  });
});
