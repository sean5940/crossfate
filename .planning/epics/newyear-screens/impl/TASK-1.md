<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: newyear-screens
task-id: TASK-1
input-docs:
  - .planning/epics/newyear-screens/brief.md
  - .planning/epics/newyear-screens/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 신년 화면의 값·영어 글·그림·한국 판 바탕

## 판정 요약

- 만드는 것: 신년 입력 검사와 화면 값, 영어 글 묶음, 공유 토큰, 키트 그림과 로띠 반입, 한국 판 색·글꼴·그림 부품이다.
- 지금 판정할 것: 어두운 판 머리 그림 뒤 자개 조각의 줄 수(아래 둘째 항목).
- 남은 위험: 부품은 임시 쪽에 얹어 개발 서버에서만 봤다. 실제 화면 배치는 TASK-2·3 이 확인한다. 프로덕션 빌드는 로컬에서 돌리지 않았다.

ADR 과 다르거나 ADR 이 정하지 않아 고른 것:

- 그림 이름과 주소를 `kit-names.ts` 로 나눴다. `kit.ts` 는 공유 이미지 함수 때문에 `next/headers` 에 닿아 브라우저 번들에 넣을 수 없다. 화면 부품은 `kit-names.ts` 에서 가져온다.
- `JagaeHero` 는 폭 240 미만에서 귀갑을 가장자리마다 한 줄, 그 이상에서 두 줄 박는다. 폭 168 에 두 줄씩 넣으면 가운데 메달 자리가 없다. 메달은 시안보다 작다(폭 168 에서 약 105).
- `JogakHeroDay` 는 옆 조각에만 `aria-hidden` 을 단다. ADR 2.13 은 부품 전체라고 적었지만 제목이 `children` 에 들어가서 6절 시그니처를 따랐다.
- 글꼴은 미리 불러오지 않는다(`preload: false`). 네 파일이 약 1MB 다. 처음에 기기 글꼴이 보이다가 바뀔 수 있다.
- 영어 쥐 그림의 대체 글은 UX-02 의 「A clay rat on a round base」 로 썼다. UX-03 은 「Clay rat on a round stand」 라고 적었다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `lottie_light.js` 가 용량 상한을 넘는다 | TASK-2 | `impl/TASK-0a.md` 의 미결 사안을 그대로 잇는다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 그림·로띠 반입 | V3·V4 | 새 모듈이라 기존 호출자가 없다 | 스텁이 던지는 상태에서 시작했다 | `apps/web/server/newyear/__tests__/newyear-assets.test.ts` |
| 화면 값·영어 글 | V1·V3·V6 | 새 모듈이라 기존 호출자가 없다 | 영어 총평 첫 문장 60여 개가 60자 시험에 걸려 고쳤다 | `apps/web/server/newyear/__tests__/newyear-view.test.ts`, `apps/web/content/newyear/__tests__/readings-en.test.ts`, `apps/web/test-support/__tests__/adr-0077-exports.test.ts` |
| 한국 판 색·글꼴·부품 | V3·V5 | 신년 레이아웃만 부른다 | 네 곳을 옛 모양으로 바꿔 실패를 봤다(Notes) | `apps/web/lib/newyear/__tests__/kr-tokens.test.ts`, `apps/web/components/newyear/__tests__/fonts.test.ts`, `apps/web/components/newyear/__tests__/KitFigure.test.tsx`, `apps/web/components/newyear/__tests__/hero-pieces.test.tsx`, `apps/web/app/[locale]/newyear/__tests__/layout.test.tsx`, `apps/web/server/newyear/__tests__/newyear-source.test.ts` |

## N. Notes

- V4 의 두 `--check` 는 감시 세션이 돌려 종료 코드 0 을 받았다. 이 워커는 권한이 없어 직접 돌리지 못했다. 같은 함수를 부르는 단위 시험은 통과했다.
- 옛 모양으로 바꿔 본 네 곳은 낙관 움직임을 동작 줄이기 질의 밖으로 옮기기, `KitFigure` 가 `kit` 에서 가져오기, 자개 띠 무늬 id 고정, 상사 선을 조각과 겹치기다. 확인한 뒤 모두 되돌렸다.
- 화면 확인: 입력 쪽에 부품을 임시로 얹어 폭 375·1280 과 어두운 설정의 375 를 찍고 되돌렸다. 두 판이 바르게 갈리고 글꼴 셋과 띠 그림 열둘이 보였다. 옛 책은 160 사본이 없는데 임시 쪽이 그 크기를 불러 깨졌다. 책은 384 만 쓴다(ADR-0077 2.11).
- `adr-0077-exports.test.ts` 의 「스텁은 결과를 내지 않는다」 단언 가운데 이 task 가 채운 자리는 값을 내는 단언으로 바꿨다.
- 1940 입춘이 절기 표에 있어 아래 끝 1940 을 그대로 쓴다. 태어난 해만 넣으면 1940~2027 모두 결과가 나온다. 생년월일로 1940년 설 전 양력 날짜를 넣으면 음력 1939년이라 해 칸에 `year_out_of_range` 가 뜬다. TASK-2 가 이 오류 문구를 정할 때 1940 을 넣은 사람도 이유를 알게 쓴다.
- `JogakHeroDay` 는 어두운 판에서 `children` 까지 숨는다. TASK-2 는 어두운 판의 제목과 양 그림을 `JagaeHero` 쪽 구조에 따로 둬야 한다.
- `KitFigure` 는 `constants.ts` 를 거쳐 `@crossfate/engines` 에 닿는다. 브라우저 번들에 얼마나 실리는지 재지 않았다. TASK-2 가 클라이언트 부품에서 쓸 때 잰다.
- `packages/narrate` 의 `tojeong-4.ts` 188줄에 「윗옷를」 오타가 있다. 이 task 범위 밖이라 고치지 않았다.
- ui-lint 가 `JagaeHero.tsx` 두 줄을 대문자 라벨로 잡았다. SVG 경로 글자와 선 간격 상수라 오탐이다. 나머지 다섯 줄은 이 task 가 건드리지 않은 파일이다.
