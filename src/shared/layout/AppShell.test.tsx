import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { AppShell } from "./AppShell";

function AppShellFixture() {
  const [screen, setScreen] = useState<"dashboard" | "tickets">("dashboard");

  return (
    <AppShell activeScreen={screen} onNavigate={setScreen}>
      <h1>{screen === "dashboard" ? "대시보드" : "티켓 목록"}</h1>
    </AppShell>
  );
}

describe("AppShell", () => {
  it("uses a full-width flex column for the application shell", () => {
    render(
      <AppShell activeScreen="dashboard" onNavigate={() => undefined}>
        <h1>대시보드</h1>
      </AppShell>,
    );

    expect(screen.getByRole("navigation", { name: "주요 메뉴" }).parentElement).toHaveClass("flex");
  });

  it("switches from the dashboard to the ticket list", async () => {
    const user = userEvent.setup();

    render(<AppShellFixture />);

    expect(screen.getByRole("heading", { name: "대시보드" })).toBeVisible();
    await user.click(screen.getByRole("tab", { name: "티켓 목록" }));
    expect(screen.getByRole("heading", { name: "티켓 목록" })).toBeVisible();
  });
});
