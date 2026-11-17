<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: omikuji-draw
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: medium
decided-by: [ADR-0035, UXDR-0028]
input-docs:
  - .planning/epics/omikuji-draw/brief.md
  - .planning/epics/omikuji-draw/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-omikuji-draw-TASK-0a-24d94a462b17
---

# TASK-0a: ADR-0035 6절 새 심볼을 스텁으로 두고 세 구현 task 가 함께 쓰는 단계·경로·토큰·문구 상수와 문구 풀·메모리 저장소는 실제로 채우며, ADR-0035 N절 확인 항목을 Source 에서 확인해 적는다

## 1. 목적

lite 경로(ADR-0028) 진입 웨이브의 첫 task 다. 이 저장소는 인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)가 QA 소유라(Product `pipeline.yaml` `owns.qa.source`, type-intro-pages-32 S4a 반복 1 findings `task_path_foreign`) 인수 테스트는 이 task 가 아니라 TASK-0d(QA)가 쓴다. 이 task 는 스텁과 공용 값만 둔다.

- 연결되는 brief 능력 (Capability): REQ-omikuji-draw-001~006 의 인터페이스. 문구 풀(REQ-omikuji-draw-003·004, PRD N절 문구 풀 가정)과 고정 문구(UX-omikuji-draw-01·02 3절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다(두 새 라우트는 `notFound()` 스텁). TASK-0d 와 세 구현 task 는 ADR-0035 6절 심볼을 import 해 컴파일할 수 있고, 시험 머리 단언이 견줄 공용 값(단계 목록·이름·확률표, 경로 함수, 토큰 상수, 흔들기 상수, 두 화면 고정 문구, 문구 풀)과 widget TC 가 쓰는 `createMemoryDrawStore` 가 실제 값으로 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 파일(6절 경로 그대로, 시그니처 원문은 `context/TASK-0a.md` 2절):
    - 실제로 채운다(여러 task 의 TC 가 함께 쓰는 값, `plan-qa-07`):
      - `apps/web/server/omikuji/grades.ts` 전부.
      - `apps/web/server/omikuji/paths.ts` 전부(`omikujiPath`·`omikujiResultPath`·`parseResultParams`·`OMIKUJI_SHARE_QUERY`·`omikujiShareUrl`·`displayShareUrl`).
      - `apps/web/server/omikuji/token.ts` 전부.
      - `apps/web/server/omikuji/random.ts` 의 `RandomSource`·`cryptoRandom`·`createSeededRandom`·`uniformInt`·`DrawOutcome`. `drawOutcome` 은 스텁이다(TASK-1).
      - `apps/web/content/omikuji/verses.ko.ts` 의 `OMIKUJI_VERSES_KO`: 단계마다 뽑을 수 있는 글 3편(모두 21편), 새로 지은 글. 흉 셋은 UX-omikuji-draw-02 「흉 문구 기준」(`context/TASK-0a.md` 4절)을 지킨다. 풀이는 해요체, 시조 세 줄은 시조 말투이고 줄바꿈이 없으며 `todo` 는 앞말 「오늘 해 볼 일: 」 없이 돈이 들지 않는 작은 행동 하나다. 대운·대흉 첫 글은 화면 명세 3절 예시를 써도 된다.
      - `apps/web/server/omikuji/verses.ts` 전부(`HYUNG_FORBIDDEN_TERMS` 열아홉 낱말, `PRICE_PATTERN`, `verseFor`, `validateOmikujiVerses`, `omikujiCopyViolations`, `readingSummary`).
      - `apps/web/components/omikuji/copy.ts` 의 `OMIKUJI_DRAW_COPY_KO`·`OMIKUJI_RESULT_COPY_KO` 전부. 값은 brief.md 4.1·4.2 「보이는 문구 절 원문」 표와 글자까지 같다(`ordinal(n)` 은 회차 줄, `inkAlt` 는 수묵화 대체 텍스트, `redraw(n)` 은 「다시 뽑기(오늘 n번 남음)」, `remaining(n)` 은 「오늘 남은 뽑기 n번」).
      - `apps/web/components/omikuji/gauge.ts` 의 상수 넷(`SHAKE_NOISE_FLOOR`·`SHAKE_TARGET`·`HOLD_DURATION_MS`·`SENSOR_SILENCE_MS`)과 `INITIAL_SHAKE`. 함수는 스텁이다(TASK-1).
      - `apps/web/server/omikuji/memory-draw-store.ts` 의 `createMemoryDrawStore` 전부(ADR 2.3 판정과 같은 결과: 같은 토큰·요청 키는 앞 행을 `fresh: false` 로, 그날 3행이면 `exhausted`, `failNext`). `draw-store.ts` 의 타입·`OMIKUJI_DRAW_COLUMNS`·`OMIKUJI_RETENTION_DAYS`·`remainingFor`. `getDrawStore` 는 메모리 저장소를 내는 스텁이다(TASK-1 이 D1·파일 구현을 고르게 바꾼다).
      - `apps/web/lib/copy/haeyo.ts` 의 `listKoreanScreenSentences` 출처에 두 고정 문구와 풀이·오늘 해 볼 일을 더한다(시조 세 줄은 뺀다, ADR 2.5).
      - `PublicPageKind` 합 타입(`apps/web/server/seo/public-pages.ts:15`)에 `'omikuji'` 를 더하고 그 종류로 갈리는 기존 코드에 갈래를 더한다. 등록표 `listPublicPages()` 에 항목은 아직 넣지 않는다(TASK-1).
    - 스텁(타입 기본값, 컴포넌트는 `null`, 라우트 기본 export 는 `notFound()`): `visit.ts`, `d1-draw-store.ts`, `file-draw-store.ts`, `handle-draw.ts`(상수 `OMIKUJI_DRAWS_ENDPOINT`·`REQUEST_KEY_PATTERN` 은 실제 값), `result-view.ts`(`inkArtSrc` 는 실제 값), `draw-state.ts`, `draw-client.ts`(`FRESH_DRAW_KEY` 는 실제 값), `share-image.ts`(`SHARE_IMAGE_SIZE` 는 실제 값), 컴포넌트 `OmikujiDrawPanel`·`OmikujiDrawTracker`·`OmikujiSaveButton`·`OmikujiShareBox`·`OmikujiSajuCta`·`OmikujiResult`, 라우트 `apps/web/app/[locale]/omikuji/page.tsx`·`apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx`·`apps/web/app/api/omikuji/draws/route.ts`(POST 는 501).
  - 비인수 필수 게이트 시험 `apps/web/server/omikuji/__tests__/omikuji.test.ts`: `omikuji verses valid`(빈 배열), `omikuji copy <grade>`·`omikuji copy ui`(`omikujiCopyViolations` 빈 배열), `omikuji grade weights sum`(10000). 이 넷만 둔다(`omikuji ink assets exist` 는 TASK-2). CIC-0001 에서 돈다.
- 명시적 제외 (non-goals): 인수 테스트·env 시험·seo-geo-aeo 시험 맞춤(TASK-0d, QA 소유 경로). 이관·발급 API·D1/파일 저장소·`drawOutcome`·`drawVisit`·게이지 함수·뽑기 화면·등록표 항목·처리방침(TASK-1). 결과 화면·이미지·공유·수묵화·붓글씨 글꼴·이벤트(`apps/web/lib/analytics/events.ts`)(TASK-2). 결과 라우트·`OmikujiDrawTracker` 본문(TASK-3). `ultra.config.json`·CI workflow 는 고치지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `listPublicPages()` 의 지금 항목과 순서, 기존 `Store`·`ReactionStore` 인터페이스, `ANALYTICS_EVENT_PARAMS`(이 task 는 고치지 않는다), 기존 해요체 검사 대상 문장, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: ADR-0035 6절과 N절 「Source 를 읽지 못해 가정으로 둔 것」 목록. 확인한 값은 PR 본문과 `impl/TASK-0a.md` 에 적는다(이 task 는 Product ADR 을 쓰지 못한다). S4a 가 이미 본 값과 남은 확인 항목은 `context/TASK-0a.md` 5절이다. TASK-0d 와 구현 task 가 이 기록을 읽는다.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`. vitest 꼴의 `--exclude-tags acceptance`). 이 PR 은 인수 시험 경로를 바꾸지 않는다(`git diff --stat epic/omikuji-draw -- test/acceptance integration_test/acceptance` 출력이 비어 있다).
- [ ] V2 [unit]: `corepack pnpm test apps/web/server/omikuji` 에서 `omikuji verses valid`·`omikuji copy ui`·`omikuji copy <grade>` 일곱·`omikuji grade weights sum` 이 통과하고 건너뜀이 0 이다. 같은 파일에 공용 값 단언을 함께 둔다: `OMIKUJI_DRAW_COPY_KO`·`OMIKUJI_RESULT_COPY_KO` 의 각 칸이 brief.md 4.1·4.2 문구 표와 같고, 흉 셋의 모든 글 여섯 칸에 `HYUNG_FORBIDDEN_TERMS`·`PRICE_PATTERN` 일치가 0개이며, 단계마다 `retired` 가 아닌 글이 3편 이상이다.
- [ ] V3 [unit]: 같은 파일에서 `createMemoryDrawStore` 가 같은 토큰·KST 날짜에 넷째 `issueDraw` 를 `exhausted` 로, 같은 요청 키 둘째 호출을 같은 행 `fresh: false` 로 돌려주고 `failNext('issueDraw')` 다음 호출이 throw 하는지, `remainingFor(store, null, day)` 가 3 인지 단언한다. `omikujiShareUrl('https://x.example')` 가 `https://x.example/omikuji?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw` 이고 `readDrawToken` 이 32자 소문자 hex 밖에서 null 인지도 본다.
- [ ] V4: ADR-0035 6절 새 심볼이 모두 그 경로에서 export 된다. `corepack pnpm typecheck` 가 green 이고 PR 본문에 6절 심볼 목록과 각 상태(실제 값·스텁)를 한 줄씩 적는다.
- [ ] V5: `impl/TASK-0a.md` 와 PR 본문에 `context/TASK-0a.md` 5절 확인 항목 전부의 답이 한 줄씩 있다. 그 가운데 (가) 다음 이관 번호, (나) 운영 응답의 `Permissions-Policy` 가 `accelerometer`·`gyroscope` 를 막는지와 그 자리, (다) 처리방침 KR 판(`apps/web/lib/legal.ts` `EDITIONS`)에 항목을 더하는 자리와 그 판 목록·문단을 글자로 견주는 시험 파일 목록(인수 시험 포함), (라) `PublicPageKind` 로 갈리는 코드 자리, (마) 파일 저장소 디렉터리와 `store()` 가 구현을 고르는 꼴이 있다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/ui-guidelines.md`, `~/.ai-config/references/ui-quality.md`
- lite 규칙(TASK-0a 가 인수 테스트를 함께 쓴다)과 이 저장소의 소유 규칙이 어긋나 인수 테스트는 TASK-0d 가 쓴다(INDEX N절 「lite 에서 바꾼 것」). 이 task 의 `authors` 는 비었다.
- 문구 풀을 이 task 가 쓰는 까닭: TASK-1(발급·`verseFor`)과 TASK-2(결과 화면·흉 단언)가 함께 쓰는 값이라 한쪽이 쓰면 다른 쪽 TC 가 그 task 에 매인다(`plan-qa-07`). 풀만으로 green 이 되는 인수 TC 는 없다(TC-007 은 `drawOutcome`·저장소, TC-008 은 결과 화면이 있어야 한다).
- 메모리 저장소를 실제로 채우는 까닭: TASK-1 의 widget TC(가짜 서버)와 TASK-2 의 결과 화면 TC(`seedRecord`)가 둘 다 쓴다. 저장소만으로 green 이 되는 인수 TC 는 없다.
- 남은 위험: 문구 풀 21편을 한 워커 세션(3600초 상한)에 쓰지 못하면 needs_human 으로 멈춘다. 그때 사람이 문구를 채우거나 스텁·상수와 문구 풀을 두 PR 로 나눈다.

### blocked 사유 (2026-11-16)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: verses.ts 의 node:fs import 경로를 어떻게 바꿀지 사람이 정해야 함(ADR-0035 6절과 갈라지는 결정) · 세션 7f7a345a-eaac-464e-a39b-8daa7df6a657 · 기록: ultra_run_one (2026-11-16)

### blocked 사유 (2026-11-16)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #624 (https://github.com/sean5940/crossfate/pull/624) · head f4350a2 · 게이트: GATE_VERIFY_RESULT=red checks=5 sha=f4350a2e tree=52b0e0b2e1ad5c50e9324fbbdf53dba198da0902 tests=unset · 실패: gate: corepack pnpm test --exclude '**/acceptance/**' · 검증: ultra_verify (2026-11-16)

### blocked 사유 (2026-11-16)

멈춘 이유: PR 의 CI 필수 체크가 green 이 아니거나 필수 체크가 하나도 없다 (`ci_red`)
재개 조건: CI 를 green 으로 돌리거나 필수 체크를 마련한 뒤(브랜치 보호 적용은 ci_required.py 출력. 보호를 걸 수 없으면 PR head 의 workflow 에 acceptance 밖 job 이 있어야 한다) todo 로 되돌린다
근거: PR #624 · head 840650d · ci: {"excluded": ["CIC-0002 acceptance"], "failed": ["CIC-0001 local gates"], "jobs": {"CIC-0001 local gates": {"failed_step": 5, "rc": 1, "skipped_uses": 2, "steps": 3, "tail": "\u001b[90m \u001b[2m❯\u001b[22m processTimers node:internal/timers:\u001b[2m523:7\u001b[22m\u001b[39m\n\n\n\u001b[31m⎯⎯⎯⎯⎯⎯\u001b[39m\u001b[1m\u001b[41m Unhandled Error \u001b[49m\u001b[22m\u001b[31m⎯⎯⎯⎯⎯⎯⎯\u001b[39m\n\u001b[… · 검증: sdlc_task_verify (2026-11-16)

### 검토 지적 재작업 (2026-11-16)

무슨 일: 독립 검토의 차단 finding 이 반증에서 살아남았다. 막지 않고 task 를 todo 로 되돌렸다(재작업 1/2회째)
다음: 이 task 를 집은 워커가 열린 PR #624 가지를 이어 받아 아래 지적을 고친 커밋을 push 한다. 지적이 구현 문서·PR 본문의 기록과 실제가 어긋난다는 것이면 기록을 사실대로 고친다. 지적이 틀렸다고 판단하면 코드를 바꾸지 말고 구현 문서 6절에 반박 근거(파일·줄·명령 출력)를 적은 커밋을 push 한다
근거: PR #624 · head 22d690e · 검증: sdlc_task_verify (2026-11-16)
- F1 · build-engineer-01 · 차단 · 문서결함
  V5 asks for this answer in both impl/TASK-0a.md and the PR body: "(나) 운영 응답의 `Permissions-Policy` 가 `accelerometer`·`gyroscope` 를 막는지와 그 자리". The impl doc only covers the code side and says the production response was never checked. impl/TASK-0a.md:195 says "코드에는 센서를 막는 자리가 없다. 운영 응답은 못 봤다(미결 사안 둘째 행)". Line 163 self-reports "V5 일부 미충족 ... (나) 운영 응답 헤더는 `curl -sI https://crossfate.app/` 가 권한 거부라 보지 못했다". The open-items table at line 33 still lists this as unresolved. TASK-1 needs this answer to decide on sensor input (shake), so V5 is not met as written. Fill in the confirmed production header value and where it is set, or have a person record the answer.

### blocked 사유 (2026-11-16)

멈춘 이유: 워커가 런타임 도구(SDK·네트워크·권한)를 쓰지 못했거나 risk:high 검토에 필요한 교차 런타임을 쓸 수 없다 (`runtime_unavailable`)
재개 조건: 런타임 환경을 고친 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=runtime_unavailable · 워커가 적은 이유: 멈춘 이유: 운영 응답 헤더 확인에 쓸 `curl -sI https://crossfate.app/` 이 무인 권한에서 거부되고 `WebFetch` 도 막혀 있습니다. V5 (나) 운영 값은 사람이 확인해야 합니다. · 세션 5c770454-5c19-4c9b-834e-64077c3246df · 기록: ultra_run_one (2026-11-16)
