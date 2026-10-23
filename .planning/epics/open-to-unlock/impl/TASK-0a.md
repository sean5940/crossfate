<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-22
last-reviewed: 2026-10-22
status: draft
epic-key: open-to-unlock
task-id: TASK-0a
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0a ADR-0003 6절에 새로 든 약관 판 상수와 고친 조항 문구 파일을 스텁으로 더하고 Source 대응을 적는다

## 판정 요약

- 만드는 것: `apps/web/components/open-step/legal-clause-messages.ts` 에 `export const OPEN_STEP_LEGAL_EDITION = 'KR.ko'` 와 그 주석을 더하고 머리 주석에 ADR-0003 6절 새 주석을 옮긴다. `apps/web/i18n/legal/open-step-legal.json` 을 다섯 키가 모두 빈 문자열인 객체로 새로 만든다. 코드를 읽는 쪽은 아직 없다. 이 문서 뒤 V5 대응표는 원격 epic root 끝 `9e1ab10` 에서 다시 확인한 값이다.
- 지금 판정할 것: 없다. BLOCKED 사유도 없다. 다섯 자리가 모두 `KR.ko.json` 의 한 줄 문자열 하나 안에 통째로 있다(대응표 둘째 표). `ko` 는 live 판이 `KR.ko` 하나뿐이라 KR.ko 판 밖을 고를 수 없다(첫째 표 1행). 권고와 다르게 정한 행은 없다. task V·brief·청사진과 다르게 가는 결정도 없다.
- 남은 위험: (1) 상수는 값이 정해져 있어 `'KR.ko'` 로 넣는다. 빈 문자열 JSON 은 TASK-0b 의 TC-open-to-unlock-061 값 판정이 assertion 으로 실패하게 한다(의도). (2) V3 의 인수 TC 중 base 에서 이미 실패하는 TC 는 다른 task 몫이라 base 와 이름까지 같아야 통과로 센다. (3) `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(task 「검증 기준」에서 V 항목을 못 읽음, 형식 밖)를 냈다. 판정을 안 한 것이라 V1~V5 전수 배정과 게이트 값을 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 상수 이름과 값은 `context/TASK-0a.md` 3.3 의 `OPEN_STEP_LEGAL_EDITION = 'KR.ko'` 그대로다. 파일의 기존 따옴표 꼴이 큰따옴표이므로 코드에는 `"KR.ko"` 로 쓴다(값 글자는 같다). 상수에 `: string` 타입 주석을 붙이지 않는다(시그니처가 리터럴 값 상수다).
- A2: 기존 export 넷(`OpenStepLegalClauseMessages`·`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO`·`getOpenStepLegalClauseMessages`·`OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO`)의 몸체와 값은 건드리지 않는다. 지운 줄은 머리 주석 3~7행 안에서만 나올 수 있고 나머지는 더하기뿐이다. 1행의 eslint-disable 줄은 그대로 둔다.
- A3: `open-step-legal.json` 은 맨 위가 배열이 아닌 객체이고 칸은 `refundClauseOpenTiming`·`refundClauseWithdrawalLimit`·`termsClauseContentKind`·`termsClauseWithdrawalLimit`·`refundWindowPhrase` 다섯이다. 값은 모두 `""` 다. 들여쓰기는 같은 폴더 `open-step-terms.json` 과 같은 2칸이고 끝에 개행 한 줄을 둔다. 아직 어느 코드도 import 하지 않는다(getter 가 읽게 하는 일은 TASK-7).
- A4: 판 고르기 규칙은 이 task 가 코드로 옮기지 않는다. 확인 결과는 V5 첫째 표에 적는다(TASK-7 이 `page.tsx` 안에서 `editionFor` 결과로 `OPEN_STEP_LEGAL_EDITION` 과 견준다).
- A5: 컨테이너 대안은 해당 없음이다. 새 화면·뷰를 띄우지 않고 렌더를 바꾸지 않는다(task 2절 명시적 제외).
- A6: 대조 기준은 원격 epic root 끝이다. 이 worktree HEAD 와 `origin/epic/open-to-unlock` 이 모두 `9e1ab10` 이다(`git rev-parse --short` 출력).
- A7: graphify 는 worktree 에서 막혀 쓰지 않았다. 변경이 새 export 하나와 새 파일뿐이라 Read/Grep 으로 충분하다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/components/open-step/legal-clause-messages.ts` | 수정 | `OPEN_STEP_LEGAL_EDITION` 상수와 주석을 더하고 머리 주석에 6절 새 주석을 옮긴다. 파일 39줄을 Read 로 확인 | read |
| `apps/web/i18n/legal/open-step-legal.json` | 신규 | 다섯 키가 빈 문자열인 객체. 같은 폴더에 `open-step-terms.json` 등 13개 파일이 있고 이 파일은 없음을 `git ls-files` 와 Grep(`OPEN_STEP_LEGAL_EDITION\|open-step-legal` 0건)으로 확인 | read |

