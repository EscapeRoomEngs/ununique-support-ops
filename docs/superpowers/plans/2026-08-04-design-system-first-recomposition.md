# 디자인 시스템 우선 재구성 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 제공되는 Ununique 디자인 시스템 컴포넌트로 운영 콘솔의 주요 화면을 재구성하고, 표·화면 배치처럼 패키지에 없는 패턴은 feature 내부의 최소 조합으로 검증한다.

**Architecture:** 모든 상호작용·Typography·표면은 패키지 root API의 `Container`, `Label`, Typography, 입력·행동 컴포넌트로 구성한다. `src/styles/app.css`는 화면별 grid/flex, native table 밀도, horizontal overflow, 반응형 column 전환만 남기고 범용 Card·Panel 외형을 제거한다. 티켓 상태와 콜백은 바꾸지 않는다.

**Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, `@escaperoomengs/ununique-design-system-web` 1.1.0, Vitest, Testing Library, jest-axe.

## Global Constraints

- `@escaperoomengs/ununique-design-system-web`은 package root와 공개 `styles.css` 경로로만 import한다.
- `ThemeProvider theme="red"`, 정확히 고정된 패키지 버전 `1.1.0`, 기존 mock 데이터와 상태 콜백을 유지한다.
- `Container`, `Label`, `Heading`, `Title`, `Body`, `Button`, `TextField`, `Dropdown`, `Checkbox`, `TabBar`, `Pagination`, `Dialog`를 자체 구현으로 대체하지 않는다.
- `Card`, `Table`, `PageLayout`은 패키지에 없으므로 generic 컴포넌트로 만들지 않는다. native table과 feature 전용 layout 조합만 사용한다.
- 새 의존성, 임의 hex 색상, JSX inline style, 자체 범용 UI 래퍼를 추가하지 않는다.
- 앱 CSS는 design-system token과 screen-local grid/flex, native table 밀도, overflow, responsive column 전환에만 사용한다.
- h1 페이지 제목과 h2 섹션 제목, label 연결, 키보드 동작, 로딩·오류·빈 상태·확인 다이얼로그를 유지한다.
- 완료 전 `npm run lint`, `npm run test`, `npm run build`를 실행한다.

---

### Task 1: 티켓 목록을 DS 조합 기준 화면으로 재구성

**Files:**
- Modify: `src/features/tickets/TicketListPage.tsx`
- Modify: `src/features/tickets/TicketListPage.test.tsx`
- Modify: `src/styles/app.css`

**Interfaces:**
- Consumes: `TicketListPageProps`, `filterTickets`, `getPage`, `togglePageSelection`, `TicketFilters`.
- Produces: `Container` 기반 필터·결과 영역, `Label` 연결, native table의 최소 scroll/density layout. 검색·선택·페이지네이션 콜백 시그니처는 변경하지 않는다.

- [ ] **Step 1: DS label·표면 조합을 보호하는 실패 테스트를 작성한다.**

  `TicketListPage.test.tsx`에 다음 검증을 추가한다. 이 검증은 기존 Small heading의
  native h3 태그를 잡아낸다.

  ```tsx
  expect(screen.getByRole("heading", { name: "티켓 검색 및 필터" }).tagName)
    .toBe("H2");
  expect(screen.getByRole("region", { name: "티켓 검색 및 필터" }))
    .toHaveClass("ticket-list-page__filter-panel");
  ```

- [ ] **Step 2: 테스트가 현재 실패하는지 확인한다.**

  Run: `npm test -- TicketListPage.test.tsx`

  Expected: section heading이 native `H3`라 `H2` 기대값에서 FAIL.

