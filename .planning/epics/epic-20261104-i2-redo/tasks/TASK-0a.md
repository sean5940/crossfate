<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-01
last-reviewed: 2026-12-01
status: done
epic-key: epic-20261104-i2-redo
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: low
decided-by: [ADR-0060, UXDR-0055]
input-docs:
  - .planning/epics/epic-20261104-i2-redo/brief.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-i2-redo-TASK-0a-ab56c736a815
---

# TASK-0a: ADR-0060 가정 항목을 Source 로 확인하고 6절 새 심볼을 스텁으로, 시험 도움을 실제로 둔다

## 1. 목적

진입 웨이브의 첫 task 다. 사용자에게 보이는 화면과 동작은 바꾸지 않는다. ADR-0060 N절이 Source 를 못 읽어 가정으로 둔 것을 코드로 확인해 뒤 task 가 쓰게 한다. 6절 새 심볼을 스텁으로 두어 인수 시험(TASK-0d)이 import 오류가 아니라 assertion 으로 red 가 되게 한다. 인수 시험 머리 단언이 기대는 시험 도움(`captureOutgoingShares` 의 카카오 문맥, `withKakaoKeyForTest`, `kakaoJsKey`, `inviteMatchCountForTest`, `inviteClientElementForTest`)은 실제로 둔다.

- 연결되는 brief 능력 (Capability): ADR-0060 6절 시그니처와 N절 「Source 를 읽지 못해 가정으로 둔 것」. 사본은 `context/TASK-0a.md` 2·3절.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TASK-0d 가 6절 심볼과 시험 도움을 import 해 시험을 쓸 수 있다. 확인 답이 `impl/TASK-0a.md` 에 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - batch 1 (아무것도 고치기 전): `context/TASK-0a.md` 4절 확인 1~10 을 코드로 답한다. S4a 가 먼저 본 값(같은 파일 4절 표)이 맞는지 줄 번호로 확인한다. 답과 고른 기본 갈래를 `.planning/epics/epic-20261104-i2-redo/impl/TASK-0a.md` 「확인 기록」 에 한 줄씩 적는다.
  - batch 2 (스텁): 새 파일 `apps/web/lib/share/kakao.ts`, `apps/web/lib/share/useKakaoShare.ts`, `apps/web/lib/invite/submission.ts`. `apps/web/components/ShareBar.tsx` 의 `ShareBar`·`MatchShareBox` props 에 선택 prop(`kakaoKey`·`kakaoUxKey`)만 더한다. `apps/web/components/invite/InviteFormClient.tsx` 에 `InviteSubmitResult` 타입(`created?`)만 더한다. 새 UX Key 두 개를 Key 상수 자리에 더한다. 실제·스텁 구분은 `context/TASK-0a.md` 3절 표대로다.
  - batch 3 (시험 도움): `apps/web/test-support/share-capture.ts` 에 `kakao` 옵션·`kakaoCalls`·`KAKAO_TEST_JS_KEY`·`withKakaoKeyForTest` 를 실제로 더한다. 새 파일 `apps/web/test-support/epic-20261104-i2-redo.ts` 에 `inviteMatchCountForTest`·`inviteClientElementForTest` 를 실제로 둔다.
  - batch 4 (export 시험): `apps/web/test-support/__tests__/adr-0060-exports.test.ts`(선례 `adr-0056-exports.test.ts`). 6절 새 심볼 export 와 시험 도움의 성질(아래 V2)을 본다. 스텁의 반환값은 단언하지 않는다. 기존 `apps/web/test-support/__tests__/share-capture.test.ts` 가 옵션 없는 호출에서 그대로 통과하게 둔다.