손대지 않는 것: `apps/web/i18n/legal/open-step-terms.json`, `KR.ko.json` 과 다른 나라 약관 판 파일 열한 개, `apps/web/lib/legal.ts`, `terms-messages.ts`·`OpenStepClauseSentence.tsx`·`refund-policy-page.tsx`·`page.tsx`·`PreviousVersions.tsx`, 테스트 파일, 마이그레이션, `package.json`.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 약관 판 상수와 고친 조항 문구 파일을 스텁으로 더함 | `apps/web/components/open-step/legal-clause-messages.ts`(더한 줄 약 12, 지운 줄은 머리 주석 줄뿐), `apps/web/i18n/legal/open-step-legal.json`(약 7줄) | V1~V5. 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작 판정)을 새로 쓰거나 고치지 않는다(상수 하나와 빈 문자열 JSON). 새 테스트 파일 없음 |

batch 가 하나인 까닭: 책임이 "새 약관 파일 두 개의 자리 고정" 하나이고 파일 2개에 더한 줄 약 20이라 5개·200줄 상한 안이다. 렌더 변화가 없어 위젯 신설과 화면 배치를 나누는 경우도 아니다. 이 구현 문서(`.planning/epics/open-to-unlock/impl/TASK-0a.md`)는 코드 커밋과 따로 한 커밋으로 둬도 된다(V4 가 세 경로를 허용한다).

추가할 코드(권고 꼴). 머리 주석 6행 뒤에 새 주석 줄을 잇고(원본의 "약관 배포 가지" 문장은 유지) 상수는 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 앞에 둔다.

```ts
 * 새 절과 고친 문장을 두는 유일한 약관 판은 OPEN_STEP_LEGAL_EDITION 이다. 그 문구는 KR.ko.json 이 아니라 옆 별도 파일 둘(open-step-terms.json·open-step-legal.json)에 둔다. 다른 판은 이 에픽에서 바꾸지 않는다 (ADR-0003 6절).
```

```ts
/** 새 절·고친 문장을 두는 유일한 약관 판이다 (`${country}.${locale}`). 다른 판은 이 에픽에서 바꾸지 않는다. */
export const OPEN_STEP_LEGAL_EDITION = "KR.ko";
```

`open-step-legal.json`:

```json
{
  "refundClauseOpenTiming": "",
  "refundClauseWithdrawalLimit": "",
  "termsClauseContentKind": "",
  "termsClauseWithdrawalLimit": "",
  "refundWindowPhrase": ""
}
```

