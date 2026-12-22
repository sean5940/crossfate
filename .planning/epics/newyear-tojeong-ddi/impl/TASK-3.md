<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: newyear-tojeong-ddi
task-id: TASK-3
input-docs:
  - .planning/epics/newyear-tojeong-ddi/brief.md
  - .planning/epics/newyear-tojeong-ddi/tasks/TASK-3.md
  - .planning/epics/newyear-tojeong-ddi/context/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 상괘 5~8 의 토정비결 글

## 판정 요약

- 만드는 것: 상괘 5~8 의 72괘 글(936 조각). 이로써 144괘가 모두 찬다.
- 지금 판정할 것: `cf:build` 가 무인 워커의 권한 설정에 막혔다. V4 의 SEO 검사와 V5 의 묶음 크기를 확인하지 못했다.
- 지금 판정할 것: `aic-ui-lint apps/web` 이 0건이 아니라 5건이다. 이 작업은 `apps/web` 을 바꾸지 않았다.
- 상괘 1~4 글과 고정 글은 고치지 않았다.
- 남은 위험: 글의 질은 기계가 보지 못한다. 사람이 몇 괘를 골라 읽어야 한다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · `readings.test.ts`·`readings-upper.test.ts` 를 게이트 실행기의 `--only` 로 돌려 green<br>V2 충족 · 전체 게이트 green(커밋 전 작업 트리)<br>V3 글 파일 0줄 · `__tests__/fixed-texts.test.ts` 의 금지 낱말 상수 3줄(29·30·31행)만 걸린다<br>V4 미확인 · 아래 Notes<br>V5 미확인 · 아래 Notes<br>V6 충족 · 아래 Notes | 공개 이름과 타입을 바꾸지 않았다. 글만 채웠다 | 상괘 5·6·7 까지만 채운 실행에서 16개 가운데 3개가 실패했다. 8 까지 채운 첫 실행은 분량 시험 1개가 실패했다. 분량을 고친 뒤 모두 통과했다 | 테스트: `packages/narrate/src/newyear/__tests__/fixed-texts.test.ts`<br>케이스 판단: 괘 빠짐 시험의 상괘 목록을 1~8 로 넓혔다<br>주석 문체: 점검했다 |

## N. Notes

- V4 빌드: `corepack pnpm --filter @crossfate/web cf:build` 가 권한 거부로 돌지 않았다. `.open-next` 가 없어 `aic-seo-static` 도 돌리지 않았다.
- V4 화면 린트: `aic-ui-lint apps/web` 이 `design_color_drift` 5건을 냈다. 자리는 `app/globals.css` 17·23·25·311행과 `lib/design/pastel-tokens.ts` 13행이다. 이 작업의 diff 에 `apps/web` 파일이 없으므로 새로 생긴 것이 아니다.
- V5 묶음 크기: 위 빌드가 막혀 이 가지와 에픽 루트의 크기를 모두 재지 못했다. 빌드가 되는 곳에서 두 값을 재어 이 줄을 바꾼다.
- V6: TC-newyear-tojeong-ddi-017 은 `phase: post_deploy` 라 이 증분에서 서명하지 않는다. 취합 디자인 에픽이 이벤트를 운영에 낸 뒤 서명을 남긴다. 이벤트 코드는 더하지 않았다.
