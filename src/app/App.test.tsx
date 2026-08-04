import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("shows the dashboard first and opens the ticket list from navigation", async () => {
    const user = userEvent.setup();

    render(<App />);

    expect(screen.getByRole("heading", { name: "대시보드" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "티켓 목록" }));
    expect(screen.getByRole("heading", { name: "티켓 목록" })).toBeVisible();
  });

  it("keeps the selected ticket ID when a dashboard queue item is opened", async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole("button", { name: "TKT-1001 결제 내역 확인 요청 열기" }));
    expect(screen.getByText("선택한 티켓: TKT-1001")).toBeVisible();
  });
});
