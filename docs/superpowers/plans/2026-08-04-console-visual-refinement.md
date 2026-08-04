# 운영 콘솔 시각 개선 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 디자인 시스템 v1.1.0을 유지한 채 티켓 목록, 대시보드, 티켓 상세를 일관된 B2B 운영 콘솔 화면으로 개선한다.

**Architecture:** 공통 앱 셸은 제품 맥락, 메뉴, 본문 폭을 제공한다. 각 도메인 화면은 디자인 시스템의 Typography와 입력·행동 컴포넌트를 사용하고, 앱 전용 CSS는 표면, 간격, 반응형 레이아웃 조합만 담당한다. 상태 관리와 티켓 처리 인터페이스는 변경하지 않는다.

**Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, `@escaperoomengs/ununique-design-system-web` 1.1.0, Vitest, Testing Library, jest-axe.

## Global Constraints

- 디자인 시스템은 `@escaperoomengs/ununique-design-system-web` 패키지 루트와 `styles.css` 경로로만 import한다.
- 새 의존성, 범용 UI 래퍼, 인라인 스타일, 임의 hex 색상, 임의 spacing 값은 추가하지 않는다.
- 앱 전용 CSS는 `--color-uui-*`, `--spacing`, `--uui-radius-*` 토큰으로 레이아웃과 반응형만 조합한다.
- 기존 검색, 필터, 선택, 페이지네이션, 티켓 처리, 확인 다이얼로그의 동작과 mock 데이터 모델을 유지한다.
- 모든 섹션 제목은 패키지 Typography를 사용하며, 접근 가능한 이름·label·키보드 동작·상태 메시지를 유지한다.
- 완료 전 `npm run lint`, `npm run test`, `npm run build`를 실행한다.

---

### Task 1: 공통 앱 셸과 표면 토대 정리

**Files:**
- Modify: `src/shared/layout/AppShell.tsx`
- Modify: `src/shared/layout/AppShell.test.tsx`
- Modify: `src/styles/app.css`

**Interfaces:**
- Consumes: `AppShellProps`의 `activeScreen`, `onNavigate`, `children`.
- Produces: 모든 화면에서 공유하는 `banner`, 주요 메뉴 `nav`, `.app-shell__main` 콘텐츠 경계.

- [ ] **Step 1: 앱 셸의 제품 맥락을 검증하는 실패 테스트를 작성한다.**

  `src/shared/layout/AppShell.test.tsx`에 다음 검증을 추가한다.

  ```tsx
  expect(screen.getByRole("banner")).toHaveTextContent("Ununique Support Ops");
  expect(screen.getByRole("navigation", { name: "주요 메뉴" })).toBeVisible();
  ```

- [ ] **Step 2: 테스트가 현재 실패하는지 확인한다.**

  Run: `npm test -- AppShell.test.tsx`

  Expected: `banner` 역할을 찾지 못해 FAIL.

- [ ] **Step 3: 최소 앱 셸 마크업과 토큰 기반 표면 CSS를 구현한다.**

  `AppShell.tsx`에서 `Container` 안에 아래 구조를 추가한다. `Body`는 패키지 루트에서 추가 import한다.

  ```tsx
  <header className="app-shell__header">
    <Body fontStyle="Small" fontColor="secondary">Ununique Support Ops</Body>
  </header>
  <nav className="app-shell__navigation" aria-label="주요 메뉴">…</nav>
  <main className="app-shell__main">{children}</main>
  ```

  `app.css`에는 `.app-shell`, `.app-shell__content`, `.app-shell__header`, `.app-shell__navigation`, `.app-shell__main`을 정의한다. 본문은 `max-width: 80rem`, `padding: calc(var(--spacing) * 8)`, `gap: calc(var(--spacing) * 6)`을 유지하고, 헤더·메뉴 경계에는 `var(--color-uui-border-default)`만 사용한다. 재사용하지 않는 범용 Card 클래스는 만들지 않는다.

- [ ] **Step 4: 앱 셸 테스트가 통과하는지 확인한다.**

  Run: `npm test -- AppShell.test.tsx`

  Expected: PASS.

- [ ] **Step 5: 공통 앱 셸 변경을 커밋한다.**

  ```bash
  git add src/shared/layout/AppShell.tsx src/shared/layout/AppShell.test.tsx src/styles/app.css
  git commit -m "feat: refine support console shell"
  ```

