<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: newyear-screens
task-id: TASK-0d
input-docs:
  - .planning/epics/newyear-screens/brief.md
  - .planning/epics/newyear-screens/tasks/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 신년 화면 인수 시험

## 판정 요약

- 만드는 것: 자동 TC 25개의 인수 시험과 고정 표본, 시험 도우미. 시험 설정은 이미 두 폴더를 잡아 고치지 않았다.
- 지금 판정할 것: 로띠 재생기 용량 상한을 어느 파일로 잴지(아래 표 첫 줄).
- 남은 위험: 화면이 스텁뿐이라 올바른 구현 위에서 시험이 통과하는지는 확인하지 못했다.

테스트 계획을 읽고 정한 해석:

- 띠 쪽과 공유 쪽은 `renderNewyearDdiPageForTest`·`renderNewyearSharedPageForTest` 로 그린다(task 기본 갈래).
- TC-003 의 「나머지 none」 에서 2027년생 양띠는 뺀다. 손셈으로는 날삼재라 지지 규칙으로 견준다. `view.summary` 는 뜻이 분명하지 않아 단언하지 않는다.
- TC-004 의 그림 글은 정한 글 다섯 가지를 지우고 남는 글자가 없어야 통과한다.
- TC-011 의 빈 토큰은 그림 404 와 요소 `null` 만 본다. 빈 토큰을 받을 쪽이 없다.
- TC-013 의 `tojeong_result_view.year` 는 글자 `"2027"` 로 견준다. 이벤트 타입이 글자다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `lottie_light.js` gzip 이 73,373바이트로 상한 61,440을 넘는다. 줄인 판은 46,831바이트다 | ADR-0077 2.14 | TC-026 은 문장대로 상한을 단언한다. 시험 진입점(`apps/web/test-support/newyear-screens.ts`)이 `lottie_light.js` 를 직접 재므로 화면 구현만으로는 통과하지 못한다. 진입점과 제품이 줄인 판을 쓰게 바꾸거나 ADR 의 상한을 고친다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 인수 시험 25개와 도우미 | V1~V6 | 시험 파일만 더해 기존 호출자가 없다 | 스텁 위에서 25개 모두 단언 실패다 | `test/acceptance/newyear-screens/core.test.ts`, `test/acceptance/newyear-screens/result.test.tsx`, `test/acceptance/newyear-screens/ddi.test.tsx`, `integration_test/acceptance/newyear-screens/share.test.ts`, `integration_test/acceptance/newyear-screens/public.test.ts` |

## N. Notes

- vitest JSON 리포트를 따로 받는 명령은 권한에서 거부됐다. 실패 분류는 `aic-tc-preview` 의 출력과 게이트 콘솔로 했다.
- jsdom 파일은 저장소 시험 픽스처를 불러오지 못한다. `sqliteD1.ts` 가 `import.meta.url` 을 `file:` 주소로 읽어서다. 그래서 빈 쿠키와 부르면 던지는 저장소 대역을 쓴다. node 파일은 기존 픽스처를 쓴다.
- `next/font/local` 대역의 모양은 추정이다. 글꼴을 넣는 구현이 다른 값을 읽으면 `support/modules.ts` 를 고친다.