- [ ] **Step 3: DS 컴포넌트 중심 목록 마크업을 구현한다.**

  - `Label`을 package root에서 import하고 검색어 label을 `ticket-search`와 연결한다.
  - 필터와 결과 `section` 내부를 아래처럼 `Container`로 구성한다.

  ```tsx
  <Container
    direction="column"
    align="stretch"
    spacing={16}
    bgColor="primary"
    borderColor="default"
    radius={8}
    className="ticket-list-page__filter-panel"
  >
    <Heading fontStyle="Medium" id="ticket-filter-heading">티켓 검색 및 필터</Heading>
    <div className="ticket-list-page__filters">…</div>
  </Container>
  ```

  - 페이지 제목은 `Heading fontStyle="Large"`, 섹션 제목은 `Heading fontStyle="Medium"`으로 native h1 → h2를 유지한다.
  - 결과 표면도 같은 `Container` API를 사용한다. native table에는 `ticket-list-page__table-scroll`과 `ticket-list-page__table`만 남겨 semantics, token 기반 행 padding, overflow를 담당하게 한다.
  - 기존 `filterTickets`, `updateFilters`, `resetFilters`, 선택·페이지네이션·티켓 열기 로직은 수정하지 않는다.
  - `app.css`에서 filter/table surface의 background, border, radius, padding class 선언을 삭제한다. 남는 목록 CSS는 work-row flex, table scroll/row density, result metadata, compact stacking으로 제한한다.

- [ ] **Step 4: 목록 상호작용·axe 테스트를 통과시킨다.**

  Run: `npm test -- TicketListPage.test.tsx`

  Expected: keyboard Dropdown, 검색, 초기화, 전체 선택, 페이지 이동, 티켓 열기, axe, Label 연결 검증을 포함해 PASS.

- [ ] **Step 5: 기준 화면 재구성을 커밋한다.**

  ```bash
  git add src/features/tickets/TicketListPage.tsx src/features/tickets/TicketListPage.test.tsx src/styles/app.css
  git commit -m "refactor: compose ticket list with design system"
  ```

### Task 2: 대시보드와 티켓 상세를 같은 DS 조합으로 정렬

**Files:**
- Modify: `src/features/dashboard/DashboardPage.tsx`
- Modify: `src/features/dashboard/DashboardPage.test.tsx`
- Modify: `src/features/tickets/TicketDetailPage.tsx`
- Modify: `src/features/tickets/TicketDetailPage.test.tsx`
- Modify: `src/styles/app.css`

**Interfaces:**
- Consumes: `DashboardPageProps`, `TicketDetailPageProps`, `onTicketOpen`, `onTicketUpdate`, `onBackToList`.
- Produces: `Container` 기반 상태 요약·대기 목록·상세 섹션과 native table/customer grid의 화면 전용 최소 layout. 모든 props와 티켓 처리 callback 계약을 유지한다.

- [ ] **Step 1: 제공 컴포넌트 조합과 기존 행동을 보호하는 실패 테스트를 작성한다.**

  `DashboardPage.test.tsx`에 대기 티켓 표가 region 안에 유지되는 검증을,
  `TicketDetailPage.test.tsx`에 native section heading과 답변 label 연결을 추가한다.

  ```tsx
  expect(screen.getByRole("region", { name: "처리 대기 티켓" }))
    .toContainElement(screen.getByRole("table"));
  expect(screen.getByRole("heading", { name: "티켓 처리" }).tagName)
    .toBe("H2");
  expect(screen.getByLabelText("답변")).toHaveAttribute("id", "ticket-reply");
  ```

- [ ] **Step 2: 테스트가 현재 실패하는지 확인한다.**

  Run: `npm test -- DashboardPage.test.tsx TicketDetailPage.test.tsx`

  Expected: Small heading이 native `H3`라 `H2` 기대값에서 FAIL.

- [ ] **Step 3: 대시보드·상세의 표면과 Typography를 `Container` API로 바꾼다.**

  - 상태 요약, 대기 티켓, 문의 내용, 고객 정보, 티켓 처리, 처리 이력 각각에 `Container direction="column" align="stretch" spacing={16} bgColor="primary" borderColor="default" radius={8}`를 사용한다.
  - 상태 수치는 `Title`, 보조 레이블과 이력 메타데이터는 `Body`로 표현한다.
  - 모든 섹션 제목을 `Heading fontStyle="Medium"`으로 통일하고 raw h2/h3, role/aria-level workaround를 제거한다.
  - 상세 답변 label을 `Label htmlFor="ticket-reply"`로 교체한다.
  - 대기 티켓 table과 고객 정보 grid는 feature 화면 안에 남긴다. CSS에서는 grid column 전환, native table overflow/row density만 유지하고 panel/card 외형 선언을 제거한다.
  - 로딩·오류·빈 상태도 필요한 `Container`와 기존 `Body`·`Button` 조합으로 표현하며 문구와 재시도 callback은 유지한다.