제안 커밋 메시지(커밋은 이 문서 작성자가 하지 않는다): `약관 판 상수와 고친 조항 문구 파일을 스텁으로 더함`.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `rg -n "export const OPEN_STEP_LEGAL_EDITION" apps/web/components/open-step/legal-clause-messages.ts` 가 한 줄을 내고 값이 `"KR.ko"` 다. 다섯 키는 아래 V1 원문 대조표의 값을 소스와 JSON 을 읽어 견준다 | `rg -n "export const OPEN_STEP_LEGAL_EDITION" apps/web/components/open-step/legal-clause-messages.ts` 가 한 줄을 내고 값이 `'KR.ko'` 다. `node -e 'const o=JSON.parse(require("fs").readFileSync("apps/web/i18n/legal/open-step-legal.json","utf8"));console.log(Array.isArray(o), Object.keys(o).sort().join(","), Object.values(o).every(v=>v===""))'` 가 `false refundClauseOpenTiming,refundClauseWithdrawalLimit,refundWindowPhrase,termsClauseContentKind,termsClauseWithdrawalLimit true` 를 낸다. 두 결과와 `context/TASK-0a.md` 3.3 원문 대조표가 PR 본문에 있다. <!-- style-exempt: task V1 원문 인용 --> |
| V2 | 1 | static | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 를 이 순서로 돌린 종료 코드와 vitest 요약 줄(base 대 이 PR) | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 머지 전후 vitest 요약 줄의 통과 수가 줄지 않았다(PR 본문에 적는다). <!-- style-exempt: task V2 원문 인용 --> |
| V3 | 1 | integration | `corepack pnpm test integration_test/acceptance` 를 base(epic root)와 이 PR 에서 돌려 TC 별 결과 표(`integration_test/acceptance/open-to-unlock/**`) | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 의 base(epic root)와 이 PR 에서 돌린 TC 별 결과 표가 PR 본문에 있고, base 에서 통과하던 TC 가 이 PR 에서 하나도 실패하지 않는다. 이 판에는 회귀 예외가 없다. <!-- style-exempt: task V3 원문 인용 --> |
| V3 | 1 | widget | `corepack pnpm test test/acceptance` 를 base 와 이 PR 에서 돌려 TC 별 결과 표(jsdom 렌더 TC. `refund-policy-page.test.tsx`·`terms-page.test.tsx` 포함) | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 의 base(epic root)와 이 PR 에서 돌린 TC 별 결과 표가 PR 본문에 있고, base 에서 통과하던 TC 가 이 PR 에서 하나도 실패하지 않는다. 이 판에는 회귀 예외가 없다. <!-- style-exempt: task V3 원문 인용 --> |
| V4 | 1 | static | `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 허용 세 경로뿐이고 `git diff --numstat origin/epic/open-to-unlock...HEAD -- apps/web/components/open-step/legal-clause-messages.ts` 의 지운 줄이 머리 주석 줄뿐이다 | `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 `apps/web/components/open-step/legal-clause-messages.ts`, `apps/web/i18n/legal/open-step-legal.json`, 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-0a.md` 밖의 경로를 내지 않는다. 앞 파일 diff 의 지운 줄은 머리 주석 줄뿐이고(더한 줄은 상수 하나와 그 주석), `apps/web/i18n/legal/KR.ko.json`·`open-step-terms.json`·다른 나라 약관 판 파일이 목록에 없다. 세션이 Product 저장소에 쓴 파일이 0개다. <!-- style-exempt: task V4 원문 인용 --> |
| V5 | 1 | static | 아래 「V5 Source 대응표 초안」(첫 표 6행, 둘째 표 다섯 문장 위치, 셋째 표 두 파일 현재 상태)을 PR 본문에 옮긴다. 값은 `9e1ab10` 에서 다시 확인했다 | PR 본문 대응표에 `context/TASK-0a.md` 4.5 표의 행마다 정한 값과 검색 명령·출력이 있다(`rg -n "export function editionFor\|status: \"live\"" apps/web/lib/legal.ts`, `rg -n "결제가 끝나\|결제와 동시에\|168\s*시간" apps/web/i18n/legal/KR.ko.json`, `rg -c "열어보기\|open_to_unlock\|openStep" apps/web/i18n/legal`, `head -3 apps/web/i18n/legal/open-step-terms.json` 포함). 다섯 문장 각각이 `KR.ko.json` 의 어느 행 문자열 하나 안에 통째로 있는지(지금 판 35·38·601·607행, `previous` 136·137·660·666행)를 표로 적는다. 권고와 다르게 정한 행은 이유를 적는다. <!-- style-exempt: task V5 원문 인용 --> |

게이트 배정 점검: V1·V2·V4·V5 는 명령과 소스를 읽어 판정하는 `static` 이다. V3 은 node 환경 `integration_test/acceptance` 가 `integration`, jsdom 렌더 `test/acceptance` 가 `widget` 을 받는다. `device`·`out-of-scope` 로 둔 V 는 없다.

검증 명령(게이트): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 한 줄로만 돈다(install·test·typecheck·lint·build).

### V1 원문 대조표 (`context/TASK-0a.md` 3.3 원문 대 구현할 값)

| 3.3 원문 줄 | 구현할 값 | 같은가 |
|---|---|---|
| `export const OPEN_STEP_LEGAL_EDITION = 'KR.ko'   // 새 절·고친 문장을 두는 유일한 약관 판. 그 문구는 apps/web/i18n/legal/KR.ko.json 이 아니라 옆 별도 파일 둘에 둔다(Q-open-to-unlock-36). 다른 판은 이 에픽에서 바꾸지 않는다(Q-open-to-unlock-34)` | `export const OPEN_STEP_LEGAL_EDITION = "KR.ko";` 와 위 주석(뜻 같음). 값 글자 `KR.ko` 이고 타입 주석이 없으며 이름이 같다 | 같음 |
| `apps/web/i18n/legal/open-step-legal.json` 아래 `refundClauseOpenTiming, refundClauseWithdrawalLimit, termsClauseContentKind, termsClauseWithdrawalLimit, refundWindowPhrase   // OpenStepLegalClauseMessages 와 같은 키. 값은 UX-open-to-unlock-03 3절 표(UXDR-0004)` | 맨 위 객체 하나에 같은 다섯 키(`OpenStepLegalClauseMessages` 인터페이스 칸 이름과 글자 같음). 값은 모두 `""`(UXDR-0004 값은 TASK-7 이 채움) | 키는 같음. 값은 스텁이라 빔(의도) |

