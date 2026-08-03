# Ununique Support Ops — Codex Guide

## Product

이 프로젝트는 B2B 서비스 운영자를 위한 고객 문의 티켓 운영 콘솔 파일럿이다.

핵심 흐름은 다음과 같다.

1. 운영자가 문의 티켓을 검색·필터링한다.
2. 티켓 상세와 고객 정보를 확인한다.
3. 담당자·상태를 변경하고 답변을 등록한다.
4. 변경 전에는 확인 다이얼로그를 제공한다.

이 프로젝트의 첫 번째 목표는 서비스 완성도가 아니라
`@escaperoomengs/ununique-design-system-web` 디자인 시스템을
실제 운영 화면에서 검증하는 것이다.

## Tech Stack

- React + TypeScript + Vite
- Tailwind CSS v4
- `@escaperoomengs/ununique-design-system-web`
- Vitest + Testing Library + jest-axe

디자인 시스템은 다음처럼 사용한다.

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

패키지 내부 경로를 직접 import하지 않는다.

## Design-System Rules

- 기존 디자인 시스템 컴포넌트를 우선 사용한다.
- `Button`, `TextField`, `Dropdown`, `Checkbox`, `Radio`, `TabBar`,
  `Dialog`, `Pagination`, `Container`, Typography 컴포넌트를
  유사한 자체 구현으로 중복하지 않는다.
- 색상, 간격, 모서리, 타이포그래피는 제공된 토큰과 컴포넌트 API를 사용한다.
- 패키지에 없는 패턴이 필요하면 즉시 새 범용 컴포넌트를 만들지 말고,
  화면 전용 조합 컴포넌트로 최소 구현한다.
- 디자인 시스템의 부족한 기능은 코드 주석 또는
  `docs/design-system-feedback.md`에 기록한다. 파일럿에서 디자인 시스템
  패키지를 수정하지 않는다.
- 임의의 hex 색상, 임의 spacing 값, 인라인 스타일은 피한다.

## Pilot Scope

필수 화면:

- 대시보드: 상태별 티켓 수와 처리 대기 항목
- 티켓 목록: 검색, 상태/담당자 필터, 선택, 페이지네이션
- 티켓 상세: 문의 내용, 고객 정보, 처리 이력
- 티켓 처리: 상태 변경, 담당자 배정, 답변 등록, 확인 다이얼로그

이번 파일럿에서는 다음을 제외한다.

- 실제 인증 및 권한 관리
- 서버·DB 연동
- 파일 첨부
- 실시간 알림
- 복잡한 SLA 및 자동 배정 규칙

데이터는 타입이 명확한 로컬 mock 데이터로 관리한다.

## Project Structure

```text
src/
  app/                 # 앱 조립, 라우팅, 전역 설정
  features/
    tickets/           # 티켓 도메인: 목록, 상세, 처리 UI, mock 데이터
    dashboard/         # 대시보드 도메인
  shared/
    layout/            # 앱 전용 레이아웃 조합
    utils/             # 범용 유틸리티
  styles/              # 앱 전용 최소 스타일
```

기능별 컴포넌트는 해당 `features` 폴더에 둔다.
디자인 시스템 컴포넌트를 다시 감싼 범용 UI 라이브러리는 만들지 않는다.

## UX and Accessibility

- 모든 아이콘 버튼에 접근 가능한 이름을 제공한다.
- 입력 필드에는 연결된 label 또는 명확한 `aria-label`을 제공한다.
- 클릭으로 가능한 주요 동작은 키보드로도 가능해야 한다.
- 상태 변경·삭제 성격의 동작은 확인 다이얼로그를 사용한다.
- 빈 목록, 로딩, 오류, 비활성 상태를 각 화면에서 명시적으로 다룬다.
- 성공/실패 메시지는 사용자 행동과 다음 조치를 명확히 설명한다.

## Quality Bar

변경 후 다음을 실행한다.

```bash
npm run lint
npm run test
npm run build
```

사용자 상호작용이 있는 기능은 Testing Library의 `userEvent`로 테스트한다.
중요 화면과 새 상호작용에는 접근성 검사를 추가한다.

## Working Style

- 구현 전, 바꾸려는 화면·상태·사용할 디자인 시스템 컴포넌트를 짧게 설명한다.
- 기존 패턴과 컴포넌트 API를 먼저 확인한 뒤 사용한다.
- 요구 범위를 넓히지 않는다. 범위를 벗어난 개선은 제안으로 남긴다.
- 사용자 요청 없이 의존성을 추가하지 않는다.
- 완료 보고에는 변경 파일, 검증 명령 결과, 남은 디자인 시스템 피드백을 포함한다.

초기 기능은 **티켓 목록 화면**부터 만드는 것이 좋습니다. 가장 많은 컴포넌트를 한 화면에서 검증할 수 있습니다.