- [ ] **Step 4: 대시보드·상세 상호작용과 접근성 검사를 통과시킨다.**

  Run: `npm test -- DashboardPage.test.tsx TicketDetailPage.test.tsx`

  Expected: 티켓 열기, 재시도, 처리 확인 다이얼로그, 저장 성공 상태, 기존 axe 검사와 새 label/table 검증을 포함해 PASS.

- [ ] **Step 5: 보조 화면 재구성을 커밋한다.**

  ```bash
  git add src/features/dashboard/DashboardPage.tsx src/features/dashboard/DashboardPage.test.tsx src/features/tickets/TicketDetailPage.tsx src/features/tickets/TicketDetailPage.test.tsx src/styles/app.css
  git commit -m "refactor: align support pages with design system"
  ```

### Task 3: CSS 최소화와 디자인 시스템 검증 감사

**Files:**
- Modify: `src/shared/layout/AppShell.tsx` (필요할 때만 `Container` API 명시를 위해)
- Modify: `src/shared/layout/AppShell.test.tsx` (AppShell을 바꿀 때만)
- Modify: `src/styles/app.css`
- Modify: `docs/design-system-feedback.md` (새로운 API 한계가 확인될 때만)

**Interfaces:**
- Consumes: Tasks 1–2의 `Container` 표면과 existing `AppShellProps`.
- Produces: app shell / feature CSS 경계와 디자인 시스템 부족 기능의 명확한 기록. 화면 기능 계약은 변경하지 않는다.

- [ ] **Step 1: 범용 표면 CSS가 남아 있는지 검증하는 실패 감사를 작성한다.**

  다음 명령의 출력 기준을 테스트 기록에 추가한다.

  ```bash
  rg -n "background: var\(--color-uui-surface-primary\)|border-radius: var\(--uui-radius-lg\)" src/styles/app.css
  ```

  Expected before cleanup: 기존 panel/card 외형 선언이 출력된다.

- [ ] **Step 2: 감사 결과를 확인한다.**

  Run: 위 `rg` 명령

  Expected: 앱 CSS에서 `Container`가 책임져야 할 background/border/radius surface 선언을 식별한다.

- [ ] **Step 3: CSS를 허용된 화면 배치 범위로 축소한다.**

  - `app.css`에서 background, border, border-radius, surface padding을 만드는 공통 panel/card selector를 삭제한다.
  - `AppShell`은 `Container`의 explicit `spacing`과 필요한 width/layout class만 유지한다.
  - 남는 selector는 페이지 폭, feature grid/flex, native table row density, horizontal overflow, compact column 전환뿐인지 확인한다.
  - `Container` API로 표현할 수 없는 새 제한을 발견한 경우에만 `docs/design-system-feedback.md`에 문제·현재 최소 우회·필요 API를 적는다.

- [ ] **Step 4: 전체 정적·동작·접근성 검증을 실행한다.**

  Run:

  ```bash
  rg -n "from ['\"]@escaperoomengs/ununique-design-system-web/" src
  rg -n "#[0-9A-Fa-f]{3,8}|style=\\{" src
  npm run lint
  npm run test
  npm run build
  ```

  Expected: 두 `rg` 명령은 출력 없이 exit code 1, lint 오류 없음, 모든 tests PASS, build PASS.

- [ ] **Step 5: 감사와 피드백 변경을 커밋한다.**

  ```bash
  git add src/shared/layout/AppShell.tsx src/shared/layout/AppShell.test.tsx src/styles/app.css docs/design-system-feedback.md
  git commit -m "refactor: minimize app-specific presentation styles"
  ```