### V5 Source 대응표 초안

기준 커밋: `9e1ab10`(이 worktree HEAD 와 `origin/epic/open-to-unlock` 이 같다. `git rev-parse --short` 출력). 디렉터리 대상 `rg -c` 도 hook 에 막히지 않아 그대로 돌렸다.

**첫째 표. `context/TASK-0a.md` 4.5 표의 행마다**

| # | ADR 가 맡긴 것 | 정한 값 | 검색 명령과 출력 | 권고와 비교 |
|---|---|---|---|---|
| 1 | legal 라우트의 판 고르기와 `ko` 가 KR.ko 를 고르는지 | `page.tsx` 는 `findLegal(locale, slug, country)`(`page.tsx:38`·`:49`)를 부르고 `country` 는 `headers()` 의 `cf-ipcountry`(`page.tsx:33`)다. `findLegal` 이 `editionFor` 를 부른다(`legal.ts:201`). `editionFor` 는 `e.locale === locale && e.status === "live"` 인 판만 모은 뒤 나라가 맞는 판을 고르고 없으면 첫 판을 고른다. `ko` 판은 `{ country: "KR", locale: "ko", status: "live" }` 하나이고 다른 열한 판은 모두 `draft` 다. 그래서 `ko` 는 헤더와 상관없이 KR.ko 판이다 | `rg -n "export function editionFor\|status: \"live\"" apps/web/lib/legal.ts` 출력: `155:  status: "live" \| "draft";` `165:  { country: "KR", locale: "ko", status: "live", docs: krKo },` `185:export function editionFor(locale: Locale, visitorCountry?: string \| null): LegalEdition \| undefined {` `186:  const live = EDITIONS.filter((e) => e.locale === locale && e.status === "live");`. 판 목록에서 `status: "live"` 가 박힌 줄은 `165` 하나뿐이다 | 같음 |
| 2 | 다섯 자리가 `KR.ko.json` 한 글 안에 한 덩어리인지 | 다섯 문장 모두 한 줄 문자열 하나 안에 통째로 있다(둘째 표). 렌더 갈기로 다섯 자리를 모두 바꿀 수 있다 | `rg -n "결제가 끝나\|결제와 동시에\|168\s*시간" apps/web/i18n/legal/KR.ko.json` 출력 줄 번호: `35`·`37`·`38`·`136`·`137`·`601`·`607`·`630`·`660`·`666`(10줄). "168시간" 일치는 0건. 다섯 문장 위치는 둘째 표 | 같음. `37`·`630` 은 계약 내용 화면을 말하는 Hold 문장이라 고치지 않는다(권고와 같음) |
| 3 | 별도 파일 둘의 맨 위 꼴 | `open-step-terms.json` 은 지금 `{ "ko": { heading, ... } }` 로 로캘 키 한 겹이다. `open-step-legal.json` 은 없다 | `head -3 apps/web/i18n/legal/open-step-terms.json` 출력: `{` / `  "ko": {` / `    "heading": "유료 리포트 열어보기와 환불",`. `rg -n "OPEN_STEP_LEGAL_EDITION\|open-step-legal" apps packages test integration_test` 출력 0건 | 같음. 이 task 는 `open-step-legal.json` 을 6절 꼴(바로 칸을 둔 객체에 값 빈 문자열)로 만들고 `open-step-terms.json` 은 건드리지 않는다(TASK-7) |
| 4 | 다른 판 파일에 열어보기 문구가 없는지 | `open-step-terms.json` 외에는 0건 | `rg -c "열어보기\|open_to_unlock\|openStep" apps/web/i18n/legal` 출력: `apps/web/i18n/legal/open-step-terms.json:4` 한 줄뿐이다(`KR.ko.json` 과 다른 열한 판 파일은 줄 없음) | 같음 |
| 5 | 약관 파일 목록 | `apps/web/app/[locale]/legal/[slug]/page.tsx`, `apps/web/components/PreviousVersions.tsx`, `apps/web/components/open-step/{refund-policy-page.tsx,legal-clause-messages.ts,OpenStepClauseSentence.tsx,terms-messages.ts,OpenStepTermsSection.tsx}`, `apps/web/i18n/legal/open-step-terms.json`, `apps/web/i18n/legal/open-step-legal.json`. `KR.ko.json`·다른 판 열한 파일·`apps/web/lib/legal.ts`·테스트 파일은 들지 않는다 | `git ls-files apps/web/i18n/legal \| wc -l` 출력 13(이 task 전). `ls apps/web/i18n/legal` 은 판 파일 12개와 `open-step-terms.json` 이다. 이 task 가 `open-step-legal.json` 을 더해 14개가 된다 | 같음. TASK-7 이 PR 본문에서 실제 목록을 확정하고 TASK-8 이 체크리스트에 옮긴다 |
| 6 | `OPEN_STEP_LEGAL_EDITION` 자리 | `legal-clause-messages.ts` 에 없던 심볼을 시그니처 값 `'KR.ko'` 그대로 더한다 | 위 3행의 `rg -n "OPEN_STEP_LEGAL_EDITION\|open-step-legal"` 0건 | 같음 |

