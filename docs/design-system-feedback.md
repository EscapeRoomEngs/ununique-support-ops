# 디자인 시스템 피드백

## Dialog 모바일 크기

- 부족한 API: `DialogProps`에 `className`, `size`, `fullWidth` 또는 반응형 너비를 지정할 수 있는 공개 API가 없습니다. v1.2.0의 Dialog 본문은 `w-[400px]`로 고정됩니다.
- 현재 워크어라운드: 앱 CSS에서 `@media (max-width: 48rem)`일 때 `[role="dialog"] > section`에 `box-sizing: border-box; width: 100%;`를 적용해 오버레이의 패딩 안에 맞춥니다.
- 원하는 기능: 소비자가 모바일에서 Dialog 폭을 안전하게 제한할 수 있도록 `fullWidth`와 `maxWidth` 또는 `className` 기반의 공개 크기 API를 제공합니다.
