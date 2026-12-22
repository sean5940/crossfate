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
- 지금 판정할 것: V4 의 「0건」이 글자 그대로는 채워지지 않았다. `aic-seo-static` 이 10건, `aic-ui-lint apps/web` 이 5건이다. 에픽 루트에서도 같은 15건이 나오고 이 작업이 늘린 것은 없다.
- 묶음 크기는 에픽 루트와 거의 같다. 앱이 신년 글을 아직 쓰지 않는다.
- 상괘 1~4 글과 고정 글은 고치지 않았다.
- 남은 위험: 글의 질은 기계가 보지 못한다. 사람이 몇 괘를 골라 읽어야 한다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · `readings.test.ts`·`readings-upper.test.ts` 를 게이트 실행기의 `--only` 로 돌려 green<br>V2 충족 · 전체 게이트 green(커밋 전 작업 트리)<br>V3 글 파일 0줄 · `__tests__/fixed-texts.test.ts` 의 금지 낱말 상수 3줄(29·30·31행)만 걸린다<br>V4 일부 충족 · 빌드 성공, 두 검사는 0건이 아님 · 아래 Notes<br>V5 충족 · 아래 Notes<br>V6 충족 · 아래 Notes | 공개 이름과 타입을 바꾸지 않았다. 글만 채웠다 | 상괘 5·6·7 까지만 채운 실행에서 16개 가운데 3개가 실패했다. 8 까지 채운 첫 실행은 분량 시험 1개가 실패했다. 분량을 고친 뒤 모두 통과했다 | 테스트: `packages/narrate/src/newyear/__tests__/fixed-texts.test.ts`<br>케이스 판단: 괘 빠짐 시험의 상괘 목록을 1~8 로 넓혔다<br>주석 문체: 점검했다 |

## N. Notes

- V4 빌드: `corepack pnpm --filter @crossfate/web cf:build` 가 이 가지(`30702f33`)와 에픽 루트(`c97f63f2`)에서 모두 성공했다.
- V4 SEO 검사: `aic-seo-static` 이 두 곳에서 같은 10건을 냈다. `.open-next` 에 정적 `index.html` 이 없어 제목·설명·사이트맵 따위를 찾지 못한다. 페이지를 요청 때 그리는 구조에서 나는 결과다.
- V4 화면 린트: `aic-ui-lint apps/web` 이 두 곳에서 같은 `design_color_drift` 5건을 냈다. 자리는 `app/globals.css` 17·23·25·311행과 `lib/design/pastel-tokens.ts` 13행이다. 이 작업의 diff 에 `apps/web` 파일이 없다.
- V5 묶음 크기: `handler.mjs` 가 이 가지에서 23,189,627바이트, 에픽 루트에서 23,189,697바이트다. `worker.js` 는 둘 다 2,278바이트다. 압축한 크기는 재지 않았다.
- V5 해석: 새 글의 구절이 묶음에서 찾히지 않는다. 앱이 아직 이 글을 쓰지 않아서다. 글을 화면에 붙이는 에픽에서 크기를 다시 재야 한다.
- 리뷰 뒤 글 수정: 사전 리뷰에서 나온 어색한 문장과 겹치는 장면을 40줄 고쳤다. 2027년 11월의 월식 장면은 사실을 확인하지 못해 보름달 장면으로 바꿨다. 묶음 크기는 고치기 전 커밋 `30702f33` 에서 쟀다.
- V6: TC-newyear-tojeong-ddi-017 은 `phase: post_deploy` 라 이 증분에서 서명하지 않는다. 취합 디자인 에픽이 이벤트를 운영에 낸 뒤 서명을 남긴다. 이벤트 코드는 더하지 않았다.