- 명시적 제외 (non-goals): 카카오 SDK 적재·버튼 그리기·서버 렌더에서 키 넘기기, 초대 중복 거르기·D1 마이그레이션·`InviteFormClient` 동작 변경, i18n 문구(모두 TASK-1). `test/acceptance/`·`integration_test/acceptance/`(QA 소유, TASK-0d·TASK-2). `.github/`. `ultra.config.json`. Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 궁합·결과·초대 화면 서버 렌더 마크업(앞 에픽 HTML 골든), 지금 `MatchShareBox` 의 `window.Kakao` 갈래, `captureOutgoingShares(win)` 한 인자 호출(앞 에픽 시험이 쓴다), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0060 6절·N절(사본 `context/TASK-0a.md`). 카카오 JavaScript SDK 판과 SRI 값(확인 3).

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다. 이 저장소는 vitest 라 `--exclude-tags acceptance` 대신 `--exclude '**/acceptance/**'` 가 같은 일을 한다(`plan-infra-07`).
- [ ] V2: `corepack pnpm test apps/web/test-support/__tests__/adr-0060-exports.test.ts apps/web/test-support/__tests__/share-capture.test.ts` 가 통과하고 건너뜀이 0 이다. export 시험은 다음을 본다. (가) 6절 새 심볼이 모두 export 된다. (나) `captureOutgoingShares(window, { kakao: 'ready' })` 뒤 `kakaoJsKey()` 가 `KAKAO_TEST_JS_KEY` 이고 `window.Kakao` 에 `isInitialized`·`init`·`Share.sendDefault` 가 함수이며, `sendDefault` 호출 인자가 `kakaoCalls` 에 쌓이고, `restore()` 뒤 `window.Kakao` 와 키가 함께 되돌아간다. (다) `withKakaoKeyForTest(null)` 뒤 `kakaoJsKey()` 가 null 이고 되돌리기 함수 뒤 앞 값이다. (라) `kakaoJsKey({ KAKAO_JS_KEY: 'k1' })`·`({ KAKAO_JS_KEY: '' })`·`({})` 가 `'k1'`·null·null 이다. PR 본문에 6절 새 심볼마다 상태(실제·스텁)를 한 줄씩 적고 `context/TASK-0a.md` 3절 표와 같다.
- [ ] V3: 화면·동작이 그대로다. `git diff epic/epic-20261104-i2-redo -- apps/web/components/ShareBar.tsx apps/web/components/invite/InviteFormClient.tsx` 에 지운 줄(`-` 로 시작하는 내용 줄)이 props 타입 줄 말고는 없다. `git diff --stat epic/epic-20261104-i2-redo -- apps/web/app apps/web/lib/db apps/web/lib/birth-submit.ts apps/web/migrations apps/web/i18n` 출력이 비어 있다.
- [ ] V4: `.planning/epics/epic-20261104-i2-redo/impl/TASK-0a.md` 「확인 기록」 에 확인 1~10 의 답이 한 줄씩 있고 줄마다 근거 파일 경로와 줄 번호가 있다. 가정과 다른 답은 고른 기본 갈래(`context/TASK-0a.md` 5절)를 함께 적는다.
- [ ] V5: 바뀐 파일이 범위 안뿐이다. `git diff --name-only epic/epic-20261104-i2-redo` 가 `apps/web/lib/share/`, `apps/web/lib/invite/submission.ts`, `apps/web/components/ShareBar.tsx`, `apps/web/components/invite/InviteFormClient.tsx`, Key 상수 파일(확인 9 의 답), `apps/web/test-support/share-capture.ts`, `apps/web/test-support/epic-20261104-i2-redo.ts`, `apps/web/test-support/__tests__/`, `.planning/epics/epic-20261104-i2-redo/impl/` 아래만 낸다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`, `~/.ai-config/references/infra/cloudflare-workers.md`
- 확인 답이 ADR 가정과 달라도 멈추지 않는다. `context/TASK-0a.md` 5절의 기본 갈래를 고르고 「판정 요약」 에 근거(ADR-0060 N절 가정 목록, 6절 머리 「다르면 TASK-0a 가 실제 경로로 바꾼다」)와 함께 적는다. 뒤 task 가 그 기록을 읽는다.
- 6절이 적은 경로 `apps/web/components/share/ShareBar.tsx` 는 실제로 `apps/web/components/ShareBar.tsx` 다(S4a 확인). 실제 경로를 쓴다. 파일을 옮기지 않는다.
- 스텁 `useKakaoShare` 는 늘 `{ status: 'unavailable', send: () => {} }` 를 돌려준다. `ShareBar`·`MatchShareBox` 는 새 prop 을 받기만 하고 지금 동작 그대로다. 이 판에서 TC-001~004 가 assertion 으로 red 가 되게 하려는 것이다.
- `kakaoJsKey` 는 스텁이 아니라 실제로 둔다. 인수 시험이 머리에서 이 함수로 문맥을 확인하기 때문이다(테스트 계획 1절 「카카오 문맥」). 인자가 없으면 Worker 환경(`getCloudflareContext().env`)을 먼저 보고 던지면 `process.env` 를 본다(`apps/web/lib/payment/env.ts` 와 같은 방식). `withKakaoKeyForTest` 는 `process.env.KAKAO_JS_KEY` 를 바꾸고 되돌린다.
- 스텁 `inviteInputKey` 는 빈 문자열을 돌려준다. `kakaoShareArgs` 는 타입 기본값 꼴을 돌려준다.
- 남은 위험: 확인 기록을 놓치면 TASK-1 이 늦게 발견한다. TASK-1 V1 의 전체 게이트가 마지막에 잡는다.