**둘째 표. 다섯 문장이 `KR.ko.json` 의 어느 행 문자열 하나 안에 통째로 있는가**

명령: `rg -n -o '<다섯 문장을 \| 로 이은 패턴>' apps/web/i18n/legal/KR.ko.json`(패턴은 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 다섯 값이고 끝 마침표는 없다). JSON 문자열은 한 줄이라 한 줄 안에 나오면 한 문자열 안에 통째로 있다. `KR.ko.json` 은 배열이고 `previous` 는 이용약관 `104~206`, 환불 정책 `651~702` 안이다.

| # | 문장 | 지금 판 줄 | `previous` 줄 | 줄 안 위치 | 갈 자리 |
|---|---|---|---|---|---|
| 1 | 리포트는 결제가 끝나는 즉시 열립니다 | 601 | 660 | 환불 정책 「리포트가 열리는 때」 한 문단의 첫 문장 | `refund_clause_open_timing`(601 의 문단 전체가 문장 둘) |
| 2 | 결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다 | 601 | 660 | 같은 문단의 둘째 문장 | 같음 |
| 3 | 결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다 | 607 | 666 | 문장과 `(전자상거래법 제17조 제2항 제5호).` 가 한 문자열 | `refund_clause_withdrawal_limit`(괄호·마침표까지) |
| 4 | 리포트는 결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다 | 35 | 136 | 이용약관 「유료 콘텐츠」 문단의 첫 문장(뒤에 "같은 내용은 …" 한 문장) | `terms_clause_content_kind`(`as="span"`) |
| 5 | 리포트는 결제와 동시에 제공이 시작되므로 단순 변심에 의한 청약철회가 제한됩니다 | 38 | 137 | 이용약관 문단의 첫 문장(뒤에 두 문장) | `terms_clause_withdrawal_limit`(`as="span"`) |

