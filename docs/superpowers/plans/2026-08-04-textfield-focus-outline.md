# TextField 포커스 외형 정리 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 티켓 목록 검색과 티켓 상세 답변 `TextField`에서 포커스 표시를 한 겹의 브랜드 border로 정리한다.

**Architecture:** `TextField`는 디자인 시스템 공개 API로 그대로 렌더링한다. 패키지가 wrapper class 또는 focus appearance prop을 제공하지 않으므로, 앱의 기존 feature wrapper 아래에만 focus-visible outline 제거 규칙을 둔다. DS가 제공하는 `focus-within` 브랜드 border는 유지한다. 이 제한된 DOM 의존은 피드백 문서에 기록한다.

**Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, `@escaperoomengs/ununique-design-system-web` 1.1.0, Vitest, Testing Library, jest-axe.

## Global Constraints

- `TextField`와 공개 `styles.css` import는 유지하고 package 내부 경로를 import하지 않는다.
- 새 의존성·hex 색상·인라인 스타일·범용 input wrapper를 추가하지 않는다.
- 포커스 위치는 키보드 사용자에게 유지되어야 하며, 브랜드 border는 DS `focus-within` 스타일이 담당한다.
- 화면 전용 selector는 검색과 답변 `TextField`의 기존 feature wrapper로 제한한다.
- 사용자 승인 예외로 기존 feature wrapper의 immediate-child input에만 `border: 0`을 적용해
  browser-native inset border를 제거한다. wrapper의 DS focus-within 브랜드 border는 유지하며,
  다른 input·색상·shadow·inline style은 변경하지 않는다.
- 패키지의 `TextField`에 wrapper `className`/focus appearance API가 없다는 점을 `docs/design-system-feedback.md`에 기록한다.
- 완료 전 `npm run lint`, `npm run test`, `npm run build`를 실행한다.

---

### Task 1: 포커스 외형을 한 겹으로 제한하고 회귀를 검증한다

**Files:**
- Modify: `src/styles/app.css`
- Modify: `src/features/tickets/TicketListPage.test.tsx`
- Modify: `src/features/tickets/TicketDetailPage.test.tsx`
- Modify: `docs/design-system-feedback.md`

**Interfaces:**
- Consumes: `TextField`의 공개 input props와 현재 feature wrapper class
  (`ticket-list-page__filter-search`, `ticket-detail-page__processing-field`).
- Produces: 검색·답변 필드가 keyboard focus를 받고, 외곽 focus outline은 제거되며,
  DS focus-within border가 유일한 포커스 표시가 되는 화면 전용 CSS 규칙.

- [x] **Step 1: 포커스 동작을 보호하는 실패 테스트를 작성한다.**

  두 테스트 파일에 keyboard focus를 확인하는 테스트를 추가한다.

  ```tsx
  it("keeps keyboard focus on the search field", async () => {
    const user = userEvent.setup();
    render(<TicketListPage />);

    await user.tab();
    expect(screen.getByRole("textbox", { name: "검색어" })).toHaveFocus();
  });
  ```

  ```tsx
  it("keeps keyboard focus on the reply field", async () => {
    const user = userEvent.setup();
    render(<TicketDetailPage ticketId="TKT-1001" onBackToList={() => undefined} />);

    const reply = screen.getByRole("textbox", { name: "답변" });
    reply.focus();
    expect(reply).toHaveFocus();
  });
  ```

- [x] **Step 2: 기존 포커스 흐름을 확인한다.**

  Run: `npm test -- TicketListPage.test.tsx TicketDetailPage.test.tsx`

  Expected: keyboard focus와 기존 상호작용·axe 테스트가 PASS. visual pseudo-class는
  JSDOM이 계산하지 못하므로, 수정 전·후 실제 browser screenshot을 별도 확인한다.

- [x] **Step 3: feature-local focus outline 규칙을 추가한다.**

  `src/styles/app.css`의 기존 wrapper width 규칙 근처에 다음 범위만 추가한다.

  ```css
  .ticket-list-page__filter-search > div:has(input:focus-visible),
  .ticket-detail-page__processing-field > div:has(input:focus-visible) {
    outline: none;
    outline-offset: 0;
  }
  ```

  이 규칙은 DS wrapper의 이중 outer outline만 제거한다. 사용자 승인 예외로, 동일한 두
  feature wrapper의 immediate-child input에는 browser-native inset border를 제거하는
  `border: 0`을 추가한다. `border-color`, `background`, `box-shadow`, 임의 색상은
  추가하지 않는다. DS의 `focus-within:border-uui-focus-brand`가 기존대로 브랜드 focus
  border를 표시한다.

- [x] **Step 4: 피드백을 기록한다.**

  `docs/design-system-feedback.md`에 다음을 추가한다.

  ```md
  - TextField는 wrapper className 또는 focus appearance prop을 노출하지 않는다.
    운영 화면에서 border-only focus가 필요해 기존 feature wrapper의 immediate child와
    `:has(input:focus-visible)`을 사용하는 임시 규칙이 필요했다. `focusStyle`
    (`border` | `outline`) 또는 wrapper `className` API가 필요하다.
  ```

- [x] **Step 5: 동작·접근성·시각 검증을 통과시킨다.**

  Run:

  ```bash
  npm test -- TicketListPage.test.tsx TicketDetailPage.test.tsx
  npm run lint
  npm run test
  npm run build
  ```

  Expected: focus assertions, 기존 검색·답변·axe 테스트, lint, 전체 테스트, build가 PASS.
  로컬 browser에서 Tab 키로 검색·답변을 포커스한 screenshot을 확인해 outline이 한 겹의
  DS 브랜드 border만 남는지 검증한다.

- [ ] **Step 6: 수정과 피드백을 커밋한다.**

  ```bash
  git add src/styles/app.css src/features/tickets/TicketListPage.test.tsx src/features/tickets/TicketDetailPage.test.tsx docs/design-system-feedback.md
  git commit -m "fix: simplify text field focus treatment"
  ```
