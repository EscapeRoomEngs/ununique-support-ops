import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe, toHaveNoViolations } from "jest-axe";
import { describe, expect, it } from "vitest";
import App from "./App";

expect.extend(toHaveNoViolations);

describe("App", () => {
  it("declares the Red design system theme boundary", () => {
    render(<App />);

    expect(screen.getByRole("main").closest("[data-uui-theme]")).toHaveAttribute(
      "data-uui-theme",
      "red",
    );
  });

  it("moves to the ticket list with the TabBar ArrowRight key", async () => {
    const user = userEvent.setup();
    render(<App />);

    screen.getByRole("tab", { name: "대시보드" }).focus();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("heading", { name: "티켓 목록" })).toBeVisible();
  });

  it("shows the dashboard first and opens the ticket list from navigation", async () => {
    const user = userEvent.setup();

    render(<App />);

    expect(screen.getByRole("heading", { name: "대시보드" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "티켓 목록" }));
    expect(screen.getByRole("heading", { name: "티켓 목록" })).toBeVisible();
  });

  it("opens the real ticket detail and returns to the list", async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole("button", { name: "TKT-1001 결제 내역 확인 요청 열기" }));
    expect(screen.getByText("결제 내역을 확인하고 싶습니다.")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "티켓 목록으로 돌아가기" }));
    expect(screen.getByRole("heading", { name: "티켓 목록" })).toBeVisible();
  });

  it("has no detectable accessibility violations on the dashboard", async () => {
    const { container } = render(<App />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
