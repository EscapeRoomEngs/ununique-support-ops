# TextField 포커스 외형 정리 설계

## 문제

티켓 목록의 검색 `TextField`가 포커스 상태에서 내부 입력 테두리와 컨테이너 외곽선이
겹쳐 보인다. 운영 화면에서는 포커스 위치가 명확해야 하지만, 두 겹의 outline은 시각적
밀도를 높이고 디자인 시스템 검증을 방해한다.

## 결정

- `TextField`는 계속 `@escaperoomengs/ununique-design-system-web`의 공개 API만 사용한다.
- 디자인 시스템 공개 스타일의 실제 로딩 여부와 포커스 상태 DOM/class를 먼저 검증한다.
- 포커스 표시는 컨테이너의 token 기반 focus border/outline 한 겹만 남긴다.
- 앱 CSS는 input 자체의 outline, border, color를 임의로 덮어쓰지 않는다. 단, 사용자 승인에
  따라 기존 티켓 목록 검색과 티켓 상세 답변 wrapper의 immediate-child input에만 `border: 0`을
  적용해 browser-native inset border를 제거한다. 디자인 시스템 wrapper의 focus-within 브랜드
  border는 그대로 유지한다.
- 패키지 구현 또는 API 결함이 원인이면 앱에서 숨기지 않고
  `docs/design-system-feedback.md`에 재현 조건과 필요한 API/수정을 기록한다.

## 범위

- 티켓 목록 검색 필드와 티켓 상세 답변 필드의 기본·키보드 포커스 외형
- 기존 label 연결과 키보드 입력 동작을 보호하는 테스트
- 필요한 최소 app entry style import 정리와 디자인 시스템 피드백

## 비범위

- 전체 콘솔의 시각 재설계
- 디자인 시스템 패키지 수정
- 임의 색상, 인라인 스타일, 새 UI wrapper 추가

## 검증

- 포커스 전·후 TextField의 접근 가능한 이름과 입력 동작을 Testing Library로 확인한다.
- 주요 화면 axe 검사를 유지한다.
- `npm run lint`, `npm run test`, `npm run build`를 실행한다.
