<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: newyear-tojeong-ddi
task-id: TASK-3
deps: [TASK-2]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-newyear-tojeong-ddi-002, REQ-newyear-tojeong-ddi-005]
tested-by: [TC-newyear-tojeong-ddi-004, TC-newyear-tojeong-ddi-008, TC-newyear-tojeong-ddi-013, TC-newyear-tojeong-ddi-014, TC-newyear-tojeong-ddi-015, TC-newyear-tojeong-ddi-016, TC-newyear-tojeong-ddi-017]
authors: []
decided-by: [ADR-0072]
input-docs:
  - .planning/epics/newyear-tojeong-ddi/brief.md
  - .planning/epics/newyear-tojeong-ddi/context/TASK-3.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 상괘 5~8 의 토정비결 글과 144괘 전역 확인

## 1. 목적

상괘 5~8 의 72괘 글(936 조각)을 짓는다. 그러면 144괘 1,872 조각이 다 모여 전역 TC(TC-004·008)가 green 이 된다. 이 에픽 글의 마지막 task 다(ADR-0072 2절 7).

- 연결되는 brief 능력: REQ-newyear-tojeong-ddi-002(상괘 5~8 몫과 144괘 전체), REQ-newyear-tojeong-ddi-005(모든 글의 금지 낱말·겹침 0건).
- 끝나면: 144괘 모두 총평과 열두 달 글이 있고 모든 신년 글이 금지 낱말과 올해 운세 글 겹침 없이 기준 설명과 참고용 문장을 함께 낸다.

## 2. 범위

- 영향 모듈·디렉토리 (추정)
  - `packages/narrate/src/newyear/tojeong-5.ts`~`tojeong-8.ts`: 상괘 5~8 의 18괘씩.
  - 글 조건은 TASK-2 와 같다(context 4절 원문). 짓는 틀은 TASK-2 `impl/TASK-2.md` 「판정 요약」 을 따른다.
  - TC-004·008 이 상괘 1~4 나 고정 글에서 걸리면(조각 겹침·금지 낱말·올해 운세 글 겹침) 그 글을 이 task 에서 고친다. 그 파일은 TASK-2 가 done 이라 이 task 가 고쳐도 겹치지 않는다.
  - 구현 문서 `.planning/epics/newyear-tojeong-ddi/impl/TASK-3.md`.
- 명시적 제외: 글 조회 함수의 꼴 바꾸기(ADR 6절 시그니처 그대로). `packages/engines`(TASK-1). 화면·이벤트 배선(PRD 6절, 취합 디자인 에픽).
- 건드리면 회귀 나는 것: TC-007·009~012(TASK-2 가 green 으로 만든 것), fortune-calendar 올해 운세 글.

## 3. 의존성

- 선행 task: TASK-2(TC-004·008 은 상괘 1~4 글과 `tojeongReading`·`listNewyearTexts` 가 있어야 green 이다. TC-013~016 도 `tojeongReading` 을 부른다).
- 외부 자원·결정: 없음.

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/newyear-tojeong-ddi/readings.test.ts test/acceptance/newyear-tojeong-ddi/readings-upper.test.ts` 가 모두 green 이다. TC-004·007·008·009~016 이 대상이다.
- [ ] V2: `~/.ai-config/rust-bin/aic-gate-verify run` 이 CIC-0001 다섯 명령 모두 green 이다.
- [ ] V3: 아래 명령이 0줄이다. `git grep -n -E "죽음|죽을|죽는|사망|횡사|객사|사고|질병|병에 걸|중병|불치|수술|입원|병원|투자|주식|코인|가상화폐|부동산|대출|매수|매도|로또|재앙|저주|파멸|파산|망한다|큰일 난다|피를 본|흉사|화를 당" -- packages/narrate/src/newyear`
- [ ] V4: `corepack pnpm --filter @crossfate/web cf:build` 뒤 `~/.ai-config/rust-bin/aic-seo-static apps/web/.open-next --base-url https://crossfate.app` 가 0건이다. `~/.ai-config/rust-bin/aic-ui-lint apps/web` 도 0건이다.
- [ ] V5: `impl/TASK-3.md` 에 V4 빌드의 Worker 묶음 크기를 적는다. 견줄 값은 에픽 루트(`epic/newyear-tojeong-ddi`)를 같은 명령으로 빌드한 크기다(ADR-0072 3절 Risks 넷째 줄).
- [ ] V6: `impl/TASK-3.md` 에 TC-newyear-tojeong-ddi-017 이 `phase: post_deploy` 라 이 증분에서 서명하지 않는다고 적는다. 서명은 취합 디자인 에픽이 이벤트를 운영에 낸 뒤 남긴다고 적는다(테스트 계획 TC-017 전제). 이 task 는 이벤트 코드를 더하지 않는다.

## N. Notes

stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/references/infra/cloudflare-workers.md

- 기본 갈래(빌드 명령): `release.json` 의 `build.command` 는 `release:build` 다. 측정 ID 가 없으면 멈추므로 V4 는 `cf:build` 로 본다(앞 에픽 epic-20261220 INDEX N절과 같은 처리).
- 기본 갈래(묶음 크기): Worker 묶음이 에픽 루트보다 크게 늘어도 이 증분은 화면에서 부르지 않는다. 크기만 적고 멈추지 않는다. 크기를 줄이는 일은 화면 에픽이 서버 쪽에서만 부르게 하는 것으로 맡는다(ADR-0072 3절 Negative).
- 기본 갈래(앞 task 글 고침): TC-008 이 상괘 1~4 나 고정 글에서 걸리면 고친 글의 괘 키와 자리를 「판정 요약」 에 적는다(테스트 계획 TC-008).
- 남은 위험: 72괘씩 두 task 가 따로 지어 상괘 1~4 와 5~8 의 말결이 다를 수 있다. TASK-2 의 짓는 틀을 따라 줄이고 질은 S5 사람 검토가 본다.
