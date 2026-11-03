<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-01
status: done
epic-key: result-expectation-gap
task-id: TASK-4
deps: [TASK-0m, TASK-1, TASK-2]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-result-expectation-gap-008, REQ-result-expectation-gap-010, REQ-result-expectation-gap-011, REQ-result-expectation-gap-022, REQ-result-expectation-gap-023, UX-result-expectation-gap-03]
tested-by: [TC-result-expectation-gap-010, TC-result-expectation-gap-011, TC-result-expectation-gap-014, TC-result-expectation-gap-015, TC-result-expectation-gap-016, TC-result-expectation-gap-017]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-4-6d1b7a917c23
---

# TASK-4: 반응 항목 묶음을 응답 뒤에만 바뀌는 눌림 버튼 두 개로 짓고 진행 중·오류·오프라인 상태와 문구를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0017 2절 클라이언트 `ReactionList`·버튼 상태 표시·문구, UXDR-0016, brief.md 5.3(UX-result-expectation-gap-03). REQ-result-expectation-gap-008·023 의 화면 쪽(저장·지우기가 끝난 뒤에만 표시), 010(기다리는 동안 요청 하나), 011(실패하면 누르기 전 상태와 오류 문구), 022(저장된 값을 고른 상태로 보임).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과를 만든 브라우저에서 특징 문장마다 맞다·아니다를 고르고, 같은 답을 다시 눌러 지우며, 실패·오프라인이면 무엇이 안 됐는지 보고 다시 누를 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/reactions/reaction-state.ts`: `reactionItemReducer`·`requestFor`(6절 주석대로, 자동 재전송 없음).
  - `ReactionList.tsx`('use client'): 항목마다 `role="group"`(이름은 특징 문장에 `aria-labelledby`), 맞다·아니다 `button[aria-pressed]`(높이 44px, 최소 너비 88px), 저장된 버튼의 채운 바탕·체크 표시·`저장됨`·숨김 안내 `aria-describedby`, loading 이면 두 버튼 `disabled`·`aria-busy="true"`·`role="status"` 진행 표시, error·offline 이면 버튼 줄 아래 `role="alert"` 문구. 처리 뒤 초점은 누른 버튼. 요청은 `fetch(endpoint, POST, JSON)`, reject 는 `network_failed`, 2xx 밖은 `server_failed`. Key 는 6절 주석의 `03.*` 열 가지.
  - `messages.ts` 의 `REACTION_MESSAGES_KO`·`_EN` 값과 `getReactionMessages`. 문구는 기존 문구 파일에 `resultReaction.*` 키로 둔다. ko 값은 `context/TASK-0a.md` 2.2 끝 줄, en yes·no 는 `That's me`·`Not me` 다. en 의 나머지 여섯 값은 UX-result-expectation-gap-03 3절 표가 정본이고 S4b 사본에 없다(INDEX N절 상류 확인 요청 3). 사람이 그 값을 PR 에 주기 전에는 이 task 를 blocked 로 둔다.
  - 디자인 값은 UXDR-0016 과 `~/.ai-config/references/ui-quality.md` 1절(색만으로 가르지 않기, 포커스, 대상 크기)을 따른다.
- 명시적 제외 (non-goals): 결과 페이지에 끼우기와 창작자 문맥 판정(TASK-5), 서버 저장(TASK-2). 낙관적 표시(UXDR-0016 4절 B).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-2 의 route 계약(요청 본문·응답 꼴)을 바꾸지 않는다.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(widget TC 의 `R_MAIN`·`k1` 이 실제 결과 읽기에서 나온다), TASK-2(`ReactionValue`·`RESULT_REACTIONS_ENDPOINT`·`handleReactionRequest` 를 반응 다리가 부른다)
- 외부 자원·결정: UX-result-expectation-gap-03 3절 표의 en 문구(INDEX N절 상류 확인 요청 3).

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-010·011·014·015·016·017 이 통과한다.
- [ ] V2 [widget]: `reactionItemReducer` 비인수 단위 시험이 6절 주석의 전이 다섯(loading 중 press 무변화, press → loading 이고 saved 그대로, saved·cleared → idle, 실패 둘 → saved 그대로 error·offline)과 `requestFor` 의 save·clear 를 확인하고 통과한다.
- [ ] V3 [static]: `REACTION_MESSAGES_KO` 값이 UXDR-0016 2절 문장과 글자 그대로 같고 `REACTION_MESSAGES_EN` 여덟 값이 UX-result-expectation-gap-03 3절 표와 같다는 대조표(출처 줄 포함)가 PR 본문에 있다.
- [ ] V4 [static]: `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 이 task 가 더하거나 고친 파일의 위반이 0이다. 375px·1280px, 키보드만, 다크 모드에서 반응 항목의 고르지 않음·저장됨·진행 중·오류 모양을 띄워 본 결과(대비 미달 쌍 없음, 포커스 늘 보임)를 PR 본문에 적는다.
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 응답을 잃은 지우기를 다시 누르면 서버가 `cleared` 로 답해 화면이 고르지 않은 모양이 된다(ADR-0017 2절).

### 반응 문구 en 값 (2026-11-01 대화 세션이 승인본에서 옮김)

INDEX N절 상류 확인 요청 3 의 답이다. 출처는 Product `epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-03.md` 3절이다. 지금 파일의 blob `c5615ee7b8d6b53c82f2060219a96485efe2ba62` 이 brief.md 5.3 의 승인 blob 과 같다. 2절의 "사람이 그 값을 PR 에 주기 전에는 blocked" 조건은 이 소절로 채워졌다. V3 대조표의 출처 줄에 이 소절을 적는다.

| 키 | ko(참고) | en |
|---|---|---|
| heading | 이 특징이 나와 맞나요? | Does this sound like you? |
| yes | 맞다 | That's me |
| no | 아니다 | Not me |
| saved | 저장됨 | Saved |
| clearHint(스크린 리더) | 같은 답을 다시 누르면 저장한 답을 지워요 | Tap the same answer again to remove it |
| processing | 처리하는 중… | Processing… |
| errorServer | 처리하지 못했어요. 다시 눌러 주세요. | We couldn't process that. Please tap again. |
| errorOffline | 인터넷에 연결되어 있지 않아 처리하지 못했어요. 연결을 확인하고 다시 눌러 주세요. | You're offline, so we couldn't process that. Check your connection and tap again. |

- ko 값의 정본은 2절대로 `context/TASK-0a.md` 2.2 끝 줄과 UXDR-0016 2절이다. 위 ko 열과 다르면 그쪽을 따르고 PR 본문에 다른 줄을 적는다.