### Task 2: 티켓 목록의 위계·Typography·반응형 테이블 개선

**Files:**
- Modify: `src/features/tickets/TicketListPage.tsx`
- Modify: `src/features/tickets/TicketListPage.test.tsx`
- Modify: `src/styles/app.css`

**Interfaces:**
- Consumes: 기존 `TicketListPageProps`, `filterTickets`, `getPage`, `togglePageSelection`과 디자인 시스템 `Heading`, `Body`, 폼 컴포넌트.
- Produces: `ticket-list-page__filter-panel`, `ticket-list-page__table-surface`, `ticket-list-page__table-scroll` 화면 전용 영역과 기존 접근 가능한 필터·표 동작.

- [ ] **Step 1: 필터와 결과가 분리된 영역임을 검증하는 실패 테스트를 작성한다.**

  `TicketListPage.test.tsx`에 다음 테스트를 추가한다.

  ```tsx
  it("groups filters and ticket results into distinct named regions", () => {
    render(<TicketListPage />);

    expect(screen.getByRole("region", { name: "티켓 검색 및 필터" }))
      .toHaveClass("ticket-list-page__filter-panel");
    expect(screen.getByRole("region", { name: "검색 결과" }))
      .toHaveClass("ticket-list-page__table-surface");
  });
  ```

- [ ] **Step 2: 테스트가 현재 실패하는지 확인한다.**

  Run: `npm test -- TicketListPage.test.tsx`

  Expected: 기대한 표면 class가 없어 FAIL.

- [ ] **Step 3: 목록 구조와 디자인 시스템 Typography를 구현한다.**

  - 원시 `h2.ticket-list-page__section-title`를 모두 `<Heading fontStyle="Small">`로 교체한다.
  - 필터 `section`에 `ticket-list-page__filter-panel`을, 결과 `section`에 `ticket-list-page__table-surface`를 부여한다.
  - `<table>`을 `<div className="ticket-list-page__table-scroll">`로 감싸 모바일에서 표가 잘리지 않게 한다.
  - 결과 제목 옆에 `Body fontColor="secondary"`로 필터된 티켓 수와 선택 수를 표현하고, 기존 `aria-live="polite"`를 유지한다.
  - 기존 검색·필터·초기화·선택·페이지 이동·티켓 열기 콜백의 이름과 조건은 바꾸지 않는다.

  `app.css`에는 필터 패널과 테이블 표면에 `background: var(--color-uui-surface-primary)`, `border: 1px solid var(--color-uui-border-default)`, `border-radius: var(--uui-radius-lg)`, 토큰 기반 padding을 적용한다. 테이블 스크롤 영역에는 `overflow-x: auto`, 표에는 모바일 읽기용 `min-width`를 적용한다. 좁은 화면의 media query에서 필터를 1열로 전환하고 콘텐츠 패딩을 줄인다.

- [ ] **Step 4: 목록 상호작용·접근성 테스트가 통과하는지 확인한다.**

  Run: `npm test -- TicketListPage.test.tsx`

  Expected: 기존 `userEvent` 검색·필터·선택·페이지네이션 테스트와 axe 테스트를 포함해 PASS.

- [ ] **Step 5: 티켓 목록 시각 개선을 커밋한다.**

  ```bash
  git add src/features/tickets/TicketListPage.tsx src/features/tickets/TicketListPage.test.tsx src/styles/app.css
  git commit -m "feat: refine ticket list hierarchy"
  ```

### Task 3: 대시보드와 티켓 상세에 같은 화면 언어 적용

**Files:**
- Modify: `src/features/dashboard/DashboardPage.tsx`
- Modify: `src/features/dashboard/DashboardPage.test.tsx`
- Modify: `src/features/tickets/TicketDetailPage.tsx`
- Modify: `src/features/tickets/TicketDetailPage.test.tsx`
- Modify: `src/styles/app.css`

**Interfaces:**
- Consumes: 기존 `DashboardPageProps`, `TicketDetailPageProps`, `onTicketOpen`, `onTicketUpdate`, `onBackToList`.
- Produces: 동일한 표면·섹션·반응형 규칙을 쓰는 대시보드 요약, 상세 정보, 처리 폼. 모든 기존 콜백 계약을 유지한다.

