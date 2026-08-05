import { Body, Container, TabBar, type TabItem } from "@escaperoomengs/ununique-design-system-web";
import type { ReactNode } from "react";

const navigationItems: TabItem[] = [
  { text: "대시보드", id: "dashboard" },
  { text: "티켓 목록", id: "tickets" },
];

type AppScreen = "dashboard" | "tickets";

interface AppShellProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  children: ReactNode;
}

export function AppShell({ activeScreen, onNavigate, children }: AppShellProps) {
  const selectedItem = navigationItems.find((item) => item.id === activeScreen);

  return (
    <Container
      direction="column"
      align="stretch"
      spacing={0}
      bgColor="secondary"
      className="uui-root app-shell"
    >
      <Container direction="column" align="stretch" spacing={24} className="app-shell__content">
        <header>
          <Body fontStyle="Small" fontColor="secondary">Ununique Support Ops</Body>
        </header>
        <nav aria-label="주요 메뉴">
          <TabBar
            tabList={navigationItems}
            selected={selectedItem}
            onSelect={(item) => onNavigate(String(item.id) as AppScreen)}
          />
        </nav>
        <main className="app-shell__main">{children}</main>
      </Container>
    </Container>
  );
}
