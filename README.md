# Ununique Support Ops

B2B 서비스 운영자를 위한 고객 문의 티켓 운영 콘솔 파일럿입니다. 제품 완성도보다 `@escaperoomengs/ununique-design-system-web`을 실제 운영 화면에 적용하면서 컴포넌트 API와 디자인 토큰의 적합성을 검증하는 데 초점을 둡니다.

대시보드, 티켓 목록·상세, 티켓 처리 흐름을 로컬 mock 데이터로 구현해 디자인 시스템을 검증합니다.

## 주요 기능

- 대시보드: 상태별 티켓 수와 처리 대기 항목
- 티켓 목록: 검색, 상태/담당자 필터, 선택, 페이지네이션
- 티켓 상세: 문의 내용, 고객 정보, 처리 이력
- 티켓 처리: 상태 변경, 담당자 배정, 답변 등록, 확인 다이얼로그

## 화면 예시

티켓 상세 화면은 디자인 시스템의 `Container`, `Dropdown`, `TextField`, `Dialog`를 사용해 데스크톱과 모바일에서 같은 처리 흐름을 제공합니다.

| 데스크톱 | 모바일 |
| --- | --- |
| ![티켓 상세 데스크톱 화면](docs/screenshots/ticket-detail-desktop.png) | ![티켓 상세 모바일 화면](docs/screenshots/ticket-detail-mobile.png) |

이번 파일럿은 로컬 mock 데이터만 사용합니다. 실제 인증, 서버·DB 연동, 파일 첨부, 실시간 알림, 복잡한 SLA·자동 배정은 범위에 포함하지 않습니다.

## 기술 스택

- React + TypeScript + Vite
- Tailwind CSS v4
- `@escaperoomengs/ununique-design-system-web`
- Vitest + Testing Library + jest-axe

디자인 시스템은 패키지 루트에서만 import합니다. 패키지 내부 경로를 직접 import하지 않습니다.

```tsx
import {
  Button,
  Checkbox,
  Container,
  Dialog,
  Dropdown,
  Pagination,
  TabBar,
  TextField,
  Title,
} from "@escaperoomengs/ununique-design-system-web";
import "@escaperoomengs/ununique-design-system-web/styles.css";
```

## 프로젝트 구조

```text
src/
  app/                 # 앱 조립, 라우팅, 전역 설정
  features/
    dashboard/         # 대시보드 도메인
    tickets/           # 티켓 타입, mock 데이터, 목록·상세·처리 UI
  shared/
    layout/            # 앱 전용 레이아웃 조합
    utils/             # 범용 유틸리티
  styles/              # 앱 전용 최소 스타일
  test/                # 공통 테스트 설정
```

기능별 컴포넌트와 상태 로직은 해당 `features` 폴더에 둡니다. 디자인 시스템 컴포넌트를 감싼 범용 UI 라이브러리는 만들지 않습니다.

## 네이밍 컨벤션

| 대상 | 규칙 | 예시 |
| --- | --- | --- |
| React 컴포넌트 | PascalCase | `TicketListPage.tsx`, `TicketDetailPanel.tsx` |
| 훅 | `use` 접두사 + camelCase | `useTicketFilters.ts` |
| 도메인·상태 로직 | camelCase 파일명 | `ticketListState.ts` |
| 타입 | PascalCase | `Ticket`, `TicketFilters` |
| 상수·mock 데이터 | camelCase | `tickets`, `assignees` |
| 테스트 | 대상 파일명 + `.test.ts(x)` | `ticketListState.test.ts` |
| 접근성 이름 | 사용자가 이해할 수 있는 한국어 | `aria-label="현재 페이지 티켓 전체 선택"` |

## 구현 원칙

- 디자인 시스템 컴포넌트와 토큰을 먼저 사용합니다.
- 임의의 hex 색상, 임의 spacing 값, 인라인 스타일은 피합니다.
- 패키지에 없는 UI는 범용 컴포넌트를 추가하기보다 화면 전용 조합으로 최소 구현합니다.
- 디자인 시스템의 API 부족은 코드 주석 또는 `docs/design-system-feedback.md`에 기록하고, 이 프로젝트에서 패키지를 수정하지 않습니다.
- 아이콘 버튼에는 접근 가능한 이름을 제공하고, 입력 필드에는 연결된 label 또는 명확한 `aria-label`을 제공합니다.
- 상태 변경·삭제 성격의 동작은 확인 다이얼로그를 사용합니다.
- 빈 목록, 로딩, 오류, 비활성 상태를 명시적으로 다룹니다.

## 커밋 컨벤션

Conventional Commits 형식을 사용합니다.

```text
<type>: <summary>
```

허용하는 주요 type은 다음과 같습니다.

- `feat`: 사용자 기능 추가
- `fix`: 버그 수정
- `test`: 테스트 추가·수정
- `docs`: 문서 변경
- `style`: 동작에 영향 없는 스타일·포맷 변경
- `refactor`: 기능 변경 없는 구조 개선
- `chore`: 설정, 도구, 의존성 등 유지보수 작업

예시:

```text
feat: add ticket list screen
test: verify ticket list accessibility
docs: add local setup guide
chore: set up ticket list foundation
```

한 커밋에는 하나의 의도가 분명한 변경만 포함합니다. 사용자 요청에 없는 의존성 추가나 범위 확장은 하지 않습니다.

## 설치 및 실행

### 사전 요구 사항

- Node.js 22.22.2 이상
- npm 10 이상
- GitHub Packages에 접근할 수 있는 GitHub 계정과 `read:packages` 권한이 있는 Personal Access Token

### 1. 저장소 복제

```bash
git clone https://github.com/EscapeRoomEngs/ununique-support-ops.git
cd ununique-support-ops
```

### 2. GitHub Packages 로그인

디자인 시스템 패키지는 GitHub Packages에서 제공됩니다. 브라우저 GitHub 로그인과 npm 인증은 별개이므로, 한 번 로그인해야 합니다.

```bash
npm login --scope=@escaperoomengs --registry=https://npm.pkg.github.com
```

GitHub 사용자명과 `read:packages` 권한의 Personal Access Token을 입력합니다. 토큰은 채팅이나 저장소에 기록하지 않습니다.

필요하면 사용자 전역 npm 설정에 아래 범위 레지스트리를 추가합니다.

```ini
@escaperoomengs:registry=https://npm.pkg.github.com
```

### 3. 의존성 설치

```bash
npm install
```

### 4. 개발 서버 실행

```bash
npm run dev
```

Vite가 출력하는 로컬 주소를 브라우저에서 엽니다.

## 검증 명령

변경 후에는 아래 명령을 모두 실행합니다.

```bash
npm run lint
npm run test
npm run build
```

사용자 상호작용은 Testing Library의 `userEvent`로 검증합니다. 중요한 화면과 새로운 상호작용에는 jest-axe 접근성 검사를 추가합니다.

## 작업 흐름

1. 구현할 화면, 상태, 사용할 디자인 시스템 컴포넌트를 짧게 설명합니다.
2. 기존 패턴과 디자인 시스템 API를 확인합니다.
3. 테스트를 먼저 작성하고 실패를 확인합니다.
4. 최소 구현으로 테스트를 통과시킵니다.
5. lint, test, build를 실행해 검증합니다.
6. 디자인 시스템 피드백과 남은 범위를 완료 보고에 기록합니다.
