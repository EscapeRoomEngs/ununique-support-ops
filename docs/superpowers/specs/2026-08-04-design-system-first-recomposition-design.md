# 디자인 시스템 우선 재구성 설계

## 목적

운영 콘솔을 실제 디자인 시스템 검증 화면으로 다시 구성한다. 제공되는
`Container`, Typography, 입력, 행동 컴포넌트는 우선 사용하고, 패키지에 없는
표·정보 블록·필터 배치는 feature 내부의 최소 화면 조합으로 구현한다.

## 제공 API와 경계

v1.1.0 공개 API는 `Container`, `Heading`, `Title`, `Body`, `Label`,
`Button`, `TextField`, `Dropdown`, `Checkbox`, `TabBar`, `Pagination`,
`Dialog`, `ThemeProvider`다. `Card`, `Table`, `PageLayout`은 제공하지 않는다.

- 표는 접근 가능한 native `table`을 유지한다. 행 밀도와 가로 스크롤은
  ticket feature의 화면 전용 CSS로 최소 조합한다.
- 정보 블록과 필터 영역은 `Container`의 `bgColor`, `borderColor`, `radius`,
  `spacing` API를 사용하고, grid·flex 배치만 화면 전용 CSS로 둔다.
- Card·Table·Panel을 shared UI 컴포넌트로 추출하거나 디자인 시스템처럼 다시
  구현하지 않는다.
- 앱 전용 CSS는 화면 내 배치, 표 밀도, 반응형 column 전환, overflow에 한정하고
  디자인 시스템 토큰만 사용한다.

## 공통 규칙

- `ThemeProvider theme="red"`와 패키지 루트 import, `styles.css` import를 유지한다.
- 모든 페이지는 `Container direction="column"`과 명시적 `spacing`으로 기본 수직 리듬을 만든다.
- 페이지 제목은 `Heading fontStyle="Large"`를 사용한다.
- 섹션 제목은 `Heading fontStyle="Medium"`을 사용해 native h1 → h2 구조를 유지한다.
- label은 `Label`을 사용하고 입력·선택 컨트롤과 연결한다.
- CSS custom property, 임의 hex, 인라인 스타일, 범용 UI 래퍼, 새 의존성은 추가하지 않는다.

## 화면 구성

### 앱 셸

- 제품명은 `Body`, 주요 이동은 `TabBar`로만 표현한다.
- 앱 셸은 전체 폭, 페이지 여백, 메뉴와 본문 사이의 화면 전용 배치를 담당한다.
  `TabBar`의 시각·상호작용 계약을 CSS로 다시 구현하지 않는다.

### 티켓 목록

- 검색·필터와 검색 결과는 각각 `Container bgColor="primary"`
  `borderColor="default"` `radius={8}`로 구분한다.
- 검색은 `TextField`, 상태·담당자는 `Dropdown`, 초기화·티켓 열기는 `Button`,
  선택은 `Checkbox`, 페이지 이동은 `Pagination`을 사용한다.
- 필터가 활성화된 경우에도 초기화 동작은 필터 `Container` 안에 둔다.
- 표는 native table로 유지하고, 전용 wrapper와 token 기반 행 간격은 목록 화면의
  정보 밀도를 위한 최소 조합으로만 담당한다.

### 대시보드

- 상태별 요약은 각 상태마다 `Container`를 사용해 표현하고, grid는 대시보드 화면의
  최소 조합으로 둔다.
- 대기 티켓은 `Container` 안의 native table로 표현한다.
- 상태 수치와 레이블은 `Title`·`Body` 조합으로 표현한다.

### 티켓 상세·처리

- 문의 내용, 고객 정보, 티켓 처리, 이력은 각각 `Container`를 사용한다. 고객 정보의
  읽기 순서와 2열 배치는 상세 화면 전용 grid로 구성한다.
- 상태·담당자는 `Dropdown`, 답변은 `TextField`, 저장은 `Button`, 확인은 `Dialog`를 유지한다.
- 고객 정보의 2열/1열 전환, 필터 작업 줄, 상태 요약 grid는 앱 CSS로 처리한다.

## 동작과 접근성

- 검색, 필터, 선택, 페이지네이션, 티켓 열기, 상태·담당자·답변 변경, 확인 다이얼로그의 기존 상태와 콜백을 변경하지 않는다.
- 로딩, 오류, 빈 목록, 저장 성공 메시지와 키보드 동작을 유지한다.
- `Label` 연결, icon/button 이름, native table semantics, h1 → h2 문서 구조를 테스트로 검증한다.

## 디자인 시스템 피드백

- 표와 Card는 현재 패키지에 없어 native semantic markup과 `Container` 기반 화면 전용
  조합으로 처리한다. 이 조합은 재사용 라이브러리로 추출하지 않는다.
- package API로 해결할 수 없는 경우만 `docs/design-system-feedback.md`에 추가한다.

## 검증

- 재구성 후 디자인 시스템 내부 경로 import, JSX inline style, 임의 hex 색상이 없음을 확인한다.
- 기존 Testing Library `userEvent` 흐름과 axe 검사를 유지·보강한다.
- 완료 전 `npm run lint`, `npm run test`, `npm run build`를 실행한다.