- [ ] **Step 1: 대시보드 표면과 상세 섹션을 검증하는 실패 테스트를 작성한다.**

  `DashboardPage.test.tsx`에 `jest-axe` 확장을 추가하고 다음 검증을 작성한다.

  ```tsx
  expect(screen.getByRole("region", { name: "상태별 티켓" }))
    .toHaveClass("dashboard-page__summary-section");
  expect(await axe(container)).toHaveNoViolations();
  ```

  `TicketDetailPage.test.tsx`에는 다음 검증을 추가한다.

  ```tsx
  expect(screen.getByRole("region", { name: "티켓 처리" }))
    .toHaveClass("ticket-detail-page__section");
  ```

- [ ] **Step 2: 테스트가 현재 실패하는지 확인한다.**

  Run: `npm test -- DashboardPage.test.tsx TicketDetailPage.test.tsx`

  Expected: 새 class 검증이 FAIL.

- [ ] **Step 3: 대시보드와 상세의 섹션·Typography 조합을 구현한다.**

  - 두 화면의 원시 `h2.ticket-list-page__section-title`를 `Heading fontStyle="Small"`로 교체한다.
  - 대시보드의 상태 요약 section과 대기 티켓 section에 각각 `dashboard-page__summary-section`, `dashboard-page__pending-section`을 부여하고, 요약 카드는 같은 높이·표면 규칙으로 배치한다.
  - 상세의 문의 내용, 고객 정보, 티켓 처리, 처리 이력 section에 `ticket-detail-page__section`을 부여한다.
  - 상세 고객 정보는 기존 2열 grid를 유지하되 모바일 media query에서 1열로 전환한다.
  - 처리 폼은 `ticket-detail-page__processing`에서 입력 필드가 넓이를 사용하고 저장 버튼·성공 메시지가 한 작업 그룹에 남게 CSS로 정렬한다.
  - 상태·오류·빈 목록·확인 다이얼로그의 텍스트와 콜백은 변경하지 않는다.

  `app.css`에는 위 화면 전용 class의 토큰 기반 border, radius, padding, gap만 추가한다. 대시보드 4열 요약은 화면 폭이 좁아지면 2열, 더 좁아지면 1열로 전환한다.

- [ ] **Step 4: 대시보드·상세 테스트와 접근성 검사가 통과하는지 확인한다.**

  Run: `npm test -- DashboardPage.test.tsx TicketDetailPage.test.tsx`

  Expected: 기존 티켓 열기·저장 확인 `userEvent` 테스트와 세 axe 테스트를 포함해 PASS.

- [ ] **Step 5: 대시보드와 상세 시각 개선을 커밋한다.**

  ```bash
  git add src/features/dashboard/DashboardPage.tsx src/features/dashboard/DashboardPage.test.tsx src/features/tickets/TicketDetailPage.tsx src/features/tickets/TicketDetailPage.test.tsx src/styles/app.css
  git commit -m "feat: align dashboard and ticket detail layout"
  ```

### Task 4: 전체 회귀 검증과 디자인 시스템 사용 감사

**Files:**
- Modify: `docs/design-system-feedback.md` (디자인 시스템에서 충족되지 않는 요구가 확인될 때만)

**Interfaces:**
- Consumes: Tasks 1–3의 화면 마크업과 CSS.
- Produces: 확인된 검증 결과와, 있을 때만 디자인 시스템 피드백 항목.

- [ ] **Step 1: 패키지 내부 경로 import가 없는지 확인한다.**

  Run: `rg -n "from ['\"]@escaperoomengs/ununique-design-system-web/" src`

  Expected: 출력 없음, exit code 1.

- [ ] **Step 2: 임의 색상·인라인 스타일을 확인한다.**

  Run: `rg -n "#[0-9A-Fa-f]{3,8}|style=\\{" src`

  Expected: 출력 없음, exit code 1.

- [ ] **Step 3: 정적 검사와 전체 테스트를 실행한다.**

  Run: `npm run lint && npm run test`

  Expected: lint 오류 없음, 모든 Vitest 테스트 PASS.

- [ ] **Step 4: 프로덕션 빌드를 검증한다.**

  Run: `npm run build`

  Expected: TypeScript와 Vite 빌드 PASS.

- [ ] **Step 5: 검증 결과를 포함해 최종 변경을 커밋한다.**

  디자인 시스템에 없는 패턴이 새로 확인되었을 때만 `docs/design-system-feedback.md`에 항목을 추가하고 다음을 실행한다.

  ```bash
  git add docs/design-system-feedback.md
  git commit -m "docs: record design system feedback"
  ```
