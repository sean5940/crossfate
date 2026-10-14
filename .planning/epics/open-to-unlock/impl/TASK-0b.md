<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-14
last-reviewed: 2026-10-14
status: active
epic-key: open-to-unlock
task-id: TASK-0b
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-0b.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0b 테스트 계획 새 판의 자동 TC 55개에 맞춰 바뀐 TC 22개를 고치고 새 TC 18개를 써서 새 관측이 지금 구현 위에서 assertion 으로 실패하는지 확인한다

## 판정 요약

- 만드는 것: `integration_test/acceptance/open-to-unlock/` 와 `test/acceptance/open-to-unlock/` 아래에 새 시험 파일 15개를 더하고 기존 시험 파일 14개를 고친다. 지원 모듈은 4개를 새로 두고 3개를 고친다. 자동 TC 55개를 `it` 57개로 쓴다(TC-open-to-unlock-042 만 셋). 이번 판은 첫 판과 출발점이 다르다. 첫 판 구현(TASK-1~8)이 머지돼 있어서 base `24a76fd` 의 인수 테스트 29파일 180개 가운데 이미 15개가 red 이고(`AssertionError` 13개와 시간 초과 2개) 실제 구현이 새 TC 일부를 우연히 통과시킨다. 이 계획이 배정한 예측은 이렇다. 새 TC 18개 중 17개(058 제외)와 관측이 바뀐 TC 22개 중 15개가 assertion 으로 실패한다. 바뀐 TC 7개(004·007·010·019·024·026·040)는 지금 구현이 이미 그 관측을 내서 통과한다. 관측이 바뀌지 않은 15개는 모두 통과한다. batch 는 17개다.
- 지금 판정할 것:
  1. V5 의 비교 기준을 `main` 이 아니라 이 브랜치를 자른 `24a76fd` 로 읽는다(원문: `tasks/TASK-0b.md` 4절 V5). main 대비 diff 에는 이미 머지된 다른 task 변경이 섞인다. 이 task 구현 문서 경로 `.planning/epics/open-to-unlock/impl/TASK-0b.md` 한 줄은 QA 규칙상 이 task 소유라 허용으로 친다. 새 파일은 커밋 전에는 `git diff --name-only` 에 안 잡히므로 마지막 batch 커밋 뒤에 돌리고 `git status --short` 도 함께 본다.
  2. 「건드리면 회귀 나는 것」 15개 가운데 3개(009·014·015)가 base 에서 이미 red 다(원문: `tasks/TASK-0b.md` 2절 마지막 줄과 위임 지시 「관측이 바뀌지 않은 TC 본문은 다시 쓰지 않는다」). 원인은 두 가지다. TASK-0a 2판이 `openReport` 결과에 `paidItems` 칸을 더해 첫 판의 `toEqual` 이 깨졌고(009) `OPEN_STEP_MESSAGES_KO` 에 `anyoneOpensNotice` 칸을 더해 첫 판의 칸 전체 `toEqual` 대조가 깨졌다(014·015). 관측은 그대로다. 그래서 009 는 기대 객체 두 곳에 `paidItems: null` 만 더한다. 014·015 파일은 한 글자도 안 고치고 대조 함수 `expectMessagesMatchUxdr` 의 뜻을 「문구가 안 바뀐 다섯 칸만 견준다」 로 좁힌다. 바뀐 두 칸(`notice`·`anyoneOpensNotice`)은 새 함수 `expectNoticeMessagesMatchUxdr` 가 견주고 관측이 바뀐 TC 가 둘 다 부른다. 나머지 12개(003·018·020·025·031·033·036·037·038·041·042·043)는 base 에서 green 이고 본문을 안 건드린다.
  3. 페이지 렌더가 base 에서 이미 5초 시간 초과에 걸린다. 001 은 혼자 돌려도 5092ms 에 시간 초과가 나고 016 은 전체 실행에서 5707ms 로 시간 초과가 났다(혼자 돌리면 3674ms 로 통과). 원인은 첫 `renderPage` 가 페이지 모듈 전체를 처음 불러오는 비용으로 본다. 같은 파일의 두 번째 렌더가 323ms(002)와 477ms(040)에 끝난 것이 근거다. 시간 초과는 assertion 실패가 아니라서 red 로 세지 않는다. 그래서 페이지·보호 경로·결제 화면·약관 페이지를 렌더하는 시험 파일 머리마다 `vi.setConfig({ testTimeout: 60_000 })` 를 둔다. 파일 안 호출이라 「공유 vitest 설정 파일을 만들지 않는다」(원문: `tasks/TASK-0b.md` 2절 명시적 제외)를 어기지 않는다.
  4. 두 세션 TC 파일은 `report-access` 모듈 대체를 걷고 실제 `getReportAccess()` 를 쓴다(원문: `context/TASK-0b.md` 2절 공통 규칙 「운영 저장소 대체」 「두 세션」). `vi.mock` 은 파일 전체에 걸려서 대체를 쓰는 007·009 와 실제 구현을 쓰는 010 이 한 파일에 같이 있을 수 없다. 그래서 010 을 `open-report-success.test.ts` 에서 새 파일 `open-two-sessions.test.ts` 로 옮기고 045 도 거기에 쓴다.
  5. `getMatchPaidItemsLabels('ko')` 가 아직 스텁이라 네 칸이 모두 빈 문자열이다(`apps/web/components/open-step/messages.ts` 머리 주석). 궁합 유료 항목 금지 목록과 이름표 조각을 만드는 지원 모듈은 빈 칸에 던지고 그 던짐이 실패 사유로 보이면 assertion 이 아니다. 그래서 이름표를 쓰는 TC(005·012·016·017·048·049)는 `expectLabelsFilled(labels)` 가드를 이름표 사용 앞에 둔다. 계획 관측 위에 단언 하나를 더하는 것이고 구현 task 가 사전을 채우면 통과한다.
  6. TC-open-to-unlock-062·063 의 「때를 적은 문장」 판정에서 때를 적지 않는 기존 문장(Hold)을 예외 목록으로 뺀다(원문: `context/TASK-0b.md` 2절 TC-062 관측의 괄호 「때를 적지 않는 기존 문장은 Hold 라 보지 않는다」와 `context/TASK-0a.md` 4.2 표). 환불 정책 「청약철회가 제한되는 경우」 둘째 문장과 조항 제목 「청약철회 제한과 관계없이 환불받는 경우」가 `LEGAL_TIMING_PATTERNS` 에 걸리면서 「열어보기」 를 담지 않는다고 그 표가 적었다. 계획이 걸러내는 방법을 정하지 않았으므로 흔히 쓰는 선택을 한다. 지금 페이지를 렌더해 `LEGAL_TIMING_PATTERNS` 에 걸리고 「열어보기」 를 담지 않는 조각을 읽고 (a) `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 다섯에 안 들고 (b) `PAYMENT_TIMING_PATTERNS` 에 안 맞는 조각만 테스트 안 `HOLD_SENTENCES` 에 글자 그대로 적어 제외한다. 조각마다 이유를 주석으로 남기고 예외가 세 조각을 넘으면 멈추고 blocked 로 보고한다.
  7. TC-open-to-unlock-052 의 칸 이름 `deliveryMethodLabel` 값은 brief 에 없다(5.5 표는 「제공 방법 칸 이름」 이라고만 적는다). 이 칸은 상수와 견주지 않고 비어 있지 않음과 렌더된 라벨 텍스트가 모듈 값과 같음만 단언한다. 계획이 값 대조를 요구하는 칸은 `deliveryMethod` 뿐이다.
  8. V4 의 「두 번째 명령 실행 파일 목록에 `acceptance` 경로가 0개」는 이 워커가 직접 못 본다. 허용 명령에 `--reporter=verbose` 가 없다. 래퍼의 test 게이트가 같은 `--exclude '**/acceptance/**'` 로 돌고 새 경로가 모두 `acceptance` 디렉터리 아래라 글롭에 든다는 것을 근거로 둔다. 목록 자체는 오케스트레이터가 PR 전에 한 번 확인한다(미결 사안 2행).
  9. 래퍼는 batch 가 직렬로 도는 동안 batch 마다 돌린다. 병렬로 돌리면 워커 여럿이 동시에 `next build` 를 돌려 `.next` 에서 부딪히므로 워커는 돌리지 않고 오케스트레이터가 병합 뒤 한 번 돌린다(첫 판 구현 문서 6절 batch 2 칸의 기록이고 git 기록에 남아 있다). 선행 관계는 3절 batch 표에 있다.
- 남은 위험:
  - 관측 로직 대부분이 지금 구현 위에서는 첫 실패 단언에서 멈춘다. 뒤쪽 단언은 구현 task 가 채운 뒤 처음 실행된다. 그때 TC 자체 결함이 드러나면 이 task 의 후속 수정으로 돌려야 한다.
  - 결제 화면·계약 내용 화면·약관 페이지를 jsdom 에서 렌더하는 모듈 대체(`@/node_modules/next/navigation.js`·`@/app/actions` 등)는 아직 한 번도 확인되지 않았다. batch 13·15~17 의 첫 실행에서 정하고 안 서면 오류 전문을 6절에 적고 blocked 로 보고한다.
  - TC-062·063 은 약관 페이지가 「바뀌기 전 판」 영역에 옛 다섯 문장을 그대로 그리면 구현 뒤에도 red 로 남을 수 있다(미결 사안 1행). 테스트를 그 영역을 빼고 읽도록 약하게 바꾸지 않는다.
  - 이 task 의 파일은 어떤 `tsconfig` 에도 `eslint` 범위에도 없어 `typecheck`·`lint` 가 타입 오류를 못 잡는다(1절 A5). 고치려면 `tsconfig` 변경이 필요한데 QA 쓰기 범위 밖이다.
  - 바뀐 TC 7개의 「이미 통과」 예측과 새 TC 의 첫 실패 단언은 지금 구현을 읽지 않고 스텁 머리 주석과 base 실행 결과로 세운 예측이다. 워커가 batch 마다 실제 값을 6절에 적고 다르면 이유를 적는다.
  - `verify_gate_mapping.py open-to-unlock TASK-0b` 가 `GATE_MAPPING=skipped` 로 끝났다. task 의 V 줄이 `V1 [static]:` 꼴이라 스크립트의 V 정규식이 읽지 못한다. 판정을 안 한 것이라 통과로 세지 않고 4절을 손으로 확인했다. 자세한 내용은 5절 마지막 줄에 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-062·063 이 약관 페이지의 「바뀌기 전 판」 영역에 남은 옛 다섯 문장과 `LEGAL_TIMING_PATTERNS` 에 걸리는 기존 문장(Hold)을 어떻게 다루는지 | 약관 구현 task 와 테스트 계획 상류(`context/TASK-0a.md` 4.2 표가 가리킨 상류 확인 요청) | 「바뀌기 전 판」 영역을 그대로 그릴지와 Hold 문장 판정 방식을 확정해 알린다. 확정 전에는 지금 판정 6번의 예외 목록으로 쓰고 062·063 이 구현 뒤에도 red 일 수 있다 |
| V4 의 실행 파일 목록 확인(`acceptance` 경로 0개) | 오케스트레이터 | PR 전에 `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose` 를 한 번 돌려 목록에 `acceptance` 가 든 경로가 없는지 본다 |

## 1. 가정·전제

구현 시작 전에 깔고 들어간 가정이다.

- A1: 쓰는 곳은 `integration_test/acceptance/**`·`test/acceptance/**`·이 구현 문서 하나뿐이다. `apps/web/**`·`packages/**`·`scripts/**`·`.github/**`·`vitest.config.ts`·`package.json`·`tsconfig*`·`ultra.config.json` 은 고치지 않는다. 공유 vitest 설정 파일을 만들지 않는다. TASK-0d 가 둔 지원 모듈(`fixtures`·`forbidden`·`times`·`purchase-rows`·`stubs`·`sqlite`·`temp-store`·`web-modules`·`fetch-swap`·`report-source-mock`·`sessions`·`phrases`·`match-paid-items`·`match-paid-forbidden`·`timezone`·`dom-reading`·`report-area`·`mutation-recorder`)와 그 `env:` 시험은 고치지 않고 새 파일만 더한다. 첫 판 TASK-0b 가 만든 지원 모듈(`ux-registry`·`guarded-invoker`·`widget-shared`)은 이 task 소유라 고친다.
- A2: 구현 코드 본문은 읽지 않았다. 읽은 것은 TASK-0a 스텁 파일의 머리 주석(`Grep` 으로 「스텁」 줄만)과 export 시그니처와 `apps/web` 안에 이미 있는 시험 둘(`premium-screens.test.ts`·`consent-record.test.ts`, 진입점 쓰는 법)이다. `Grep` 결과에 `uxKey` 본문 한 줄과 환불 출력 문자열 리터럴 몇 줄이 같이 보였다. 지금 구현이 무엇을 내는지는 base 에서 인수 테스트를 돌린 결과(`--reporter=json`, scratchpad)로만 쟀다. qmd `codebase` 색인은 메인 기준이라 이 worktree 의 새 스텁과 지원 모듈이 안 잡혀(질의 결과가 약관 JSON 뿐이었다) `Glob`·`Grep`·`Read` 로 직접 확인했다.
- A3: 명령은 이것뿐이다. 인수 경로 전체는 `corepack pnpm test test/acceptance integration_test/acceptance` 이고 파일 하나는 `corepack pnpm exec vitest run <경로>` 다. 게이트 전체는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 24a76fd`(마지막 줄 `GATE_VERIFY_RESULT=green|red`)다. 모두 파이프·리다이렉트·서브셸 없이 맨 명령으로 부른다. base 에서 래퍼를 먼저 돌렸고 `GATE_VERIFY_RESULT=green checks=5 sha=24a76fd`(2026-10-14)였다. 래퍼 test 게이트는 `--exclude '**/acceptance/**'` 로 돌아서 이 task 의 red TC 가 래퍼를 red 로 만들지 않는다.
- A4: base 는 첫 판 실제 구현에 TASK-0a 2판 스텁이 얹힌 상태다. red 로 세는 것은 `AssertionError`·`expected … to …` 불일치뿐이다. `TypeError`·`ReferenceError`·`Failed to resolve import`·`Transform failed`·스텁이 던진 예외·시간 초과는 red 로 세지 않고 그 TC 를 고친다. 던질 수 있는 호출은 `settle` 로 감싸 값으로 비교하고 null 을 파고드는 곳은 `found` 가 먼저 단언한다. 스텁 컴포넌트는 빈 조각을 그려서 「없다」 단언이 저절로 통과하므로 있어야 하는 요소를 먼저 `found` 로 단언한다.
- A5: `typecheck`·`lint` 는 이 task 의 파일을 보지 않는다. 루트 `tsconfig.json` 은 `files: []` 에 패키지 넷과 `apps/web` 을 references 로 묶을 뿐이고 `apps/web/tsconfig.json` 의 `include` 는 `apps/web` 안쪽이다. `lint` 도 `apps/web` 안에서 돈다. 두 게이트를 green 으로 지키는 방법은 두 디렉터리 밖에 아무것도 만들지 않고 설정을 건드리지 않는 것뿐이다. 반대로 타입 오류는 게이트도 vitest 도 못 잡는다. `import type` 으로 가져온 이름과 인자 모양을 스텁 시그니처와 눈으로 맞춘다.
- A6: 테스트 이름은 `TC-open-to-unlock-NNN ` 으로 시작하고 뒤는 `context/TASK-0b.md` 2절 새 판 제목 줄을 그대로 쓴다. 제목 줄이 바뀐 TC 는 이름도 바꾼다(001·002·006·010·011·019·021·022·027·035). 한 TC 는 `it` 하나다. 042 만 `it` 셋((가)·(나)·(가)(나) 일치)이다. TC-ID 문자열은 `it` 이름 앞머리에만 쓰고 주석·지원 모듈·메시지·`describe` 이름에 쓰지 않는다. device_manual TC(028·029·030·032·034·039·056·057·064)의 ID 는 한 번도 나오면 안 된다. `it.skip`·`it.todo`·`it.only`·`describe.skip`·`test.fails` 를 쓰지 않는다.
- A7: 파일 머리는 환경을 직접 정한다. node 파일은 `// @vitest-environment node` 와 `process.env.TZ = "UTC"` 를 두고 jsdom 파일은 `// @vitest-environment jsdom` 과 classic JSX pragma 두 줄을 둔다. `vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없어 시험 파일마다 복사한다(본보기 N2). 세션을 고르는 파일은 `afterEach(resetSession)` 을 최상위에 둔다. 페이지류 렌더 파일은 판정 요약 3번대로 `vi.setConfig({ testTimeout: 60_000 })` 를 둔다.
- A8: UX Key 와 문구는 `brief.md` 5절에서 옮긴 상수와 먼저 견준다(V5). 키 대조는 `expectUxKeysMatchRegistry()` 가 하고 문구 대조는 화면 01·02 가 `expectMessagesMatchUxdr()`·`expectNoticeMessagesMatchUxdr()` 로 약관은 `expectTermsMessagesMatchUxdr()` 로 결제·계약은 `expectCheckoutMessagesMatchUxdr()`·`expectContractMessagesMatchUxdr()` 로 약관 기존 조항은 `expectLegalClauseMessagesMatchUxdr()` 로 한다. 대조 호출 바로 위에 `// V5 먼저 대조: uxkey: 레지스트리와 UXDR-0002·0003·0004 문구` 한 줄을 둬서 `rg` 결과에 잡히게 한다. 이 줄이 필요한 파일은 키·문구를 쓰는 TC 파일 전부다(3절 batch 표). 고치는 파일은 첫 판 주석 「V4 먼저 대조」 를 이 줄로 바꾼다. 건드리지 않는 `open-states.test.tsx` 는 첫 판 주석이 그대로 `uxkey:` 와 `UXDR-0002` 를 담아 `rg` 에 잡힌다.
- A9: 두 세션은 `sessions.ts` 의 `sessionP()`(소유자 쿠키 `own_<결과 아이디>` 와 시험 열쇠)와 `SESSION_O`(쿠키 없음)다. 페이지·opengraph 는 `next/headers` 대체를 `nextHeadersSessionModule` 로 걸고 `useSession` 으로 세션을 고른다. route handler 와 `openReport` 에는 `requestOf(세션, url, init)` 로 만든 `Request` 를 넘긴다. `getReportAccess()` 는 대체하지 않는다. 두 세션 TC 는 관측 결과 말고도 두 세션의 `report_area` HTML 이 같은지 `sameReportArea` 로 본다.
- A10: 이 task 는 새 화면을 띄우는 UI task 도 결함 수정 task 도 아니라서 컨테이너 대안 표와 근본 원인 표를 두지 않는다. Gate 1(모호성)은 영향 모듈이 파일 단위로 정해져 있고 V1~V5 가 명령과 단언으로 적혀 있어 통과다. 후보 단일성: 시험 대역(`sqliteD1`·`sqliteD1UpTo`·`tableColumns`)·페이지·진입점·지원 모듈 모두 후보가 하나뿐이다.
- A11: 환불 출력의 마지막 JSON 줄은 첫 판 해석을 그대로 쓴다. `JSON.parse` 가 되고 직렬화한 문자열에 사유 코드(`opened`·`window_expired`) 또는 한글 사유(`열람함`·`기간 지남`) 중 하나와 사람이 읽는 줄에 나온 `+09:00` 시각 문자열이 든다. 키 이름은 단언하지 않는다. 예외는 055 의 `ranAt` 이고 계획이 키 이름을 적었으므로 이름으로 읽는다.

## 2. 영향 파일

`IT/` 는 `integration_test/acceptance/open-to-unlock/` 이고 `WT/` 는 `test/acceptance/open-to-unlock/` 이다. 부모 디렉터리는 모두 이미 있다. 수정 파일은 Glob 으로 실재를 확인했고 신규 파일은 부모 디렉터리만 확인했다. 읽기 전용 파일은 시그니처와 머리 주석만 읽었다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `IT/support/ux-copy.ts` | 신규 | UXDR-0003·0004 문구 상수와 AC 옛 문구 두 목록과 결제·계약·약관 기존 조항 대조 함수 | read |
| `IT/support-ux-copy.test.ts` | 신규 | `env:` 확인 3개. 위 상수가 brief 5.8·5.9 표에 글자 그대로 있는지 본다 | read |
| `IT/support/ux-registry.ts` | 수정 | UX Key 48개와 UXDR-0002 새 문구와 화면 01~05 의 `registryKey` 와 대조 함수 | read |
| `IT/support-ux-registry.test.ts` | 수정 | `env:` 확인을 48개와 brief 5.7 표 기준으로 고친다 | read |
| `IT/support/paid-guard.ts` | 신규 | 이름표 가드 `expectLabelsFilled`·궁합 유료 항목 금지 목록 `paidForbidden`·`loadMatchPaidItems` 호출 감시 | read |
| `IT/support/two-sessions.ts` | 신규 | 세션 P·O 에서 페이지를 렌더해 HTML 둘을 돌려주는 도우미 | read |
| `IT/support/guarded-invoker.ts` | 수정 | 호출기에 세션을 더하고 `loadMatchPaidItems` 호출 수와 궁합 유료 항목 누출을 센다 | read |
| `IT/support/legal-checks.ts` | 신규 | 약관 페이지 전체를 보는 TC-062·063 의 문장 판정과 조항 제목 확인과 대조군 | read |
| `WT/support/widget-shared.ts` | 수정 | `ux-copy`·`paid-guard` 를 다시 내보낸다 | read |
| `IT/open-report-success.test.ts` | 수정 | 007 은 `paidItems: null` 기대를 더하고 009 는 기대 객체 두 곳을 고친다. 010 은 새 파일로 옮긴다 | read |
| `IT/open-two-sessions.test.ts` | 신규 | 010(두 세션 동시 열기)과 045(결제 기록 없는 세션 열기와 환불 거절) | read |
| `IT/open-report-failure.test.ts` | 수정 | 012·017 을 상품마다 돌고 궁합 유료 항목 금지 목록을 더한다 | read |
| `IT/report-view.test.ts` | 수정 | 004 에 세션 O 렌더의 목차 항목 비교를 더한다 | read |
| `IT/report-pages.test.ts` | 수정 | 001·002·011 을 두 세션으로 넓히고 046 을 더한다. 041 은 안 고친다 | read |
| `IT/match-paid-items.test.ts` | 신규 | 048 | read |
| `IT/guarded-routes.test.ts` | 수정 | 016·040 을 두 세션으로 넓히고 016 에 궁합 유료 항목 감시를 더한다 | read |
| `IT/refund-run.test.ts` | 수정 | 019·021·022 를 KST 날짜 단위로 다시 쓴다 | read |
| `IT/refund-inquiry.test.ts` | 수정 | 035 를 다시 쓴다 | read |
| `IT/refund-output.test.ts` | 수정 | 023 을 다시 쓴다 | read |
| `IT/backfill.test.ts` | 수정 | 024 의 옛 기간 표현 주석을 고친다 | read |
| `IT/unopened-rate.test.ts` | 수정 | 026 의 168시간 경계가 지표 경계임을 주석에 적는다 | read |
| `IT/refund-kst-window.test.ts` | 신규 | 044 | read |
| `IT/refund-ran-at.test.ts` | 신규 | 055 | read |
| `IT/refund-before-deploy.test.ts` | 신규 | 054 | read |
| `IT/consent-record.test.ts` | 신규 | 058 | read |
| `WT/report-area.test.tsx` | 수정 | 005·006 을 다시 쓴다 | read |
| `WT/anyone-notice.test.tsx` | 신규 | 047 | read |
| `WT/open-flow.test.tsx` | 수정 | 008·013 을 다시 쓴다 | read |
| `WT/open-match-paid.test.tsx` | 신규 | 049 | read |
| `WT/terms-section.test.tsx` | 수정 | 027 을 다시 쓴다 | read |
| `WT/legal-clause-sentence.test.tsx` | 신규 | 061 | read |
| `WT/refund-policy-page.test.tsx` | 신규 | 060·062 | read |
| `WT/terms-page.test.tsx` | 신규 | 063 | read |
| `WT/contract-screen.test.tsx` | 신규 | 052 | read |
| `WT/checkout-block.test.tsx` | 신규 | 051·059 | read |
| `WT/checkout-screen.test.tsx` | 신규 | 050·053 | read |
| `apps/web/components/open-step/messages.ts`<br>`apps/web/components/open-step/checkout-messages.ts`<br>`apps/web/components/open-step/legal-clause-messages.ts`<br>`apps/web/components/open-step/terms-messages.ts`<br>`apps/web/components/open-step/ux-key.ts` | 읽기 전용 | 문구 상수와 로캘 함수와 `uxKey` 의 시그니처. 스텁 칸은 `OPEN_STEP_MESSAGES_KO.anyoneOpensNotice`·`getMatchPaidItemsLabels`·`OPEN_STEP_CHECKOUT_MESSAGES_KO`·`OPEN_STEP_CONTRACT_MESSAGES_KO`·`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 가 빈 문자열이다 | read |
| `apps/web/components/open-step/CheckoutOpenStepBlock.tsx`<br>`apps/web/components/open-step/ContractDeliveryMethod.tsx`<br>`apps/web/components/open-step/OpenStepClauseSentence.tsx`<br>`apps/web/components/open-step/MatchPaidItemsView.tsx` | 읽기 전용 | props 모양. 지금은 모두 빈 조각을 그리는 스텁이다 | read |
| `apps/web/components/open-step/OpenStepReport.tsx`<br>`apps/web/components/open-step/OpenedReport.tsx`<br>`apps/web/components/open-step/ReportArea.tsx`<br>`apps/web/components/open-step/OpenStepTermsSection.tsx`<br>`apps/web/components/open-step/open-step-state.ts` | 읽기 전용 | 첫 판에서 구현된 컴포넌트의 props 와 리듀서 시그니처 | read |
| `apps/web/components/open-step/refund-policy-page.tsx`<br>`apps/web/components/open-step/__tests__/premium-screens.tsx` | 읽기 전용 | `refundPolicyPageElement`·`termsPageElement`·`checkoutScreenElement`·`contractScreenElement` 시험 진입점 | read |
| `apps/web/components/open-step/__tests__/premium-screens.test.ts`<br>`apps/web/server/purchases/__tests__/consent-record.test.ts` | 읽기 전용 | 진입점과 `payWithConsentChecked` 를 쓰는 법과 필요한 모듈 대체 본보기 | read |
| `apps/web/server/purchases/__tests__/consent-record.ts`<br>`apps/web/lib/__tests__/sqliteD1.ts` | 읽기 전용 | `payWithConsentChecked`·`sqliteD1`·`sqliteD1UpTo`·`tableColumns` | read |
| `apps/web/server/refund/decide-refund.ts`<br>`apps/web/server/refund/run-refund.ts`<br>`apps/web/server/refund/payment-canceller.ts`<br>`apps/web/server/time.ts` | 읽기 전용 | `refundWindowEndsAt`·`refundWindowLastSecond` 는 에포크를 돌려주는 스텁이고 `decideRefund` 는 168시간 기준 구현이다 | read |
| `apps/web/server/open-step/report-content.ts`<br>`apps/web/server/open-step/match-paid-items-source.ts`<br>`apps/web/server/open-step/report-view.ts`<br>`apps/web/server/open-step/open-report.ts`<br>`apps/web/server/open-step/report-access.ts`<br>`apps/web/server/open-step/backfill-opened-at.ts`<br>`apps/web/server/open-step/guarded-routes.ts` | 읽기 전용 | `loadMatchPaidItems` 는 늘 null 인 스텁이다. 나머지는 첫 판 구현이다 | read |
| `apps/web/server/purchases/purchase-store.ts`<br>`apps/web/server/purchases/memory-purchase-store.ts` | 읽기 전용 | `OPEN_STEP_PURCHASE_COLUMNS`·`PurchaseRecord` 와 메모리 저장소 | read |
| `apps/web/app/[locale]/result/[id]/page.tsx`<br>`apps/web/app/[locale]/match/[id]/page.tsx`<br>`apps/web/app/[locale]/legal/[slug]/page.tsx`<br>`apps/web/app/api/open-step/open/route.ts` | 읽기 전용 | 기본 export 이름과 `params` 모양 | read |
| `IT/support/*.ts` 중 위에 안 적힌 것<br>`WT/support/shared.ts` | 읽기 전용 | TASK-0d 지원 모듈의 export 와 사용법(A1 목록) | read |
| `vitest.config.ts`<br>`tsconfig.json`<br>`apps/web/tsconfig.json` | 읽기 전용 | 별칭 `@`→`apps/web` 와 A5 의 typecheck 범위 증거 | read |

**손대지 말 것**: `apps/web/**` 전부와 `packages/**` 와 `vitest.config.ts` 와 루트·`apps/web` 의 `package.json`·`pnpm-lock.yaml`·`tsconfig*.json` 과 `.github/**` 와 `ultra.config.json` 이다. TASK-0d 가 둔 지원 모듈과 `IT/env.test.ts`·`IT/support-*.test.ts`(`support-ux-registry.test.ts` 는 이 task 몫이라 예외)·`WT/env.test.tsx`·`WT/support/shared.ts` 도 그대로 둔다. 관측이 바뀌지 않은 TC 가 든 `IT/store-conditional-update.test.ts`(042)·`IT/refund-after-open.test.ts`(033)·`WT/open-states.test.tsx`(014·015)는 한 글자도 고치지 않는다. 같은 파일에 든 바뀌지 않은 TC 의 본문(003·018·020·025·031·036·037·038·041·043)도 다시 쓰지 않는다. `docs/**` 와 다른 TASK 의 `tasks/`·`impl/`·`context/` 도 건드리지 않는다.

## 3. Commit 로드맵

한 batch 는 한 커밋이다. 파일 5개 이하 200줄 안팎이고 줄 수는 시험을 포함한 바뀌는 줄의 예상치다. 줄이 넘으면 TC 하나를 다음 batch 로 넘긴다. 표의 `IT/`·`WT/` 는 2절과 같다.

**공통 검증(모든 batch)**
1. 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base 24a76fd` 의 마지막 줄이 `GATE_VERIFY_RESULT=green` 이다(판정 요약 9번의 직렬일 때만). 출력에 `--- format WARN` 줄이 있으면 이번 변경 밖 파일이 포맷으로 바뀐 것이니 그 파일을 커밋에서 뺀다. 두 디렉터리 밖에는 아무것도 만들지 않았으므로 typecheck·lint 는 자명하게 green 이다(A5).
2. batch 의 시험 파일마다 `corepack pnpm exec vitest run <경로>` 를 맨 명령으로 돌린다. TC 파일은 **exit 1 이 정상**이다(red-first). 종료 코드가 아니라 실패 목록을 읽는다. (a) 표에 「실패」 로 적힌 `it` 가 빠짐없이 FAIL 이다. (b) 사유 줄이 `AssertionError`·`expected … to …` 뿐이다. (c) A4 의 비어설션 사유(`TypeError`·스텁 예외·시간 초과·수집 오류)가 0 이다. (d) 표에 「통과」 로 적힌 `it` 가 PASS 이고 이전 batch 의 파일도 같은 결과다. `env:` 확인 파일은 exit 0 이 정상이다. 표의 예측과 다르면 이유를 6절에 적는다.
3. 실패 사유와 「이미 통과」 까닭은 batch 마다 6절에 TC 별로 한 줄씩 옮긴다(V2 의 TC 별 결과·사유 표 재료).
4. `Grep` 으로 batch 가 만든 파일에서 TC-ID 가 `it(` 이름 앞머리에만 있는지 본다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 새 문구 상수와 대조 함수 (예상 190줄 2파일) | `IT/support/ux-copy.ts`(신규) `IT/support-ux-copy.test.ts`(신규) | 선행 없음. `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/support-ux-copy.test.ts` → `env:` 3개 통과(exit 0). 3개는 (1) `UXDR_0003` 칸이 brief 5.8 표에 글자 그대로 있다 (2) `UXDR_0004` 다섯 칸이 5.9 표의 「고친 문장」 칸과 「두 페이지의 168시간 표현」 행에 있다 (3) 옛 문구 세 개와 옛 문장 다섯 개가 5.8·5.9 표에 있다. 대조 함수 다섯이 base 에서 `AssertionError` 로 실패하는지 임시 `it` 로 보고 지운다 |
| 2 | UX Key 레지스트리 48개와 UXDR-0002 새 문구 (예상 170줄 2파일) | `IT/support/ux-registry.ts`(수정) `IT/support-ux-registry.test.ts`(수정) | 선행 batch 1. `... support-ux-registry.test.ts` → `env:` 3개 통과. 3개는 (1) 키 48개가 brief 의 `uxkey:` 줄과 순서까지 같다 (2) 목차 머리말이 5.1 에 있고 문구 여섯 칸이 5.7 표에 있다 (3) 약관 네 칸이 5.7 표에 있다. 이어 `corepack pnpm exec vitest run test/acceptance/open-to-unlock/open-states.test.tsx` → 014·015 통과(red 에서 돌아온다). 200줄을 넘으면 약관·결제·계약 대조를 `ux-copy.ts` 로 옮긴다 |
| 3 | 열어보기 서비스 성공 경로와 두 세션 열기 (예상 200줄 2파일) | `IT/open-report-success.test.ts`(수정) `IT/open-two-sessions.test.ts`(신규) | 선행 batch 2. `... open-report-success.test.ts` → 007·009 통과(exit 0). `... open-two-sessions.test.ts` → 010 통과 045 실패(match-deep 응답의 `paidItems` 가 픽스처와 다르다). 010 은 파일 옮김뿐 아니라 두 세션 `Request` 로 route `POST` 를 동시에 보내는 관측을 더한다. 200줄을 넘으면 045 를 batch 4 로 넘긴다 |
| 4 | 열어보기 서비스 실패 경로와 이름표 가드 (예상 140줄 2파일) | `IT/open-report-failure.test.ts`(수정) `IT/support/paid-guard.ts`(신규) | 선행 batch 2. `... open-report-failure.test.ts` → 012·017 실패(`expectLabelsFilled`). 가드를 맨 앞에 두므로 지금 구현이 통과시키는 luck-deep 쪽 단언이 사유를 가리지 않는다 |
| 5 | 목차 표시 판정과 세션 렌더 도우미 (예상 150줄 2파일) | `IT/report-view.test.ts`(수정) `IT/support/two-sessions.ts`(신규) | 선행 batch 2. `... report-view.test.ts` → 003·004 통과(exit 0). 004 가 통과하는 까닭(접근 규칙이 브라우저를 가르지 않음)을 6절에 적는다 |
| 6 | 결과·궁합 페이지 열기 전과 연 뒤 (예상 200줄 1파일) | `IT/report-pages.test.ts`(수정) | 선행 batch 2·5. `... report-pages.test.ts` → 001·002·011·046 실패 041 통과. 041 본문은 안 고친다. 200줄을 넘으면 046 을 batch 7 로 넘긴다 |
| 7 | 궁합 유료 항목 열기 전과 연 뒤 (예상 160줄 1파일) | `IT/match-paid-items.test.ts`(신규) | 선행 batch 2·4·5. `... match-paid-items.test.ts` → 048 실패(이름표 가드) |
| 8 | 보호 경로 렌더 두 세션 (예상 170줄 2파일) | `IT/guarded-routes.test.ts`(수정) `IT/support/guarded-invoker.ts`(수정) | 선행 batch 2·4·5. `... guarded-routes.test.ts` → 016 실패 040 통과. 040 은 측정 줄 `새는 경로 수: 0 / 전체 32` 를 단언 앞에서 출력한다. 대조군(연 상태 두 세션)을 맨 앞에 단언한다 |
| 9 | 환불 판정을 KST 날짜 단위로 고침 (예상 150줄 5파일) | `IT/refund-run.test.ts`(수정) `IT/refund-inquiry.test.ts`(수정) `IT/refund-output.test.ts`(수정) `IT/backfill.test.ts`(수정) `IT/unopened-rate.test.ts`(수정) | 선행 없음. `... refund-run.test.ts` → 018·019·020 통과 021·022 실패. `... refund-inquiry.test.ts` → 035 실패 036·037·038·043 통과. `... refund-output.test.ts` → 023 실패. `... backfill.test.ts` → 024 통과. `... unopened-rate.test.ts` → 025·026·031 통과. `REFUND_WINDOW_MS` import 와 단언 줄을 지운다 |
| 10 | KST 날짜 단위 기간의 시간대 무관성과 실행 시각 첫 줄 (예상 190줄 2파일) | `IT/refund-kst-window.test.ts`(신규) `IT/refund-ran-at.test.ts`(신규) | 선행 없음. `... refund-kst-window.test.ts` → 044 실패. `... refund-ran-at.test.ts` → 055 실패 |
| 11 | 약관 배포와 열어보기 배포 사이 문의, 체크 시각 기록 (예상 190줄 2파일) | `IT/refund-before-deploy.test.ts`(신규) `IT/consent-record.test.ts`(신규) | 선행 없음. `... refund-before-deploy.test.ts` → 054 실패(`refundWindowEndsAt` 전제). `... consent-record.test.ts` → 058 통과(exit 0) |
| 12 | 위젯 목차·안내 문구·누구나 열기 고지 (예상 190줄 3파일) | `WT/report-area.test.tsx`(수정) `WT/anyone-notice.test.tsx`(신규) `WT/support/widget-shared.ts`(수정) | 선행 batch 2·4. `corepack pnpm exec vitest run test/acceptance/open-to-unlock/report-area.test.tsx` → 005·006 실패. `... anyone-notice.test.tsx` → 047 실패 |
| 13 | 위젯 열기 흐름과 궁합 유료 항목 동시 표시 (예상 190줄 2파일) | `WT/open-flow.test.tsx`(수정) `WT/open-match-paid.test.tsx`(신규) | 선행 batch 2·4·12. `... open-flow.test.tsx` → 008·013 실패. `... open-match-paid.test.tsx` → 049 실패. 안 고친 `... open-states.test.tsx` → 014·015 통과를 다시 확인한다 |
| 14 | 위젯 약관 절과 기존 조항 문장 (예상 130줄 2파일) | `WT/terms-section.test.tsx`(수정) `WT/legal-clause-sentence.test.tsx`(신규) | 선행 batch 1·2·12. `... terms-section.test.tsx` → 027 실패. `... legal-clause-sentence.test.tsx` → 061 실패 |
| 15 | 위젯 환불 정책 페이지 전체 (예상 180줄 2파일) | `WT/refund-policy-page.test.tsx`(신규) `IT/support/legal-checks.ts`(신규) | 선행 batch 1·2·12. `... refund-policy-page.test.tsx` → 060·062 실패. 판정 함수가 옛 문장을 덧붙인 렌더에서 실패하는 대조(062)를 상수 대조 바로 뒤에 먼저 단언한다. 지금 페이지를 렌더해 읽은 Hold 조각 목록을 6절에 옮긴다(판정 요약 6번) |
| 16 | 위젯 이용약관 페이지와 계약 내용 화면 (예상 160줄 2파일) | `WT/terms-page.test.tsx`(신규) `WT/contract-screen.test.tsx`(신규) | 선행 batch 1·2·15. `... terms-page.test.tsx` → 063 실패. `... contract-screen.test.tsx` → 052 실패 |
| 17 | 위젯 결제 화면과 최종 확인 (예상 200줄 2파일) | `WT/checkout-block.test.tsx`(신규) `WT/checkout-screen.test.tsx`(신규) | 선행 batch 1·2·12. `... checkout-block.test.tsx` → 051·059 실패. `... checkout-screen.test.tsx` → 050·053 실패. 이어 최종 확인을 한다. (1) `corepack pnpm test test/acceptance integration_test/acceptance` 맨 명령으로 전체를 돌려 `it` 32개 FAIL·모든 이름이 TC-ID 로 시작·수집 오류 0·시간 초과 0·사유 전부 assertion 임을 본다. 예상 요약은 `Test Files 22 failed \| 22 passed (44)` 와 `Tests 32 failed \| 169 passed (201)` 이고 다르면 이유를 6절에 적는다. (2) V1: 4절 방법으로 TC-ID 55개 집합을 대조하고 device_manual 9개가 0건인지 본다. (3) `skip`·`todo`·`only`·`fails` 검색이 0건이다. (4) V5: `uxkey:\|UXDR-000[234]` 검색 결과를 6절에 싣고 키·문구를 쓰는 TC 파일마다 한 줄 이상 잡히는지 본다. (5) 래퍼 한 번. (6) 마지막 커밋 뒤 V5 의 `git diff --name-only 24a76fd` 와 `git status --short` 를 본다 |

이 task 의 산출물이 곧 테스트라서 TC batch 는 모두 테스트 파일을 포함한다. 지원 모듈만 있는 batch 는 없다. `env:` 시험이 따로 있는 지원 모듈은 `ux-copy`·`ux-registry` 둘이다. 나머지(`paid-guard`·`two-sessions`·`guarded-invoker`·`legal-checks`)는 같은 batch 의 TC 파일이 처음 실행한다.

## 4. 검증 매핑

마지막 칸은 `tasks/TASK-0b.md` 4절의 V 문구 전문이다. 문체 훅이 막는 연결어미 뒤 쉼표(V1 의 「있고」 뒤와 V2 의 「실패하고」 「실패하며」 뒤)만 뺐다. 표 안 파이프는 `\|` 로 적었다. V2·V3 은 환경이 둘(node·jsdom)이라 게이트 행을 둘로 나눴다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 17 | static | 마지막 batch 에서 `Grep` 도구로 `TC-open-to-unlock-[0-9]{3}` 를 `-o` 모드로 두 디렉터리에 한 번씩 부르고(원 명령의 파이프는 허용 명령 밖이라 같은 정규식을 도구로 읽는다) 합집합이 아래 TC 배정표의 55개와 정확히 같은지 본다. 이어 `Grep` 으로 `it(` 줄 이름이 TC-ID 로 시작하는지 보고 위젯 TC 18개는 `test/acceptance/` 에 통합 TC 37개는 `integration_test/acceptance/` 에 있는지 본다. device_manual 9개 ID 가 0건인지도 본다 | `rg -o --no-filename "TC-open-to-unlock-[0-9]{3}" test/acceptance/open-to-unlock integration_test/acceptance/open-to-unlock \| sort -u` 출력이 frontmatter `authors` 의 55개 ID 와 정확히 같다(빠짐 0, 남는 것 0). 각 ID 는 `it`/`test` 이름 문자열 앞머리에 있고 widget TC 는 `test/acceptance/`, integration TC 는 `integration_test/acceptance/` 에 있다(테스트 계획 2·3절의 oracle 과 같다). |
| V2 | 3~11 | integration | 통합 TC 37개 가운데 batch 3~11 에서 쓰거나 고치는 것을 파일 단위로 돌려 지금 구현 위의 결과를 본다. 새 TC 6개(044·045·046·048·054·055)는 실패하고 058 은 통과한다. 바뀐 TC 가운데 실패 예측은 001·002·011·012·016·017·021·022·023·035 이고 통과 예측은 004·007·010·019·024·026·040 이다. 사유는 assertion 뿐이어야 한다. 전체 실행은 batch 17 에서 한다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 브랜치에서 돌리면 모듈 import·수집·변환 오류가 0건이다. 새 TC 18개는 TC-open-to-unlock-058 을 빼고 모두 실패하고 관측이 바뀐 TC 가운데 새 관측(누구나 열기 고지, 새 안내 문구, 궁합 유료 항목, KST 날짜 단위 기간, `실행 시각` 첫 줄, 새 약관 문구)을 단언하는 것은 실패하며 실패 사유가 모두 assertion 실패(`AssertionError`·`expect` 불일치)다. TC-open-to-unlock-058 과 관측이 바뀌었는데 통과하는 TC 는 지금 main 이 이미 그 관측을 만족하는 까닭(예: 접근 규칙이 브라우저를 가르지 않음, 체크 시각 기록 무변경)을 TC 마다 적는다. vitest 요약과 TC 별 결과·사유 표가 PR 본문에 있다. |
| V2 | 12~17 | widget | 위젯 TC 18개 가운데 batch 12~17 에서 쓰거나 고치는 것을 같은 방식으로 본다. 새 위젯 TC 11개(047·049·050·051·052·053·059·060·061·062·063)는 모두 실패하고 바뀐 위젯 TC(005·006·008·013·027)도 모두 실패한다. 전체 실행과 TC 별 결과·사유 표 완성은 batch 17 에서 한다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 브랜치에서 돌리면 모듈 import·수집·변환 오류가 0건이다. 새 TC 18개는 TC-open-to-unlock-058 을 빼고 모두 실패하고 관측이 바뀐 TC 가운데 새 관측(누구나 열기 고지, 새 안내 문구, 궁합 유료 항목, KST 날짜 단위 기간, `실행 시각` 첫 줄, 새 약관 문구)을 단언하는 것은 실패하며 실패 사유가 모두 assertion 실패(`AssertionError`·`expect` 불일치)다. TC-open-to-unlock-058 과 관측이 바뀌었는데 통과하는 TC 는 지금 main 이 이미 그 관측을 만족하는 까닭(예: 접근 규칙이 브라우저를 가르지 않음, 체크 시각 기록 무변경)을 TC 마다 적는다. vitest 요약과 TC 별 결과·사유 표가 PR 본문에 있다. |
| V3 | 2·3·5·6·9·17 | integration | 통합 TC 13개(003·009·018·020·025·031·033·036·037·038·041·042·043)가 이 PR 뒤에도 통과한다. 이 PR 전 열은 4절 TC 배정표의 「이 PR 전」 칸이고 009 만 base 에서 red 였다. 009 는 batch 3 에서 기대 객체를 고쳐 돌아온다. 나머지 12개는 batch 마다 같은 파일의 결과로 다시 확인하고 batch 17 의 전체 실행에서 한 번 더 본다 | 같은 명령에서 2절 "건드리면 회귀 나는 것" 의 15개 TC 가 통과한다. 이 PR 전 main 결과와 견준 표가 PR 본문에 있다. |
| V3 | 2·13·17 | widget | 위젯 TC 2개(014·015)가 이 PR 뒤에도 통과한다. 둘은 base 에서 red 였고 batch 2 의 대조 함수 뜻 변경으로 돌아온다. 파일은 안 고친다 | 같은 명령에서 2절 "건드리면 회귀 나는 것" 의 15개 TC 가 통과한다. 이 PR 전 main 결과와 견준 표가 PR 본문에 있다. |
| V4 | 1~17 | static | 매 batch 래퍼를 돌린다(install·test·typecheck·lint·build 다섯이 모두 ok. base 에서 먼저 green 확인). 래퍼의 test 게이트는 `--exclude '**/acceptance/**'` 로 돌고 새 경로 둘은 모두 그 글롭에 든다. 실행 파일 목록 부분은 판정 요약 8번대로 오케스트레이터 확인이 남는다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령) 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다. |
| V5 | 1·2 | static | `ux-copy.ts`·`ux-registry.ts` 의 상수와 대조 함수와 `env:` 시험을 만든다. 상수가 brief 5.1~5.9 표와 글자 그대로 같은지는 `env:` 6개가 본다 | UX Key 상수와 brief.md 5절 레지스트리 Key(`uxkey:` 를 뗀 값), `OPEN_STEP_MESSAGES_KO`·`OPEN_STEP_TERMS_MESSAGES_KO`·`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO`·`OPEN_STEP_CHECKOUT_MESSAGES_KO`·`OPEN_STEP_CONTRACT_MESSAGES_KO` 각 칸과 UXDR-0002·0003·0004 2절 문구, `OPEN_STEP_RETIRED_PHRASES_KO`·`OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 와 AC 문장을 먼저 대조하는 단언이 해당 TC 파일마다 있다(`rg -n "uxkey:\|UXDR-000[234]" test/acceptance integration_test/acceptance` 결과를 PR 본문에 싣는다). `git diff --name-only main` 이 `test/acceptance/**`·`integration_test/acceptance/**` 밖의 경로를 담지 않는다. |
| V5 | 3·5·6·7·12~17 | static | 키·문구를 쓰는 TC 파일마다 키 대조를 맨 앞에 부르고 문구를 쓰기 전에 해당 문구 대조 함수를 부른다. 파일마다 대조 호출 위에 A8 의 `// V5 먼저 대조` 줄을 둔다. batch 17 에서 `Grep` 으로 `uxkey:\|UXDR-000[234]` 를 두 디렉터리에 부르고 TC 파일마다 한 줄 이상 잡히는지 6절에 싣는다. 마지막 batch 커밋 뒤 `git diff --name-only 24a76fd`(판정 요약 1번 해석)가 `test/acceptance/` 또는 `integration_test/acceptance/` 로 시작하는 줄과 이 구현 문서 한 줄뿐인지 보고 `git status --short` 에 두 경로 밖의 미추적 파일이 없는지도 본다 | UX Key 상수와 brief.md 5절 레지스트리 Key(`uxkey:` 를 뗀 값), `OPEN_STEP_MESSAGES_KO`·`OPEN_STEP_TERMS_MESSAGES_KO`·`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO`·`OPEN_STEP_CHECKOUT_MESSAGES_KO`·`OPEN_STEP_CONTRACT_MESSAGES_KO` 각 칸과 UXDR-0002·0003·0004 2절 문구, `OPEN_STEP_RETIRED_PHRASES_KO`·`OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 와 AC 문장을 먼저 대조하는 단언이 해당 TC 파일마다 있다(`rg -n "uxkey:\|UXDR-000[234]" test/acceptance integration_test/acceptance` 결과를 PR 본문에 싣는다). `git diff --name-only main` 이 `test/acceptance/**`·`integration_test/acceptance/**` 밖의 경로를 담지 않는다. |

### TC 배정표 (V1·V2·V3 대조표이자 워커의 작업 목록)

층은 테스트 계획 새 판 2절의 oracle 그대로다. 분류는 「새」(이번 판이 더한 TC)·「바뀜」(관측이 바뀌어 다시 쓰는 TC)·「불변」(본문을 안 건드리는 TC)이다. 「이 PR 전」 은 base `24a76fd` 에서 쟀다(새 TC 는 파일이 없다). 「이 PR 뒤」 는 지금 구현 위의 예측이고 red 는 첫 실패 단언을 적고 green 은 통과하는 까닭을 적는다. 단언 순서는 N4 의 규칙을 따른다.

| TC | 파일 | 층 | Batch | 분류 | 이 PR 전 | 이 PR 뒤 (지금 구현 위) |
|---|---|---|---|---|---|---|
| 001 | `IT/report-pages.test.ts` | integration | 6 | 바뀜 | red (시간 초과 5092ms) | red · `expectNoticeMessagesMatchUxdr` 에서 `anyoneOpensNotice` 가 빈 문자열 |
| 002 | `IT/report-pages.test.ts` | integration | 6 | 바뀜 | green | red · 같은 대조 |
| 003 | `IT/report-view.test.ts` | integration | 5 | 불변 | green | green |
| 004 | `IT/report-view.test.ts` | integration | 5 | 바뀜 | green | green · 접근 규칙이 브라우저를 가르지 않아 세션 O 렌더도 같은 목차를 낸다 |
| 005 | `WT/report-area.test.tsx` | widget | 12 | 바뀜 | red (칸 집합 대조) | red · `expectLabelsFilled` 에서 이름표 네 칸이 빈 문자열 |
| 006 | `WT/report-area.test.tsx` | widget | 12 | 바뀜 | red (같은 사유) | red · `notice` 가 UXDR-0002 새 문구와 다르다 |
| 007 | `IT/open-report-success.test.ts` | integration | 3 | 바뀜 | red (`paidItems` 칸) | green · 지금 구현이 이미 luck-deep 에서 `paidItems: null` 을 낸다 |
| 008 | `WT/open-flow.test.tsx` | widget | 13 | 바뀜 | red (칸 집합 대조) | red · `notice` 대조 |
| 009 | `IT/open-report-success.test.ts` | integration | 3 | 불변 | red (`paidItems` 칸) | green · 기대 객체 두 곳에 `paidItems: null` 한 칸을 더한다 |
| 010 | `IT/open-two-sessions.test.ts` | integration | 3 | 바뀜 | red (`paidItems` 칸) | green · 접근 규칙이 브라우저를 가르지 않아 P·O 요청이 모두 200 이다 |
| 011 | `IT/report-pages.test.ts` | integration | 6 | 바뀜 | red (칸 집합 대조) | red · `notice` 대조 |
| 012 | `IT/open-report-failure.test.ts` | integration | 4 | 바뀜 | green | red · `expectLabelsFilled` |
| 013 | `WT/open-flow.test.tsx` | widget | 13 | 바뀜 | red (칸 집합 대조) | red · `notice` 대조 |
| 014 | `WT/open-states.test.tsx` | widget | 2·13 | 불변 | red (칸 집합 대조) | green · 대조 함수가 다섯 칸만 견준다. 파일은 안 고친다 |
| 015 | `WT/open-states.test.tsx` | widget | 2·13 | 불변 | red (칸 집합 대조) | green · 같은 사유 |
| 016 | `IT/guarded-routes.test.ts` | integration | 8 | 바뀜 | red (전체 실행에서 시간 초과 5707ms. 혼자 돌리면 green) | red · `expectLabelsFilled` |
| 017 | `IT/open-report-failure.test.ts` | integration | 4 | 바뀜 | green | red · `expectLabelsFilled` |
| 018 | `IT/refund-run.test.ts` | integration | 9 | 불변 | green | green |
| 019 | `IT/refund-run.test.ts` | integration | 9 | 바뀜 | green | green · 4일 뒤 문의는 168시간 기준으로도 기간 안이고 `문의 접수 시각` 출력 줄도 이미 있다 |
| 020 | `IT/refund-run.test.ts` | integration | 9 | 불변 | green | green |
| 021 | `IT/refund-run.test.ts` | integration | 9 | 바뀜 | green | red · 구매 A 의 문의가 결제 확인 168시간을 넘어 `outcome` 이 `rejected` |
| 022 | `IT/refund-run.test.ts` | integration | 9 | 바뀜 | green | red · `decision.windowEndsAt` 이 168시간 경계이고 `windowLastSecond` 가 없다 |
| 023 | `IT/refund-output.test.ts` | integration | 9 | 바뀜 | green | red · 첫 줄이 `실행 시각:` 이 아니다 |
| 024 | `IT/backfill.test.ts` | integration | 9 | 바뀜 | green | green · 주석만 고친다. 관측(채우기 뒤 거절)은 지금 구현이 이미 낸다 |
| 025 | `IT/unopened-rate.test.ts` | integration | 9 | 불변 | green | green |
| 026 | `IT/unopened-rate.test.ts` | integration | 9 | 바뀜 | green | green · 주석만 고친다. 168시간은 지표 경계로 그대로다 |
| 027 | `WT/terms-section.test.tsx` | widget | 14 | 바뀜 | green | red · `expectTermsMessagesMatchUxdr` 에서 옛 약관 문구 |
| 031 | `IT/unopened-rate.test.ts` | integration | 9 | 불변 | green | green |
| 033 | `IT/refund-after-open.test.ts` | integration | 이 PR 에서 안 고침 | 불변 | green | green |
| 035 | `IT/refund-inquiry.test.ts` | integration | 9 | 바뀜 | green | red · 문의가 결제 확인 168시간을 넘어 `rejected` |
| 036 | `IT/refund-inquiry.test.ts` | integration | 9 | 불변 | green | green |
| 037 | `IT/refund-inquiry.test.ts` | integration | 9 | 불변 | green | green |
| 038 | `IT/refund-inquiry.test.ts` | integration | 9 | 불변 | green | green |
| 040 | `IT/guarded-routes.test.ts` | integration | 8 | 바뀜 | green (`새는 경로 수: 0 / 전체 16`) | green · 접근 규칙이 브라우저를 가르지 않는다. 전체는 32 가 된다 |
| 041 | `IT/report-pages.test.ts` | integration | 6 | 불변 | green | green |
| 042 | `IT/store-conditional-update.test.ts` | integration | 이 PR 에서 안 고침 | 불변 | green (`it` 셋) | green |
| 043 | `IT/refund-inquiry.test.ts` | integration | 9 | 불변 | green | green |
| 044 | `IT/refund-kst-window.test.ts` | integration | 10 | 새 | 파일 없음 | red · 구매 X 가 `refunded` 여야 하는데 지금은 `rejected` |
| 045 | `IT/open-two-sessions.test.ts` | integration | 3 | 새 | 파일 없음 | red · match-deep 응답 `paidItems` 가 픽스처여야 하는데 null |
| 046 | `IT/report-pages.test.ts` | integration | 6 | 새 | 파일 없음 | red · `anyoneOpensNotice` 대조 |
| 047 | `WT/anyone-notice.test.tsx` | widget | 12 | 새 | 파일 없음 | red · `anyoneOpensNotice` 대조 |
| 048 | `IT/match-paid-items.test.ts` | integration | 7 | 새 | 파일 없음 | red · `expectLabelsFilled` |
| 049 | `WT/open-match-paid.test.tsx` | widget | 13 | 새 | 파일 없음 | red · `expectLabelsFilled` |
| 050 | `WT/checkout-screen.test.tsx` | widget | 17 | 새 | 파일 없음 | red · `OPEN_STEP_CHECKOUT_MESSAGES_KO` 다섯 칸이 빈 문자열 |
| 051 | `WT/checkout-block.test.tsx` | widget | 17 | 새 | 파일 없음 | red · 같은 대조 |
| 052 | `WT/contract-screen.test.tsx` | widget | 16 | 새 | 파일 없음 | red · `OPEN_STEP_CONTRACT_MESSAGES_KO.deliveryMethod` 가 빈 문자열 |
| 053 | `WT/checkout-screen.test.tsx` | widget | 17 | 새 | 파일 없음 | red · 결제 화면 누구나 열기 고지 대조 |
| 054 | `IT/refund-before-deploy.test.ts` | integration | 11 | 새 | 파일 없음 | red · 전제 「문의가 `refundWindowEndsAt` 보다 앞」 이 에포크 스텁 때문에 거짓 |
| 055 | `IT/refund-ran-at.test.ts` | integration | 10 | 새 | 파일 없음 | red · 출력 첫 줄이 `실행 시각:` 이 아니다 |
| 058 | `IT/consent-record.test.ts` | integration | 11 | 새 | 파일 없음 | green · 체크 시각 기록 경로와 이관 칸 구성이 이미 목표 모양이다 |
| 059 | `WT/checkout-block.test.tsx` | widget | 17 | 새 | 파일 없음 | red · 스텁이 빈 조각이라 대조군 `consent_checkbox` 가 없다 |
| 060 | `WT/refund-policy-page.test.tsx` | widget | 15 | 새 | 파일 없음 | red · `OPEN_STEP_TERMS_MESSAGES_KO` 가 옛 약관 문구 |
| 061 | `WT/legal-clause-sentence.test.tsx` | widget | 14 | 새 | 파일 없음 | red · `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 다섯 칸이 빈 문자열 |
| 062 | `WT/refund-policy-page.test.tsx` | widget | 15 | 새 | 파일 없음 | red · 061 과 같은 상수 대조 |
| 063 | `WT/terms-page.test.tsx` | widget | 16 | 새 | 파일 없음 | red · 061 과 같은 상수 대조 |

55개 ID 는 001~027 스물일곱 개와 031·033·035·036·037·038·040~055·058~063 이다. 이 집합에서 028·029·030·032·034·039·056·057·064(device_manual)는 빠져 있고 코드에 나와서도 안 된다. 바뀜 22개는 001·002·004·005·006·007·008·010·011·012·013·016·017·019·021·022·023·024·026·027·035·040 이고 불변 15개는 003·009·014·015·018·020·025·031·033·036·037·038·041·042·043 이다.

## 5. 리스크·트레이드오프

- 리스크: base 가 첫 판 실제 구현이라 새 TC 가 우연히 통과할 수 있다. 4절 표가 TC 마다 첫 실패 단언과 통과하는 까닭을 적었지만 구현을 읽지 않고 세운 예측이다.
- 대응: 워커는 batch 마다 실제 결과를 6절에 옮긴다. 예측보다 더 많이 통과하는 TC 는 대조군을 먼저 단언해 assertion 으로 실패시킨다(task Notes). 관측을 계획보다 약하게 바꾸지 않는다.
- 리스크: 페이지·결제 화면·약관 페이지를 vitest 에서 도는 환경이 불확실하다. 결제 폼은 라우터 훅과 서버 액션 모듈을 불러서 서버 렌더에 그대로 올릴 수 없다(`premium-screens.test.ts` 머리 주석).
- 대응: 같은 시험이 쓰는 대체(`next/navigation`의 `useSearchParams`·`@/app/actions` 의 `confirmPayment`·`next/headers` 의 `headers`)를 루트 시험에서는 `@/node_modules/next/<이름>.js` 실제 경로로 건다(`page-env.ts` 머리 주석의 방식). 던짐 사유는 `settle` 로 읽고 대체를 더한다. `OPEN_STEP_GUARDED_ROUTES` 에서 경로를 빼거나 관측을 약하게 바꾸는 쪽으로는 풀지 않는다. 끝내 안 서면 blocked 로 보고한다.
- 리스크: 약관 페이지는 「바뀌기 전 판」 영역에 옛 다섯 문장을 그대로 그린다(`context/TASK-0a.md` 4.2 표). TC-062·063 은 페이지 전체 텍스트를 보므로 구현 뒤에도 red 일 수 있고 Hold 문장도 `LEGAL_TIMING_PATTERNS` 에 걸린다.
- 대응: 판정 요약 6번의 예외 목록으로 Hold 만 제외한다. 「바뀌기 전 판」 영역을 빼고 읽지 않는다. 미결 사안 1행이 상류 확정을 기다린다.
- 리스크: 한 파일 안 `vi.mock` 이 파일 전체에 걸려서 대체를 쓰는 TC 와 실제 구현을 쓰는 TC 를 한 파일에 둘 수 없다.
- 대응: 010 을 새 파일로 옮기고 045 와 묶었다(판정 요약 4번). 다른 파일은 한 파일 안 TC 가 모두 같은 쪽을 쓴다. `report-pages.test.ts` 는 041 이 실제 접근 구현으로 바뀌어도 같은 결과를 낸다(접근 규칙이 브라우저를 가르지 않는다).
- 리스크: 대조 함수의 뜻을 바꾸면(`expectMessagesMatchUxdr` 가 다섯 칸) 이름만 보는 사람이 전체 대조로 오해한다.
- 대응: `ux-registry.ts` 머리 주석과 함수 주석에 칸 목록과 바꾼 이유를 적는다. 바뀐 칸은 `expectNoticeMessagesMatchUxdr` 가 맡고 관측이 바뀐 TC 가 둘 다 부른다.
- 리스크: 페이지류 렌더 파일이 늘어 CIC-0002 한 job 의 실행 시간이 길어진다. 파일마다 첫 페이지 import 가 4~6초 걸린다(base 측정).
- 대응: vitest 는 파일을 병렬로 돌리므로 파일을 합치지 않고 나눠 둔다. 시간 초과는 60초로 둔다.
- 리스크: 타입 검사 사각(A5)이다. 잘못된 인자 모양이나 없는 export 를 쓰면 실행 때 TypeError 로 드러난다.
- 대응: batch 시작 때 스텁 시그니처를 다시 열어 본다. 시험 파일은 실제 export 이름만 쓴다. 비어설션 사유가 나오면 A4 에 따라 고친다.
- 리스크: TC-014 의 가짜 타이머는 첫 판 리뷰에서 `waitFor` 와 엉키는 문제를 한 번 고친 파일이다(첫 판 구현 문서 6절 batch 20 행, git 기록).
- 대응: 이 PR 은 `open-states.test.tsx` 를 한 글자도 안 건드린다. 대조 함수 뜻만 바뀌므로 batch 2 와 13 에서 통과만 확인한다.
- 리스크: 스텁이 우연히 통과시키는 단언(스텁 컴포넌트의 빈 조각 위 「없다」 단언)이 있다.
- 대응: 있어야 하는 요소를 먼저 `found` 로 단언한다(A4). TC-059 의 대조군 `consent_checkbox` 가 그 예다.
- 리스크: 주석·이름에 device_manual TC 의 ID 나 계획에 없는 ID 가 들어가 V1 이 깨진다.
- 대응: A6 규칙과 batch 17 의 V1 대조가 막는다.
- graphify skip 사유: 변경이 테스트 신규 파일과 테스트 지원 모듈뿐이다(apps/web 의 공용 심볼 수정 없음). 이 세션은 graphify MCP 연결이 끊겨 있었다. 대신 `Grep` 으로 고치는 지원 모듈 3개의 caller 를 셌다. `ux-registry.ts` 는 직접 import 하는 시험 파일 2개(`report-pages.test.ts`·`support-ux-registry.test.ts`)와 `widget-shared.ts` 를 거쳐 쓰는 위젯 시험 4개(`report-area`·`open-flow`·`open-states`·`terms-section`)로 7곳이다. `guarded-invoker.ts` 는 `guarded-routes.test.ts` 1곳이고 `widget-shared.ts` 는 위젯 시험 4곳이다. 모두 이 task 의 시험 파일이다.
- 호환 전략(caller 가 5를 넘는 `ux-registry.ts`): 기존 export 이름(`UXDR_0002`·`registryKey`·`expectUxKeysMatchRegistry`·`expectMessagesMatchUxdr`·`expectTermsMessagesMatchUxdr`·`UX_KEY_REGISTRY`)을 그대로 두고 새 이름만 더한다. 이 파일을 먼저 고치는 batch 2 가 모든 caller batch 의 선행이다. 뜻이 바뀌는 함수는 `expectMessagesMatchUxdr` 하나이고 바뀐 뜻은 판정 요약 2번과 5절 위쪽 위험 항목에 적었다. caller 가 이를 쓰는 시험 중 본문을 안 고치는 것은 014·015 둘이고 둘 다 통과로 돌아온다. caller 0 대조군은 해당 없다(호출되는 것을 위 목록으로 확인했다).
- `verify_gate_mapping.py` 결과: `python3 ~/.ai-config/scripts/verify_gate_mapping.py open-to-unlock TASK-0b` 를 이 문서를 쓴 직후 돌렸다. 결과는 아래 줄에 적었다.

verify_gate_mapping 실행 결과: `GATE_MAPPING=skipped tasks=0 fail=0 warn=0 skipped_format=1 scope=assignment-only`. 형식 밖 사유는 「검증 기준」에서 V{n} 항목을 못 읽음이다. task 의 V 줄이 `V1 [static]:` 꼴이라 스크립트의 V 항목 정규식이 읽지 못한다(첫 판과 같은 사유). 판정을 안 한 것이므로 통과로 세지 않고 손으로 확인했다. 4절 표에 V1~V5 가 모두 있다. 게이트 칸 값은 V1·V4·V5 가 `static` 이고 V2·V3 이 `integration` 과 `widget` 두 행씩이다. 다섯 값 밖의 표기와 `out-of-scope`·수동·눈으로 확인 같은 값은 없다. 기계로 받을 수 있는 V 를 사람 확인에 맡긴 행도 없다. V4 의 실행 파일 목록 부분만 허용 명령 밖이라 미결 사안 2행으로 올렸다. `device` 만 받은 V 는 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.

이 task 에서 칸 채우는 법. `V 대조` 에는 batch 의 TC 별 결과를 한 줄씩 적는다. 실패는 지금 구현이 돌려준 값과 기대값을 적고
통과는 지금 구현이 그 관측을 이미 내는 까닭을 적는다. 4절 예측과 다르면 이유를 적는다.
`revert-to-red` 에는 apps/web 을 고칠 수 없어 구현 변이는 못 한다는 사실을 적는다. 지금 구현 위 FAIL 이 곧 빨간불이다.
TC 파일을 일부러 틀리게 바꿔 확인한 변이가 있으면 그 결과도 적는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V5 충족 · static `support-ux-copy.test.ts` env 3개 통과. 대조 함수 셋은 지금 구현에서 `AssertionError` 로 실패한다(결제·약관 기존 조항 사전이 빈 문자열 칸, 계약 `deliveryMethod` 가 `''`). V4 는 병렬 묶음이 끝난 뒤 메인이 래퍼로 본다 | skip: 신규 파일 둘뿐이고 graph.json 이 없다. graphify MCP 연결 실패 | apps/web 을 고칠 수 없어 구현 변이는 못 한다. 상수 변이로 대신 봤다. `payButton` 을 바꾸니 env 1이 결제 버튼 줄을 못 찾아 실패했고 되돌리니 3개 통과 | 테스트: `support-ux-copy.test.ts` ← V5 — 케이스 3개 / 다섯 종류 밖(상수가 brief 원문과 같은지 보는 env 확인)<br>테스트 이름: 제목 3개 대조, 1건 고침<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V5 대응<br>주석 문체: 직역·의인화 0건 |
| 2 | V5 충족 · static `support-ux-registry.test.ts` env 3개 통과. V3 widget 충족 · `open-states.test.tsx` 014·015 PASS(base red 에서 돌아옴). V3 integration · 003·018·020·025·031·033·036·037·038·041·042·043 PASS(전체 실행). 009 는 batch 3 에서 돌아온다. `expectNoticeMessagesMatchUxdr`·`expectTermsMessagesMatchUxdr` 는 지금 구현에서 `AssertionError`(`anyoneOpensNotice` 가 `''`, `clauseRefundWindow` 가 168시간 문장). 부작용: 옛 본문인 005·008·011·013 이 해당 batch 가 다시 쓰기 전까지 잠시 green | skip: graph.json 없음, MCP 연결 실패. Grep 으로 caller 7곳을 셌고 export 이름은 그대로 두고 새 이름만 더했다 | 구현 변이는 못 한다. 상수 변이 셋(키 하나·안내 문구·약관 미리보기)을 넣으니 env 3개 모두 실패, 되돌리니 통과 | 테스트: `support-ux-registry.test.ts` ← V5 — 케이스 3개 / 다섯 종류 밖(env 확인)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V5 대응<br>주석 문체: 직역·의인화 0건 |
| 3 | V2 · 045 FAIL(`match-deep 세션 O 가 받은 궁합 유료 항목: expected null to deeply equal { score: 87, …(2) }`. `loadMatchPaidItems` 스텁이 null 을 낸다. luck-deep 쪽 단언은 모두 통과). 010 PASS(P·O 요청이 모두 200·`opened`·같은 본문. 접근 규칙이 브라우저를 가르지 않는다). 007 PASS(luck-deep 응답이 이미 `paidItems: null`). V3 · 009 PASS(기대 객체 한 곳에 `paidItems: null` 만 더해 base red 에서 돌아옴. 계획은 두 곳이라 했으나 009 에는 한 곳뿐이다). V5 · 045 앞에 `uxkey:` 줄과 키 대조. 사유는 모두 `AssertionError` | skip: 시험 파일 둘뿐이고 export 변경 0. graphify MCP 연결 실패 | 구현 변이는 못 한다. 시험 변이 셋을 돌렸다. `paidItems: null` 을 지우면 007·009 가 assertion 으로 실패. 쿠키 없는 요청에 403 을 주는 접근 대체를 걸면 010·045 가 실패. match-deep 응답에 픽스처 `paidItems` 를 채우는 탐침에서 045 가 끝까지 통과. 모두 되돌림 | 테스트: `open-report-success.test.ts` ← V2·V3 — 케이스 2개 / 경계값 1·판정 순서 1<br>테스트: `open-two-sessions.test.ts` ← V2 — 케이스 2개 / 판정 순서 2<br>테스트 이름: 제목 4개 대조, 010 을 새 판 제목으로 바꿈<br>케이스 판단: 시나리오 4개 = 케이스 4개<br>모킹: 계획 N2 의 환경 대체만. 접근 판정은 대체하지 않음<br>주석 문체: 직역·의인화 0건 |
| 4 | V2 · 012·017 FAIL(`궁합 유료 항목 이름표 strength 칸이 채워져야 한다: expected '' not to be ''`. `expectLabelsFilled` 가드에서 멈춘다). 예측과 같다. 사유는 모두 `AssertionError` | skip: 시험 파일과 새 지원 모듈뿐이라 apps/web export 변경 0. MCP 연결 실패라 Grep 으로 `paid-guard.ts` import 처를 셌다 | 구현 변이는 못 한다. 견본 이름표를 임시 `vi.mock` 으로 걸면 012·017 이 두 상품 모두 통과했다(가드 뒤 단언 자체 결함 없음). 탐침은 지움 | 테스트: `open-report-failure.test.ts` ← V2 — 케이스 2개 / null 빈값 1·판정 순서 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개. 두 상품 반복은 같은 시나리오<br>주석 문체: 직역·의인화 0건 |
| 5 | V2 · 004 PASS(열기 전 목차가 구매 기록에서 나오고 `getReportAccess().canView` 가 쿠키도 구매도 보지 않아 세션 O 도 같은 목차를 받는다). V3 · 003 PASS(본문을 안 고침). V5 · 004 앞에 `uxkey:` 줄과 키 대조 | skip: MCP 연결 실패. apps/web export 변경 0. 새 지원 모듈 `two-sessions.ts` 의 import 처를 Grep 으로 셌다 | 구현 변이는 못 한다. 004 는 지금 통과하는 TC 라 시험 변이로 봤다. 목차 항목 Key 를 `section_title` 로 바꾸니 `expected [] to strictly equal [...]` 로 FAIL. 되돌리니 PASS | 테스트: `report-view.test.ts` ← V2·V3 — 케이스 2개 / 화면 동작 2<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>주석 문체: 직역·의인화 0건 |
| 6 | V2 · 001·002·011·046 FAIL. 넷 모두 첫 대조 `expectNoticeMessagesMatchUxdr` 에서 `anyoneOpensNotice` 가 `''` 이고 `notice` 가 단순 변심 한정 없는 옛 문구다. 011 의 빨간불은 이 문구 대조 하나다(연 뒤 페이지에 버튼·안내·고지가 이미 없다). V3 · 041 PASS(`본문 노출 건수: 0 / 렌더 6`). 시간 초과 0. V5 · 네 TC 위에 `uxkey:` 줄 | skip: MCP 연결 실패. apps/web export 변경 0 | 구현 변이는 못 한다. 탐침 셋을 걸었다 지웠다. 문구 대조를 끄면 001·002 는 고지 Key 없음에서 046 은 `누구나 열기 고지 요소 수: expected +0 to be 1` 에서 FAIL. 버튼 바로 앞에 고지를 넣은 HTML 을 얹으면 다섯 모두 PASS. 고지를 버튼 뒤에 두면 046 만 FAIL | 테스트: `report-pages.test.ts` ← V2·V3 — 케이스 5개 / 화면 동작 5<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개<br>주석 문체: 직역·의인화 0건 |
| 7 | V2 · 048 FAIL(`궁합 유료 항목 이름표 strength 칸이 채워져야 한다: expected '' not to be ''`). 예측과 같다. V5 · 키 대조 앞 `uxkey:` 줄 | skip: 새 시험 파일 하나. export 없음. Grep 으로 import 처 0 | 구현 변이는 못 한다. 탐침(모두 지움): 이름표를 견본값으로 채우면 연 뒤 대조군 `match_paid_items` 요소에서 assertion 으로 멈춘다. 대조군을 빼면 열기 전 세션 P 페이지의 이름표 문구 누출로 실패. 둘 다 빼면 마지막 `paidItems` 단언에서 실패 | 테스트: `match-paid-items.test.ts` ← V2 — 케이스 1개 / 화면 동작 1<br>테스트 이름: 제목 1개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개<br>모킹: 계획 N2 의 환경 대체. 접근 규칙·`getReportView`·페이지는 실제 구현<br>주석 문체: 직역·의인화 0건 |
| 8 | V2 · 016 FAIL(`expectLabelsFilled` 에서 `strength` 칸 `''`). 040 PASS(`새는 경로 수: 0 / 전체 32`. 접근 규칙이 브라우저를 가르지 않고 열기 전 구매가 8경로 × 2상품 × 2세션 어디에서도 본문을 내지 않는다). 시간 초과 0(040 단독이 5.5~6.9초인 회차가 있어 60초 제한이 필요했다) | skip: MCP 연결 실패. Grep 으로 `guarded-invoker.ts` 의 심볼을 쓰는 곳이 자신과 `guarded-routes.test.ts` 뿐임을 확인 | 구현 변이는 못 한다. 시험 변이 셋: 이름표를 채우면 016 전체 통과. 스윕 구매를 열린 구매로 바꾸면 016 실패와 040 `새는 경로 수: 6 / 전체 32`. `paidReads` 에 증가 함수를 넣으면 32행 모두 1회로 잡힘. 모두 되돌림 | 테스트: `guarded-routes.test.ts` ← V2·V3 — 케이스 2개 / 판정 순서 1·화면 동작 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>주석 문체: 직역·의인화 0건 |
| 9 | V2 · 021 FAIL(`구매 A: expected 'rejected' to be 'refunded'`, 168시간을 넘긴 문의를 지금 구현이 거절), 022 FAIL(`windowEndsAt` 이 `2026-10-08T05:00:00.000Z`, 기대 `…T15:00:00.000Z`. `windowLastSecond` 는 이미 있고 168시간 기준이라 4절 예측 「없다」와 다름), 023 FAIL(첫 줄 `'거절: 열람함'`, 기대 `'실행 시각: 2026-11-02T14:00:00+09:00'`), 035 FAIL(`expected 'rejected' to be 'refunded'`). 019 PASS(4일 뒤 문의는 168시간으로도 기간 안이고 `문의 접수 시각` 줄을 이미 낸다), 024 PASS(주석만 고침. 채우기 뒤 거절은 이미 낸다), 026 PASS(168시간은 지표 경계로 그대로). V3 · 018·020·025·031·036·037·038·043 PASS. 사유는 모두 `AssertionError` | skip: graphify MCP 연결 실패. 시험 파일만 바뀌어 export 변경 0. Grep 으로 이 다섯 파일을 import 하는 곳 0 | 구현 변이는 못 한다. 지금 구현 위 FAIL 이 빨간불이다. 반대편으로 KST 날짜 단위 판정과 `실행 시각` 첫 줄을 가정한 `vi.mock` 탐침을 임시로 걸면 021·022·023·035 와 같은 파일 나머지가 모두 통과했다(뒤쪽 단언 자체 결함 없음). 탐침은 지움 | 테스트: `refund-run.test.ts` ← V2 — 케이스 3개 / 경계값 2·단위 변환 1<br>테스트: `refund-inquiry.test.ts` ← V2 — 케이스 1개 / 경계값 1<br>테스트: `refund-output.test.ts` ← V2 — 케이스 1개 / 단위 변환 1<br>테스트: `backfill.test.ts`·`unopened-rate.test.ts` — 주석만 고침<br>테스트 이름: 제목 15개를 테스트 계획 새 판과 대조, 걸린 것 없음<br>케이스 판단: 바뀐 시나리오 5개 = 케이스 5개<br>주석 문체: 직역·의인화 0건 |
| 10 | V2 · 044 FAIL(`UTC: 한국 날짜로 10월 2일에 결제한 X 는 10월 9일 문의가 기간 안이라 환불된다: expected 'rejected' to be 'refunded'`. 지금 구현이 168시간 기준), 055 FAIL(`환불 출력의 첫 줄은 실행 시각이다: expected '환불: 전액 9900원 취소 요청함' to be '실행 시각: 2026-11-03T06:00:00+09:00'`. 세 갈래 `ranAt` 이 R 인지는 이미 통과). 예측과 같다. 사유는 모두 `AssertionError` | skip: 새 시험 파일 둘뿐이고 export 가 없다. MCP 연결 실패라 Grep 으로 import 대상이 TASK-0d 지원 모듈뿐임을 확인 | 구현 변이는 못 한다. 맞는 기준을 `vi.mock` 으로 임시로 얹으면 044 세 시간대·055 가 통과했다. 시간대 의존 기준(044)과 첫 줄 고정 기준(055)으로 바꾸면 assertion 으로 실패했다. 임시 코드는 지움 | 테스트: `refund-kst-window.test.ts` ← V2 — 케이스 1개 / 경계값 1<br>테스트: `refund-ran-at.test.ts` ← V2 — 케이스 1개 / 단위 변환 1<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>주석 문체: 직역·의인화 0건 |
| 11 | V2 · 054 FAIL(`구매 A: 문의 접수 시각 2026-11-20T12:00:00+09:00 이 환불 기간 끝 1970-01-01T09:00:00+09:00 보다 앞이어야 한다: expected 1795143600000 to be less than 0`. `refundWindowEndsAt` 스텁이 에포크를 돌려줘 전제 단언에서 멈춤), 058 PASS(체크 시각을 남기는 `purchases.consented_at` 길은 0004 이관 그대로이고 0005 는 열어보기 칸 셋만 더해 두 스키마의 표·칸·값이 같다). 예측과 같다 | skip: 신규 시험 파일 둘, export 없음. MCP 연결 실패 | 구현 변이는 못 한다. 시험 변이 셋을 돌렸다. 054 전제만 풀면 PASS(막는 것은 스텁 하나). 거기에 채우기 호출을 빼면 FAIL. 058 의 옛 스키마를 0005 까지로 바꾸거나 기대 칸을 하나 줄이면 FAIL. 모두 되돌림 | 테스트: `refund-before-deploy.test.ts` ← V2 — 케이스 1개 / 판정 순서 1<br>테스트: `consent-record.test.ts` ← V2 — 케이스 1개 / 다섯 종류 배정 없음(V2 가 통과를 요구한 TC)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>주석 문체: 직역·의인화 0건 |
| 12 | V2 · 005 FAIL(이름표 네 칸이 `''` 라 `expectLabelsFilled` 에서 멈춤). 006 FAIL(`notice` 가 옛 문구이고 `anyoneOpensNotice` 가 `''`). 047 FAIL(006 과 같은 대조). V3 · `open-states.test.tsx` 014·015 PASS 재확인. V5 · 세 TC 모두 `uxkey:` 줄. 사유는 모두 `AssertionError` | skip: MCP 연결 실패. Grep 으로 `widget-shared.ts` import 처 5곳을 셌다. 추가 export 뿐이라 호환 문제 없음 | 구현 변이는 못 한다. 맞는 문구·견본 이름표·구현을 흉내 낸 `OpenStepReport` 를 `vi.mock` 으로 걸면 005·006·047 이 통과했다. 고지를 버튼 뒤로 옮기면 047 이 실패했다. 고지를 안내 문구 앞으로 옮기면 006 이 실패했다. 탐침은 지움 | 테스트: `report-area.test.tsx` ← V2 — 케이스 2개 / 화면 동작 2<br>테스트: `anyone-notice.test.tsx` ← V2 — 케이스 1개 / 화면 동작 1<br>테스트 이름: 제목 3개 대조, 006 을 새 판 제목으로 고침<br>케이스 판단: 시나리오 3개 = 케이스 3개<br>주석 문체: 직역·의인화 0건 |
| 13 | V2 · 008·013 FAIL(`OPEN_STEP_MESSAGES_KO` 대조에서 `anyoneOpensNotice` 가 `''` 이고 `notice` 가 옛 문구). 049 FAIL(`expectLabelsFilled` 에서 `strength` 가 `''`). V3 · 014·015 PASS(`open-states.test.tsx` 무수정). V5 · 세 `it` 모두 `uxkey:` 줄. 사유는 모두 `AssertionError` | skip: 시험 파일 둘, export 변경 없음. MCP 연결 실패. Grep 으로 import 처 0 | 구현 변이는 못 한다. 워커는 새 대조를 임시로 끄면 008 이 통과했다고 보고했다. 리뷰가 이 기록을 반박했다. 008 은 누르기 전에 `anyone_opens_notice` 가 있음을 대조군으로 요구하고(`open-flow.test.tsx` 105행) 지금 구현은 그 요소를 그리지 않는다. 그래서 문구 대조를 꺼도 008 의 다음 실패는 105행 고지 부재 assertion 이다. 013 도 고지 단언에서 멈췄다. 049 는 이름표와 `OpenStepReport` 를 한 번에 그리는 대역에서 통과했다. 본문을 먼저 그리고 한 틱 뒤에 항목을 그리는 대역에서는 실패했다. 탐침은 지움 | 테스트: `open-flow.test.tsx` ← V2 — 케이스 2개 / 화면 동작 2<br>테스트: `open-match-paid.test.tsx` ← V2 — 케이스 1개 / 화면 동작 1<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개<br>주석 문체: 직역·의인화 0건 |
| 14 | V2 · 027 FAIL(`expectTermsMessagesMatchUxdr` 에서 `clauseOpenStart` 에 「단순 변심으로는」 이 없고 `clauseRefundWindow` 가 168시간 옛 문구). 061 FAIL(`expectLegalClauseMessagesMatchUxdr` 에서 다섯 칸이 모두 `''`). V5 · 두 파일 모두 `uxkey:` 줄과 상수 먼저 대조. 표시 컴포넌트 둘만 렌더해 모듈 대체가 필요 없었다 | skip: 시험 파일 둘, export 변경 없음. MCP 연결 실패 | 구현 변이는 못 한다. 맞는 문구와 단순 컴포넌트를 `vi.mock` 으로 얹으면 027·061 이 통과했다. 옛 문장을 곁에 붙이는 변이와 `as=p` 를 무시하는 변이에서 061 이 assertion 으로 실패했다. 탐침은 지움 | 테스트: `terms-section.test.tsx` ← V2 — 케이스 1개 / 다섯 종류 배정 없음(문구 인수 TC)<br>테스트: `legal-clause-sentence.test.tsx` ← V2 — 케이스 1개 / 화면 동작 1<br>테스트 이름: 제목 2개 대조, 027 을 새 판 제목으로 고침<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>주석 문체: 직역·의인화 0건 |
| 15 | V2 · 060 FAIL(약관 문구 대조에서 `clauseRefundWindow` 가 168시간 문장). 062 FAIL(`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 다섯 칸이 `''`). V5 · 두 `it` 위 `uxkey:` 줄. Hold 조각 3개(지금 페이지를 렌더해 읽음): 조항 제목 「청약철회가 제한되는 경우」, 그 조항 둘째 문장 「결제 화면에서 결제 전에 청약철회가 제한된다는 사실을 알리고 …」, 조항 제목 「청약철회 제한과 관계없이 환불받는 경우」. `context/TASK-0a.md` 4.2 표는 뒤의 둘만 적었다. 한도 셋 안이다 | skip: 신규 파일 둘, apps/web export 변경 0. MCP 연결 실패. `legal-checks` 사용처는 시험 파일 둘뿐 | 구현 변이는 못 한다. 고친 페이지를 흉내 낸 DOM 탐침에서 본문 단언이 모두 통과했다. 옛 문장을 덧붙이면 판정이 걸렸다. 키를 다른 조항 아래로 옮기면 제목 확인이 실패했다. 탐침은 지움 | 테스트: `refund-policy-page.test.tsx` ← V2 — 케이스 2개 / 다섯 종류 배정 없음(문구·위치 인수 TC)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>주석 문체: 직역·의인화 0건 |
| 16 | V2 · 063 FAIL(`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 다섯 칸이 `''`). 052 FAIL(`OPEN_STEP_CONTRACT_MESSAGES_KO.deliveryMethod` 가 `''`). V5 · 두 `it` 위 `uxkey:` 줄. 모듈 대체는 약관 페이지의 `next/headers` 하나뿐이고 계약 화면은 대체 없이 그려졌다 | skip: 신규 파일 둘, export 변경 0. MCP 연결 실패 | 구현 변이는 못 한다. 고친 화면을 흉내 낸 DOM 탐침에서 063·052 본문 단언이 모두 통과했다. 옛 문구를 덧붙이면 걸렸다. 탐침은 지움 | 테스트: `terms-page.test.tsx` ← V2 — 케이스 1개 / 다섯 종류 배정 없음(문구·위치 인수 TC)<br>테스트: `contract-screen.test.tsx` ← V2 — 케이스 1개 / 다섯 종류 배정 없음(문구·요소 종류 인수 TC)<br>테스트 이름: 제목 2개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 2개 = 케이스 2개<br>주석 문체: 직역·의인화 0건 |
| 17 | V2 · 050·051·053 FAIL(`OPEN_STEP_CHECKOUT_MESSAGES_KO` 다섯 칸이 `''`). 059 FAIL(`블록 consent_checkbox: expected null not to be null`. 블록 스텁이 빈 조각). V5 · 네 `it` 위 `uxkey:` 줄. 최종 확인(메인): 전체 인수 실행 `Tests 32 failed \| 169 passed (201)`. 실패 32건 모두 `AssertionError`. 비어설션 사유 0. V1 · 고유 TC-ID 55개가 `authors` 와 같고 57곳 모두 `it` 이름. V3 · 회귀 대상 15개 모두 PASS. V4 · 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=9623408`. 계획 밖 수정 하나: TASK-0d 의 `support/phrases.ts` 머리 주석에 device_manual TC 번호가 있어 V1 의 ID 대조에 남는 ID 로 잡혔다. 주석 한 줄을 뜻으로 바꿨다(커밋 `9623408`, 동작 무변경). 그래서 고친 지원 모듈은 판정 요약의 셋이 아니라 넷이다 | skip: 새 시험 파일 둘, export 없음. MCP 연결 실패 | 구현 변이는 못 한다. 맞는 구현을 `vi.mock` 으로 얹으면 4개가 통과했다. 순서 뒤바꿈·체크 칸 `data-extra`·레이블 안 숨은 input·pending 렌더 `title` 옛 문구·고지를 버튼 뒤로 옮기기를 넣자 해당 TC 만 실패했다. 탐침은 지움 | 테스트: `checkout-block.test.tsx` ← V2 — 케이스 2개 / 화면 동작 2<br>테스트: `checkout-screen.test.tsx` ← V2 — 케이스 2개 / 화면 동작 2<br>테스트 이름: 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개<br>모킹: `useSearchParams`·`confirmPayment`·`IntersectionObserver`·`scrollIntoView` 4개. 결제 화면을 jsdom 에 그리는 환경 대역이고 판정 협력자가 아니다. 상한 3 을 넘는다<br>주석 문체: 직역·의인화 0건 |

## N. Notes

착수 지점: eeb5673

### N1. 지금 상태 측정 (base 24a76fd, 2026-10-14)

`corepack pnpm exec vitest run test/acceptance integration_test/acceptance --reporter=json --outputFile=<scratchpad>` 로 쟀다. 맨 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 도 같은 결과(출력이 길어 JSON 으로 읽었다).

- 요약: `Test Files 7 failed | 22 passed (29)` 와 `Tests 15 failed | 165 passed (180)`. 모듈 import·수집·변환 오류 0건.
- 실패 15개 가운데 `AssertionError` 13개: 007·009·010(`paidItems: null` 칸이 기대 객체에 없음) 3개, 005·006·008·011·013·014·015(`OPEN_STEP_MESSAGES_KO` 에 `anyoneOpensNotice` 칸이 더해져 칸 전체 `toEqual` 대조가 깨짐) 7개, `support-ux-registry.test.ts` 의 `env:` 3개(brief 가 48개 키와 5.7 UXDR-0002 로 바뀌어 첫 판 상수와 어긋남). 시간 초과 2개: 001(혼자 돌려도 5092ms)과 016(전체 실행에서 5707ms).
- 통과 165개 가운데 이 task 의 TC 는 25개이고 `it` 로는 27개다(042 가 셋). 002·003·004·012·017·018·019·020·021·022·023·024·025·026·027·031·033·035·036·037·038·040·041·042·043 이다. 나머지 138개는 `env:` 시험이다. 새 TC 18개는 파일이 없어 수집 대상이 아니다.
- 첫 판 구현이 채워져 있어서 168시간 기준 TC(018~023·035~038)는 지금 모두 green 이다. 새 판 TC 는 `refundWindowEndsAt`·`refundWindowLastSecond`·`ranAt` 첫 줄·`windowLastSecond`·`loadMatchPaidItems`·`getMatchPaidItemsLabels`·결제·계약·약관 기존 조항 문구 상수·`CheckoutOpenStepBlock`·`ContractDeliveryMethod`·`OpenStepClauseSentence`·`MatchPaidItemsView` 의 스텁 값이나 옛 구현 값을 만나 실패한다고 예측한다.
- 시간 초과 두 건은 구현이 채워져 페이지 모듈이 커진 뒤에 생긴 것으로 본다. 스텁 위에서 쟀던 첫 판 기록에는 두 TC 가 assertion 으로 실패했다고 적혀 있다.
- TC 별 「이 PR 전」 칸은 4절 표에 있다.

### N2. 시험 파일 머리 본보기

페이지를 렌더하는 node 파일(두 세션)은 아래 대체를 건다. 상대 경로는 `IT/` 바로 아래 시험 파일 기준이다.

```ts
// @vitest-environment node
process.env.TZ = "UTC";
vi.setConfig({ testTimeout: 60_000 }); // 첫 renderPage 가 페이지 모듈 전체를 불러온다
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/open-step/report-content-source", async () => (await import("./support/report-source-mock")).reportContentSourceModule);
vi.mock("@/server/open-step/match-paid-items-source", async () => (await import("./support/match-paid-items")).matchPaidItemsSourceModule);
vi.mock("@/server/purchases/purchase-store", async () => (await import("./support/store-holder")).holderPurchaseStoreModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/sessions")).nextHeadersSessionModule);
// next/navigation, next/cache, next/og, @/lib/db 는 page-env.ts 머리 주석의 줄을 그대로 복사한다
afterEach(resetSession);
```

- `report-access` 대체 줄은 두 세션 TC 파일에는 두지 않는다(판정 요약 4번). 007·009·012·017 이 든 파일은 allow 대체 줄을 유지한다.
- 결제 화면·계약 내용 화면·약관 페이지를 jsdom 에서 렌더하는 파일은 `premium-screens.test.ts` 가 건 대체 셋(`next/navigation` 의 `useSearchParams`·`@/app/actions` 의 `confirmPayment`·`next/headers` 의 `headers`)을 `@/node_modules/next/<이름>.js` 실제 경로로 건다. 정확한 목록은 batch 13·15~17 의 첫 실행이 정하고 파일 머리 주석에 이유와 함께 적는다.
- 058 파일(`IT/consent-record.test.ts`)은 `apps/web/server/purchases/__tests__/consent-record.test.ts` 처럼 `vi.mock("@/lib/db", () => ({ d1Binding: () => null }))` 를 건다. 구매 저장소 모듈이 끌어오는 D1 바인딩 모듈이 `@opennextjs/cloudflare` 를 불러서다.
- jsdom 파일은 `WT/env.test.tsx` 머리를 본뜬다. `// @vitest-environment jsdom` 과 classic JSX pragma 두 줄 뒤에 `@testing-library/react` 와 `./support/widget-shared` 에서 가져온다. `afterEach(cleanup)` 과 `afterEach(() => vi.unstubAllGlobals())` 는 직접 둔다. `openReport` 를 쓰는 위젯 파일은 `server-only`·`report-content-source`·`match-paid-items-source`·`report-access`·`purchase-store` 대체를 같이 둔다(상대 경로 `../../../integration_test/acceptance/open-to-unlock/support/…`).

### N3. 지원 모듈 설계

새 모듈 4개와 고치는 모듈 3개다. apps/web 타입은 `import type` 으로만 가져온다. 대조 함수가 구현 상수를 런타임 import 하는 것만 예외다.

| 파일 | export | 동작 |
|---|---|---|
| `ux-copy.ts` | `UXDR_0003` | `anyoneOpensNotice`(리포트 자리 고지. 화면 01·02 가 같다)·`checkout`(`deliveryMethod`·`withdrawalNotice`·`anyoneOpensNotice`·`consentLabel`·`payButton`)·`contract`(`deliveryMethod`). brief 5.8 표에서 글자 그대로 옮긴다 |
| | `UXDR_0004` | `refundClauseOpenTiming`·`refundClauseWithdrawalLimit`·`termsClauseContentKind`·`termsClauseWithdrawalLimit`·`refundWindowPhrase`. brief 5.9 표의 「고친 문장」 칸 |
| | `AC_RETIRED_PHRASES`<br>`AC_RETIRED_LEGAL_SENTENCES` | 옛 문구 세 개와 옛 문장 다섯 개를 계획 순서대로. 끝 마침표는 없다 |
| | `expectCheckoutMessagesMatchUxdr()` | `OPEN_STEP_CHECKOUT_MESSAGES_KO` 다섯 칸과 `getOpenStepCheckoutMessages('ko'\|'xx')` 와 `OPEN_STEP_RETIRED_PHRASES_KO` 가 상수와 같다 |
| | `expectContractMessagesMatchUxdr()` | `OPEN_STEP_CONTRACT_MESSAGES_KO.deliveryMethod` 와 `getOpenStepContractMessages('xx')` 가 상수와 같고 `deliveryMethodLabel` 은 비어 있지 않다 |
| | `expectLegalClauseMessagesMatchUxdr()` | `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 다섯 칸과 `getOpenStepLegalClauseMessages('ko'\|'xx')` 와 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 가 상수와 같다 |
| `ux-registry.ts` | `UX_KEY_REGISTRY` | brief 5.1~5.5 의 `uxkey:` 값 48개를 표 순서대로 |
| | `UXDR_0002` | `tocHeading`·`notice`·`openButton`·`opening`·`errorServer`·`errorOffline`·`termsHeading`·`termsClauseOpenStart`·`termsClauseRefundWindow`·`termsClauseTocPreview`. 새 문구는 brief 5.7 표 |
| | `registryKey(screen, element)` | `uxkey:` 를 뗀 값. 화면 01~05 의 요소 이름을 받는다 |
| | `expectUxKeysMatchRegistry()` | `UX_KEY_ATTR` 와 `uxKey(screen, element)` 31개(화면 01 열두 개·화면 02 열아홉 개)를 상수와 견준다 |
| | `expectMessagesMatchUxdr()` | `OPEN_STEP_MESSAGES_KO` 의 `tocHeading`·`openButton`·`opening`·`errorServer`·`errorOffline` 다섯 칸만 견준다(판정 요약 2번) |
| | `expectNoticeMessagesMatchUxdr()` | `notice`·`anyoneOpensNotice` 두 칸과 `getOpenStepMessages('ko'\|'xx')` 의 같은 칸을 견준다 |
| | `expectTermsMessagesMatchUxdr()` | `OPEN_STEP_TERMS_MESSAGES_KO` 네 칸과 `getOpenStepTermsMessages('ko'\|'xx')` |
| `paid-guard.ts` | `expectLabelsFilled(labels)` | 네 칸이 모두 비어 있지 않고 `score` 틀에 `{score}` 가 있다고 단언한다. 지원 모듈이 던지기 전에 assertion 으로 멈춘다 |
| | `paidForbidden(labels)` | `[...FORBIDDEN_SENTENCES, ...buildForbiddenPaidItems(allFixtureMatchPaidItems(), labels)]` |
| | `watchLoadMatchPaidItems()` | `report-content` 의 `loadMatchPaidItems` 를 `vi.spyOn` 으로 감싸 `{ calls(), restore() }` 를 낸다. `page-env.ts` 의 `watchLoadReportSections` 와 같은 모양 |
| `two-sessions.ts` | `renderBothSessions(product, subjectId)` | `useSession(sessionP())` 로 `renderPage` 한 HTML 과 `useSession(SESSION_O)` 로 렌더한 HTML 을 `{ p, o }` 로 낸다. 호출 뒤 세션을 O 로 되돌린다 |
| `guarded-invoker.ts` | `invokeGuarded(route, product, subjectId, session)`<br>`sweepGuarded(routes, products, sessions, counters)` | 세션에 맞게 `useSession` 과 `requestOf` 를 쓴다. 행에 `session`·`paidLoadCalls` 를 더하고 `leakedFragments(text, paidForbidden(labels))` 로 궁합 유료 항목 누출도 센다. `describeLeaks` 는 세션 이름을 적는다. 기존 `openedPageControl` 은 두 세션으로 넓힌다 |
| `legal-checks.ts` | `HOLD_SENTENCES`<br>`timingSentenceFailures(root)`<br>`lastHeadingBefore(root, keyElement, titles)`<br>`withRetiredSentenceAppended(root)` | 062·063 용. `splitLegalSentences` 조각 가운데 `LEGAL_TIMING_PATTERNS` 에 걸리는데 「열어보기」 를 담지 않거나 `PAYMENT_TIMING_PATTERNS` 에 맞는 조각(Hold 제외). 키 요소보다 앞선 조항 제목 요소 가운데 마지막의 텍스트. 옛 문장 `p` 를 덧붙인 복제본 |
| `widget-shared.ts` | 재내보냄 | 기존 줄에 `ux-copy`·`paid-guard` 를 더한다 |

### N4. 단언 순서와 도우미 쓰는 법

1. 순서는 (1) V5 대조(키·문구를 쓰는 TC 만) → (2) 가드(이름표 `expectLabelsFilled`) → (3) 대조군(있는 TC 만) → (4) 행동의 반환값·상태 → (5) 호출 수(`cancel`·`fetch`·`markOpened`·`loadReportSections`·`loadMatchPaidItems`) → (6) 기록(`snap`) 이다. 앞 단언에서 멈추면 뒤 단언은 실행되지 않으므로 사유를 더 구체적으로 말해 주는 단언을 앞에 둔다.
2. 던질 수 있는 호출은 `settle` 로 감싸 `ok` 부터 단언한다. 지원 모듈이 빈 이름표에 던지는 호출(`labelProbes`·`buildForbiddenPaidItems`·`scoreText`)은 `expectLabelsFilled` 뒤에서만 부른다.
3. 결과에 `ranAt`·`windowLastSecond` 가 없을 수 있다. 값을 `formatKst` 나 `new Date` 에 넘기기 전에 `found` 와 `instanceof Date` 단언을 먼저 둔다(없으면 `TypeError`).
4. DOM 은 `found(findByKey(root, registryKey(...)), what)` 꼴로 찾는다. 요소가 없으면 assertion 실패다. `fireEvent` 에 null 을 넘기지 않는다.
5. 「실행 전 snapshot」은 `peek` 으로 복제해 두고 전후 비교는 `toEqual` 로 한다.
6. 측정 줄은 `console.info` 로 단언 앞에서 낸다(040 의 `새는 경로 수: <n> / 전체 <m>` 과 041 의 `본문 노출 건수: <n> / 렌더 <m>`).
7. 시계는 `{ now: () => 시각 }` 객체다. 시각은 AC 에 적힌 오프셋 문자열을 `new Date("…+09:00")` 로 만든다(019·021·022·035·044·054). 그 밖의 TC 는 `plus(C, …)` 를 쓴다.
8. 세션은 `beforeEach` 에서 `useSession` 으로 고르고 `afterEach(resetSession)` 으로 되돌린다. `TZ` 를 바꾸는 044 는 `withTimeZone` 안에서만 바꾸고 시험은 순차로 돈다.

### N5. TC 별 구현 지침 (계획 본문에 더하는 QA 결정만)

- 001·002: `expectPreOpenPages(product)` 가 `renderBothSessions` 로 HTML 둘을 얻는다. 둘 다 열기 전 Key 여덟 개(`anyone_opens_notice` 포함)가 있고 `section_title`·`section_body` 가 없고 `leakedFragments` 가 빈 배열이고 `loadReportSections` 호출 0회이고 `sameReportArea(p, o, screen)` 이 true 다. 002 는 `screenOf` 두 값도 단언한다.
- 004: 기존 단언 뒤에 세션 O 렌더의 `toc_item` 텍스트 배열을 `pre_open.toc` 와 견주고 `pre_open` 뷰 JSON 과 HTML 에 금지 문장 0건을 본다. 003 은 건드리지 않는다.
- 007: `{ status: "opened", sections, paidItems: null }` 기대. 009: 기대 객체 두 곳에 `paidItems: null`. 010: 이름과 파일을 옮기고 route `POST` 를 세션 P `Request`(`requestOf(sessionP(), …)`)와 세션 O `Request` 로 `Promise.all` 로 보낸다. 두 응답 모두 200·`opened`·같은 `sections` 이고 기존 `markOpened` 동시 단언은 그대로다.
- 045: 상품마다 열기 전 구매를 `paymentConfirmedAt` = t0 − 2시간으로 둔다. 세션 O route `POST` → `canView` → 세션 P 페이지 렌더 → `runRefund`(문의 = 결제 확인 + 1시간·시계 = t1 + 1시간). match-deep 응답의 `paidItems` 는 `fixtureMatchPaidItems` 와 같다.
- 011: 네 HTML(연 구매 × 세션) 모두 본문이 보이고 `toc`·`pre_open_notice`·`anyone_opens_notice`·`open_button` Key 와 두 문구 텍스트가 없고 두 세션 `report_area` 가 같다.
- 046: 네 HTML 을 `parseHtml` 로 읽는다. `anyone_opens_notice` 가 하나이고 `report_area` 자손이며 텍스트가 `UXDR_0003.anyoneOpensNotice` 이고 `nextElementSibling` 이 `open_button` 이다. `phrasesIn(html, PAYER_ONLY_PATTERNS)` 가 빈 배열이다.
- 012·017: 상품마다 돈다. `expectLabelsFilled(getMatchPaidItemsLabels("ko"))` 를 맨 앞에 두고 금지 목록은 `paidForbidden(labels)` 로 만든다. 직렬화 문자열에 금지 문장이 0건이다.
- 016·040: `sweepGuarded` 에 세션 둘을 넘긴다. 대조군은 연 상태 구매의 두 세션 페이지에서 본문이 모두 보이는 것이다. 016 은 `loadMatchPaidItems` 호출 0회와 응답에 궁합 유료 항목 문장 0건도 단언한다. 040 의 전체 수는 `OPEN_STEP_GUARDED_ROUTES.length × 2 × 2` 다.
- 019·021·022·035: AC 시각 그대로. 021 은 구매 A·B 와 A' 를 쓰고 `refundWindowEndsAt`·`refundWindowLastSecond` 값을 ISO 문자열로 견준다. 022 의 `decision` 은 `windowEndsAt`·`windowLastSecond`·`paymentConfirmedAt`·`inquiryAt` 을 모두 견준다. 대조군(`.999` 문의)은 `decideRefund` 가 `refund` 다.
- 023: 018 과 022 의 결과를 만들어 `formatRefundOutcome` 에 넣는다. 첫 줄은 `실행 시각: ` + `formatKst(result.ranAt)` 이고 `ranAt` 은 각 실행의 시계 값이다. 기간 거절 줄에 `환불 기간 마지막 시각: 2026-10-08T23:59:59+09:00` 이 있고 `168시간` 을 담은 줄이 없다.
- 044: 시간대 셋을 `withTimeZone` 으로 차례로 돌며 새 `refundWorld` 로 X·Y 를 돌리고 관측을 시간대별 객체로 모은다. 세 객체가 서로 `toEqual` 이고 기대값과 같다.
- 048: 관측은 계획 순서대로 모은다(열기 전 페이지·opengraph 를 두 세션으로 렌더 → `markOpened` → 세션 O 로 다시 렌더). 단언 순서는 이름표 가드 → 연 뒤 렌더(대조군: `match_*` Key 와 `match_paid_items` 가 `report_area` 의 바로 앞 형제) → 열기 전 렌더(Key 없음·금지 목록과 이름표 조각 0건·`loadMatchPaidItems` 호출 0회) → 뷰 종류와 `paidItems` 다.
- 054: 채우기 전 `decideRefund` 가 둘 다 `refund`(대조군) → `backfillOpenedAt` 이 `{ updated: 2 }` → `runRefund` 둘이 `rejected`·`opened`·`openedAt` = D → `cancel` 0회·기록 불변·`exitCodeOf` 2·출력에 `거절: 열람함` 과 `열람 시각: 2026-11-20T15:00:00+09:00`. 전제 「문의 접수 시각이 `refundWindowEndsAt` 보다 앞」 은 맨 앞에서 단언한다.
- 055: 세 갈래(환불·거절·오류) 결과의 `ranAt` 이 R 이고 출력 첫 줄이 `실행 시각: 2026-11-03T06:00:00+09:00` 이다. 마지막 JSON 줄의 `ranAt` 이 R 과 같은 시각이다. 시계만 R + 3일로 바꾼 거절 갈래는 `ranAt` 만 달라진다.
- 058: 상품마다 `sqliteD1()` 과 `sqliteD1UpTo(4)` 에 `payWithConsentChecked` 를 돌린다. `OPEN_STEP_PURCHASE_COLUMNS` 가 세 이름과 같은지 먼저 단언한다. `tableColumns` 비교는 purchases 만 칸 세 개 차이를 허용한다.
- 005·006·047: `OpenStepReport`·`ReportArea` 를 렌더한다. 006 은 `report_title` → `toc_heading` → `toc` → `pre_open_notice` → `anyone_opens_notice` → `open_button` 순서를 `follows` 로 본다. 047 은 `fetch` 를 500 으로 바꿔 error 상태도 만든다.
- 008·013: 기존 단언에 `anyone_opens_notice` 가 연 뒤에 없고 오류 뒤에는 그대로 있다는 단언과 `match_paid_items` Key 가 문서에 없다는 단언을 더한다.
- 049: `fetch` 가 `openReport` 결과(픽스처 `paidItems` 포함)를 돌려주고 `recordMutations(container, probe)` 의 probe 가 `section_body` 와 `match_paid_items` 존재를 읽는다. 중간 배치 가운데 `body && !paid` 인 것이 없고 리듀서 `succeeded` 결과가 `{ phase: "opened", sections, paidItems }` 다. luck-deep(응답 `paidItems: null`)은 `match_*` Key 가 안 생긴다.
- 050·053: 두 상품 × `phase` 세 값 여섯 렌더. 050 은 지목된 옛 문구 세 개가 `textContent` 와 `title`·`aria-label`·`placeholder` 에 0건인지 `phrasesIn` 으로 본다. 053 은 고지가 `withdrawal_notice` 뒤 `consent_label` 앞이고 결제 버튼보다 앞이다.
- 051·059: `CheckoutOpenStepBlock` 을 `vi.fn()` 스파이와 함께 렌더한다. 059 는 `consent_checkbox` 존재를 먼저 단언한 뒤 `input[type=hidden]`·`data-ux-key` 밖 `data-*` 속성 0건과 속성 이름 집합을 본다.
- 052: `contractScreenElement` 두 렌더와 `ContractDeliveryMethod` 기본·`th`/`td` 렌더. `/결제하면 바로/` 와 `/바로 (이 화면에서 )?(보실|볼) 수 있/` 가 맞지 않는다.
- 027·061: 약관 절은 UXDR-0002 새 문구와 `단순 변심으로는`·`다음 날을 1일로 세어 7일째`·`23:59:59` 를 단언하고 절 전체에 `168시간` 이 없다. 061 은 `OpenStepClauseSentence` 네 element × 기본·`as="p"` 여덟 렌더다.
- 060·062·063: `refundPolicyPageElement("ko")`·`termsPageElement("ko")` 렌더. 062 는 상수 대조 바로 뒤에서 `withRetiredSentenceAppended` 렌더가 판정 함수에서 실패함을 먼저 단언한다. 조항 제목 확인은 `lastHeadingBefore` 로 문서 순서를 본다.

### N6. V2 읽는 법과 PR 표

- 기본 reporter 출력의 `FAIL <파일> > <TC-ID …>` 줄과 바로 아래 `AssertionError`·`expected …` 줄이 TC 별 실패 사유다. `console.info` 로 낸 측정 줄은 `stdout` 블록에 나온다. 이 줄들을 6절에 옮긴다.
- PR 본문 표는 TC 와 파일과 이 PR 전 결과와 이 PR 뒤 결과(실패면 지금 구현이 돌려준 값과 기대값, 통과면 까닭) 다섯 칸이다. 55행이며 042 는 세 `it` 를 한 행에 묶는다. V3 표는 불변 15개의 전·후를 같은 방식으로 적는다.
- 예상 요약(batch 17)은 `Test Files 22 failed | 22 passed (44)` 와 `Tests 32 failed | 169 passed (201)` 다. 통과 169는 기존 `env:` 141개와 이번 PR 의 `env:` 3개(`support-ux-copy`)와 통과하는 TC 25개의 합이다. 이 숫자는 4절 예측에서 나온 것이라 실제와 다르면 이유를 6절에 적는다.
- 2026-10-14 재계획: 이 문서는 첫 판 구현 문서(TC 37개 판, 20 batch)를 통째로 바꿔 쓴 2판이다. 첫 판의 가정 A1~A10 가운데 A1(쓰기 범위)·A3(명령)·A4(red 의 종류)·A5(타입 사각)·A6(이름 규칙)·A7(파일 머리)·A10(게이트 판정)은 2판 기준으로 고쳐 다시 적었다. A2(읽은 범위)와 A8(대조 규칙)은 구현이 채워진 뒤의 base 와 새 V5 에 맞게 바뀌었다. A9(환불 JSON 줄 해석)는 A11 로 그대로 옮겼다.
