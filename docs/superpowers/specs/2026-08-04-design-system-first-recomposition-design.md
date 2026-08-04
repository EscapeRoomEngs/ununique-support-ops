# 디자인 시스템 우선 재구성 설계

## 목적

운영 콘솔을 디자인 시스템 컴포넌트 조합으로 다시 구성한다. 현재의 화면 전용
카드·패널 외형 CSS를 제거하고, 패키지가 제공하는 `Container`, Typography,
입력, 행동 컴포넌트가 화면의 시각 규칙을 직접 결정하게 한다.

## 제공 API와 경계

v1.1.0 공개 API는 `Container`, `Heading`, `Title`, `Body`, `Label`,
`Button`, `TextField`, `Dropdown`, `Checkbox`, `TabBar`, `Pagination`,
`Dialog`, `ThemeProvider`다. `Card`, `Table`, `PageLayout`은 제공하지 않는다.

- 표는 접근 가능한 native `table`을 유지한다.
- 표의 가로 스크롤과 화면 폭 대응만 앱 전용 CSS로 처리한다.
- Card·Panel처럼 보이는 영역은 새 컴포넌트나 자체 외형 class가 아니라
  `Container`의 `bgColor`, `borderColor`, `radius`, `spacing` API로 구성한다.
- 앱 전용 CSS는 전체 폭, 반응형 column 전환, 표 overflow에 한정한다.

## 공통 규칙

- `ThemeProvider theme="red"`와 패키지 루트 import, `styles.css` import를 유지한다.
- 모든 페이지는 `Container direction="column"`과 명시적 `spacing`으로 수직 리듬을 만든다.
- 페이지 제목은 `Heading fontStyle="Large"`를 사용한다.
- 섹션 제목은 `Heading fontStyle="Medium"`을 사용해 native h1 → h2 구조를 유지한다.
- label은 `Label`을 사용하고 입력·선택 컨트롤과 연결한다.
- CSS custom property, 임의 hex, 인라인 스타일, 범용 UI 래퍼, 새 의존성은 추가하지 않는다.

## 화면 구성

### 앱 셸

- 제품명은 `Body`, 주요 이동은 `TabBar`로만 표현한다.
- 앱 셸은 전체 폭과 페이지 여백만 담당한다. 별도 헤더·메뉴 외형 CSS는 두지 않는다.

### 티켓 목록

- 검색·필터와 검색 결과는 각각 `Container bgColor="primary"`
  `borderColor="default"` `radius={8}`로 구분한다.
- 검색은 `TextField`, 상태·담당자는 `Dropdown`, 초기화·티켓 열기는 `Button`,
  선택은 `Checkbox`, 페이지 이동은 `Pagination`을 사용한다.
- 필터가 활성화된 경우에도 초기화 동작은 필터 `Container` 안에 둔다.
- 표는 native table로 유지하고, 전용 wrapper는 horizontal overflow만 담당한다.

### 대시보드

- 상태별 요약은 각 상태마다 `Container`를 사용해 표현한다.
- 대기 티켓은 `Container` 안의 native table로 표현한다.
- 상태 수치와 레이블은 `Title`·`Body` 조합으로 표현한다.

### 티켓 상세·처리

- 문의 내용, 고객 정보, 티켓 처리, 이력은 각각 `Container`를 사용한다.
- 상태·담당자는 `Dropdown`, 답변은 `TextField`, 저장은 `Button`, 확인은 `Dialog`를 유지한다.
- 고객 정보의 2열/1열 전환과 표가 아닌 정보 목록의 grid만 앱 CSS로 처리한다.

## 동작과 접근성

- 검색, 필터, 선택, 페이지네이션, 티켓 열기, 상태·담당자·답변 변경, 확인 다이얼로그의 기존 상태와 콜백을 변경하지 않는다.
- 로딩, 오류, 빈 목록, 저장 성공 메시지와 키보드 동작을 유지한다.
- `Label` 연결, icon/button 이름, native table semantics, h1 → h2 문서 구조를 테스트로 검증한다.

## 디자인 시스템 피드백

- 표와 Card는 현재 패키지에 없어 native semantic markup과 `Container` 조합으로 처리한다.
- package API로 해결할 수 없는 경우만 `docs/design-system-feedback.md`에 추가한다.

## 검증

- 재구성 후 디자인 시스템 내부 경로 import, JSX inline style, 임의 hex 색상이 없음을 확인한다.
- 기존 Testing Library `userEvent` 흐름과 axe 검사를 유지·보강한다.
- 완료 전 `npm run lint`, `npm run test`, `npm run build`를 실행한다.