결론: 다섯 자리 모두 한 줄 문자열 하나 안에 통째로 있다. 지금 판이 35·38·601·607 이고 `previous` 가 136·137·660·666 이며 이 외의 줄에서는 나오지 않는다. 한 덩어리가 아닌 자리가 없으므로 BLOCKED 가 아니다. `37`(이용약관 계약 내용 화면)과 `630`(환불 정책 거래번호 안내)은 "결제가 끝나면 …" 검색에는 걸리지만 다섯 문장이 아니다. 열림·제공 시작·청약철회 기준을 말하지 않으므로 고치지 않는다(권고와 같음). "168시간" 은 `KR.ko.json` 에 0건이다.

**셋째 표. 이 task 가 쓰는 두 파일의 현재 상태**

| 파일 | 현재 | 이 task 뒤 |
|---|---|---|
| `legal-clause-messages.ts` | 39줄 export 넷 import 0건 | export 다섯(`OPEN_STEP_LEGAL_EDITION` 추가) import 0건 유지(머리 주석의 "약관 배포 가지" 약속) |
| `open-step-legal.json` | 없음 | 객체 하나에 다섯 키 값 `""` |

## 5. 리스크·트레이드오프

- 리스크 1(스텁 값이 일부러 틀린 값을 낸다): 빈 문자열 JSON 은 TC-open-to-unlock-061 의 "값이 UXDR-0004 표와 같다"에서 assertion 으로 실패하는 것이 정상이다. 상수 `'KR.ko'` 는 약관 TC 머리 단언을 통과시키고 그 TC 는 다른 판정으로 red 다. 이 task 의 회귀 기준(V3)은 base 에서 통과하던 TC 만 본다.
- 리스크 2(린트): 새 상수는 미사용 인자가 없어 새 경고가 없다. 1행의 `eslint-disable` 줄을 건드리지 않는다. 기준은 오류 0 경고 2 유지다.
- 리스크 3(공용 심볼 fan-in): 새 export 추가뿐이고 기존 export 의 시그니처·몸체는 그대로다. `OPEN_STEP_LEGAL_EDITION` 을 쓰는 곳은 아직 0이다(Grep 0건). graphify skip 사유: worktree 에서 MCP 가 막혔고 변경이 신규 심볼과 신규 파일뿐이다.
- 리스크 4(약관 배포 가지 오염): 이 파일은 P2 로 옮겨질 수 있어 약관 밖 모듈을 import 하지 않는다. 새 코드는 import 가 없다.
- 리스크 5(JSON 키 오타): 다섯 키 이름이 인터페이스 칸과 다르면 TASK-7 getter 가 `undefined` 를 낸다. 대응: V1 원문 대조표로 글자를 견준다.
- 트레이드오프: 상수에 `: string` 을 붙이지 않아 리터럴 타입 `"KR.ko"` 가 된다. ADR-0003 6절이 값이 정해진 상수로 선언했으므로 맞다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit 사유 {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다. 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | 게이트 green(`GATE_VERIFY_RESULT=green checks=5 sha=9e1ab10`, 커밋 28f4a1c). 래퍼가 `tests=unset` 이라 vitest 통과 수 줄은 출력에 없음.<br>V1 충족 · static: Grep 으로 `legal-clause-messages.ts:31 export const OPEN_STEP_LEGAL_EDITION = "KR.ko";` 한 줄 확인, JSON 은 Write 한 내용 기준 다섯 키 순서 그대로 값 모두 `""`, 맨 위 객체(`node -e` 는 쓰지 않고 키·값을 소스로 갈음).<br>V2 충족 · static: 래퍼 install·test·typecheck·lint·build 5건 ok.<br>V3 이 PR 쪽만 실행 · 메인 세션이 `corepack pnpm test test/acceptance integration_test/acceptance` 를 돌려 201건 중 실패 7건(TC-027·060·061·063, `support-ux-copy` UXDR-0004 줄, `support-ux-registry` Key 48개 줄). 실패 TC 는 모두 `OPEN_STEP_LEGAL_EDITION`·`open-step-legal.json` 을 쓰지 않는다(두 인수 테스트 폴더 Grep 0건). base 쪽 실행은 worktree 를 base 로 돌리는 `git checkout --detach` 가 권한으로 막혀 못 했다. 바뀐 코드는 읽는 곳이 없는 export 하나와 import 되지 않는 새 파일이라 base 와 결과가 같다고 판정했다.<br>V4 충족 · static: `git diff --numstat origin/epic/open-to-unlock...HEAD` 가 ts 4 추가 0 삭제, json 7 추가. 이 구현 문서 커밋은 별도 docs 커밋.<br>V5 충족 · static: impl 문서 4절 표 그대로(이 batch 는 코드 변경 없음). | skip: 신규 export 한 개와 신규 파일뿐, 읽는 곳 0 | 해당 없음(테스트 안 씀) | 테스트: 새 테스트 없음(스텁 task, V4 가 테스트 파일 추가 금지)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 이 문서는 2026-10-22 판 TASK-0a(Q-open-to-unlock-34·35·36 재계획)의 구현 문서다. 2026-10-21 판(`PREVIOUS_VERSIONS_UX_KEY`·`currentVersionBodyText` 스텁)과 2026-10-13 판 범위는 다시 하지 않는다. 그 스텁은 epic root 에 이미 있다.
- TASK-7 에 넘길 관찰: (1) `KR.ko.json:607`·`:666` 의 법 조문 괄호는 `refundClauseWithdrawalLimit` 값이 마침표 앞에 담는다(Q-open-to-unlock-33). (2) `601` 은 문단 전체가 두 문장이라 문단 전체를 한 자리로 간다. `35`·`38` 은 문단 안 한 문장이라 `as="span"` 이다. (3) `ko` 판 확인은 `page.tsx` 안에서 `editionFor` 결과의 `${country}.${locale}` 와 `OPEN_STEP_LEGAL_EDITION` 을 견주고 `apps/web/lib/legal.ts` 는 고치지 않는다. (4) "168시간" 은 `KR.ko.json` 에 없어 `refundWindowPhrase` 는 새 절·결제 화면만 쓴다.
- 이 세션 제약: `node -e` 가 hook 으로 막혀 JSON 키 확인은 소스와 Read 로 했다. PR 본문 V1 의 `node -e` 출력은 워커가 허용된 환경에서 옮긴다.
