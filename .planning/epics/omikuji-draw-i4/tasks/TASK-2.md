<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: todo
epic-key: omikuji-draw-i4
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-omikuji-draw-i4-004, UX-omikuji-draw-i4-03]
tested-by: [TC-omikuji-draw-i4-005, TC-omikuji-draw-i4-006, TC-omikuji-draw-i4-009]
decided-by: [ADR-0044, UXDR-0036]
input-docs:
  - .planning/epics/omikuji-draw-i4/brief.md
  - .planning/epics/omikuji-draw-i4/context/TASK-2.md
  - .planning/epics/omikuji-draw-i4/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-2: 흉 풀이(소흉·중흉·대흉)의 마지막 문장을 다시 써 끝맺음이 몰리지 않게 하고 그 기준을 필수 게이트 시험이 세게 하며, 바뀐 문구의 공유 미리보기 그림을 다시 만들고 공유 페이지 풀이 요약 Key 를 i4 로 옮긴다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-i4-004(흉 풀이 끝맺음 다양화와 공유 미리보기 그림이 바뀐 문구를 따름). 화면 UX-omikuji-draw-i4-03(공유 페이지 풀이 요약). ADR-0044 2.5·2.6. 원문 사본은 `context/TASK-2.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 흉 결과를 두 번 받은 사람이 같은 끝맺음을 읽지 않는다(마지막 어절 같은 풀이 3편 이하, 「걷혀요」 2편 이하). 흉 단계 결과별 공유 페이지의 미리보기 그림이 현재 문구와 같다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 문구 풀: `apps/web/content/omikuji/verses.ko.ts` 의 소흉·중흉·대흉 풀이의 마지막 문장만 다시 쓴다. 시조 세 줄·풀이의 앞 문장·「오늘 해 볼 일」 한 줄·문구 번호·`retired` 표시는 바꾸지 않는다. 새 글은 UXDR-0036 의 끝맺음 여섯 틀(허락·작은 행동·시간·나에게·날씨·인정, `context/TASK-2.md` 2절)을 돌려 쓰되 틀 안에서도 마지막 어절을 서로 다르게 쓴다. 해요체, 흉 문구 기준표(불안·결제 표현, 가격 패턴) 금지 표현 0개. 흉 풀이 합쳐 N 편이면 서로 다른 마지막 어절이 올림(N/3)개 이상이어야 한다. 편수를 줄이지 않는다(`HYUNG_POOL_FLOOR` 는 고치기 전 편수).
  - 끝맺음 판정: `apps/web/server/omikuji/verses.ts` 의 `lastWordOf`(마지막 문장의 마지막 어절, 끝 문장부호·따옴표 제거. 문장은 `.`·`!`·`?`·`…` 뒤 공백으로 나눈다)와 `hyungClosingViolations(pool?)` 를 채운다(소흉·중흉·대흉 풀이를 합쳐 마지막 어절별로 세고 `HYUNG_CLOSING_MAX_SAME`(3) 초과, `걷혀요` 가 `HYUNG_CLOSING_CLEAR_MAX`(2) 초과면 위반 글을 돌려준다). `validateOmikujiVerses` 가 `hyungClosingViolations` 를 포함하게 한다. `HYUNG_POOL_FLOOR` 상수를 더한다(고치기 전 소흉·중흉·대흉 단계별 `retired` 아닌 편수).
  - 미리보기 그림: 문구를 바꾼 같은 PR 에서 `corepack pnpm --filter @crossfate/web omikuji:previews` 로 `apps/web/public/omikuji/og/v1/` 의 그림과 `manifest.json` 을 다시 만든다(해시가 바뀐 번호만 바뀐다. 풀이 요약이 첫 문장이면 마지막 문장만 고친 번호는 그림이 안 바뀔 수 있다). 기존 시험 `omikuji preview assets match pool` 이 현재 풀과 어긋난 그림을 막는다. 새로 쓴 글이 `previewInputHash` 의 입력에 들면 그 번호 그림은 반드시 다시 그려야 한다. 스크립트가 무인 권한에서 막히면 `BLOCK_REASON=needs_human` 으로 멈추고 사람이 돌려 커밋한다.
  - 공유 페이지 Key: `apps/web/components/omikuji/OmikujiShared.tsx` 의 풀이 요약 Key 를 `uxKeyI4('03','reading_summary')` 로 바꾼다(앞 증분 `uxKeyI2('03','reading_summary')`). 이 Key 를 글자로 찾는 기존 비인수 시험(`components/omikuji/__tests__/shared-view.test.tsx`)도 맞춘다. 공유 페이지의 다른 Key·이벤트는 `uxKeyI2` 그대로다.
  - 비인수 필수 게이트 시험: 새 파일 `apps/web/server/omikuji/__tests__/omikuji-i4-verses.test.ts` 에 `omikuji hyung closings vary`(`hyungClosingViolations()` 가 실제 풀에서 빈 목록)·`omikuji hyung pool keeps size`(단계별 편수가 `HYUNG_POOL_FLOOR` 이상)·`omikuji preview paths have files`(모든 `(단계, 문구 번호)` 의 `previewPath` 파일이 `public/` 에 있다)를 둔다. `lastWordOf` 단위 시험(문장 나누기·끝 부호·따옴표)도 같은 파일에 둔다.
- 명시적 제외 (non-goals): 길·보통 단계 문구, 시조 세 줄·「오늘 해 볼 일」·문구 번호 변경(발급 기록이 번호를 가리킨다). 결과 화면 파일(`OmikujiResult.tsx`·`result-view.ts`·결과 라우트)·저장 이미지(TASK-1). 뽑기 화면·소리(TASK-3). 불태우기·영어판. 이벤트 변경(없다). 인수 시험 경로. `ultra.config.json`·CI workflow.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 증분 TC-omikuji-draw-i3-004(문구 풀 5편 이상·금지 표현 없음), 해요체·`omikujiCopyViolations` 시험, 공유 페이지 시험(TC-omikuji-draw-i2-007·013·020)과 이벤트 시험(TC-009), 미리보기 manifest 시험, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m.
- 외부 자원·결정: ADR-0044 2.5·2.6(사본 `context/TASK-2.md`), UXDR-0036 「흉 풀이 끝맺음 안내」, 화면 명세 UX-omikuji-draw-i4-03. 고치기 전 편수는 TASK-0d 의 `HYUNG_BEFORE`(테스트 안 숫자)와 같은 값이어야 한다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance/omikuji-draw-i4/task2-verses.test.ts` 에서 TC-omikuji-draw-i4-005·006 이 통과하고 건너뜀이 0 이다. 005 는 어느 마지막 어절이든 3편 이하, `걷혀요` 2편 이하, 서로 다른 마지막 어절이 올림(편수/3)개 이상, 기준표 금지 표현 0개, 단계별 편수가 변경 전 이상임을 본다. 006 은 모든 흉 번호의 그림 파일·manifest 해시가 현재 풀과 같고 공유 페이지 `03.reading_summary` 와 미리보기 주소가 그 문구를 따름을 본다.
- [ ] V2 [widget]: `corepack pnpm test test/acceptance/omikuji-draw-i4/task2-shared-events.test.tsx` 에서 TC-omikuji-draw-i4-009(baseline green)가 이 task 전후 모두 통과한다.
- [ ] V3 [unit]: `corepack pnpm test apps/web/server/omikuji/__tests__/omikuji-i4-verses.test.ts` 가 통과하고 건너뜀이 0 이다. `corepack pnpm test apps/web/server/omikuji apps/web/components/omikuji/__tests__/shared-view.test.tsx` 가 통과한다(기존 `omikuji preview assets match pool` 포함).
- [ ] V4 [static]: `git diff epic/omikuji-draw-i4 -- apps/web/content/omikuji/verses.ko.ts` 에서 바뀐 줄이 소흉·중흉·대흉의 `reading` 줄뿐이다(`chojang`·`jungjang`·`jongjang`·`todo`·`no`·`retired` 줄 변경 0). `git diff --stat epic/omikuji-draw-i4 -- apps/web/components/omikuji/OmikujiResult.tsx apps/web/server/omikuji/result-view.ts apps/web/components/omikuji/OmikujiDrawPanel.tsx apps/web/components/omikuji/sound.ts` 출력이 비어 있다. `rg -n "uxKeyI2\('03', 'reading_summary'\)|omikuji_draw_i2\.03\.reading_summary" apps/web/components/omikuji` 가 0줄이다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). PR 본문에 고친 풀이의 마지막 어절 분포(어절별 편수)와 다시 그린 미리보기 번호를 적는다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- 문구·공유 페이지 Key 를 한 task 로 묶은 까닭: TC-006 이 문구 변경과 `03.reading_summary` Key 를 함께 보므로 둘로 가르면 TC 하나가 뒤 task 에 걸린다(테스트 계획 N절).
- 남은 위험: (1) 마지막 어절 수 시험은 뜻이 같은 다른 어절의 끝맺음을 보지 못한다(UXDR-0036 Negative). (2) 흉 풀이 편수가 적으면(5편 안팎) 서로 다른 마지막 어절을 올림(N/3)개 이상 만들면서 해요체·기준표를 지켜야 한다. 마지막 문장은 자유 문장이라 어절을 바꿀 수 있다. 막히면 `BLOCK_REASON=spec_gap` 과 함께 편수·분포를 적는다. (3) `omikuji:previews` 가 글꼴 파일(`scripts/omikuji-preview/fonts/`)이 없어 그림을 못 그리면 `needs_human` 이다.
