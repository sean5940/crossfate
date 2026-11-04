<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-22
status: done
epic-key: open-to-unlock
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: low
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-open-to-unlock-TASK-0a-87bd5f3f9da6-r1
---

# TASK-0a: ADR-0003 6절에 새로 든 약관 판 상수와 고친 조항 문구 파일을 스텁으로 더하고 판 고르기·문구 파일·렌더 갈기 자리의 Source 대응을 적는다

## 1. 목적

- 연결되는 brief 능력 (Capability): 2026-10-22 Q-open-to-unlock-34·35·36 답으로 승인된 ADR-0003 6절의 새 심볼 `OPEN_STEP_LEGAL_EDITION` 과 새 데이터 파일 `apps/web/i18n/legal/open-step-legal.json`(`context/TASK-0a.md` 3.3), ADR-0003 N절이 S4a·TASK-0a 에 맡긴 Source 대응 셋(라우트의 약관 판 고르기 규칙, 별도 파일 둘의 맨 위 꼴, 고칠 다섯 자리가 `KR.ko.json` 의 한 글 안에 있는지, `context/TASK-0a.md` 4.5). 이 판 진입 웨이브의 인터페이스 스텁이다. 2026-10-21 판까지의 스텁과 시험 진입점은 epic root 에 있다(N절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA(TASK-0b)가 약관 TC 머리의 `OPEN_STEP_LEGAL_EDITION` 단언과 TC-open-to-unlock-061 의 `open-step-legal.json` 파일 판정을 구현 없이 컴파일·실행해 assertion 으로 실패시킬 수 있다(파일이 없어 `ENOENT` 로 깨지지 않는다). TASK-7 은 값이 비어 있는 자리를 채운다. TASK-7·8 이 쓸 약관 파일 목록과 렌더 갈기 자리가 한 곳에 적힌다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/open-step/legal-clause-messages.ts` 에 `export const OPEN_STEP_LEGAL_EDITION = 'KR.ko'` 를 더한다. 값이 시그니처에 정해진 상수라 스텁 기본값이 곧 그 값이다. 기존 export(`OpenStepLegalClauseMessages`·`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO`·`getOpenStepLegalClauseMessages`·`OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO`)의 몸체와 값은 바꾸지 않는다. 머리 주석에 ADR-0003 6절 새 주석(문구는 `KR.ko.json` 이 아니라 옆 별도 파일 둘, 다른 판은 바꾸지 않음)을 옮긴다.
  - `apps/web/i18n/legal/open-step-legal.json` 을 새로 만든다. 맨 위는 객체 하나이고 칸은 `refundClauseOpenTiming`·`refundClauseWithdrawalLimit`·`termsClauseContentKind`·`termsClauseWithdrawalLimit`·`refundWindowPhrase` 다섯이며 값은 모두 빈 문자열이다(스텁 상수와 같다). 아직 어느 코드도 이 파일을 import 하지 않는다. getter 가 이 파일을 읽게 하는 일은 TASK-7 이다.
  - Source 대응 기록: `context/TASK-0a.md` 4.5 표의 행마다 원격 epic root 에서 다시 확인해 PR 본문 대응표에 적는다(`editionFor` 와 `EDITIONS` 의 `ko` 판, 다섯 자리의 `KR.ko.json` 행과 한 글 여부, `open-step-terms.json` 의 지금 꼴, 다른 판 파일에 열어보기 문구가 없는지, 약관 파일 목록). 권고와 다르면 그 행을 적고, 다섯 자리 가운데 한 덩어리가 아닌 자리가 있거나 `ko` 가 KR.ko 판 밖을 고를 수 있으면 이 task 를 blocked 로 두고 S4a 가 ADR-0003 으로 돌린다(ADR-0003 N절 2026-10-22·리스크 표).
- 명시적 제외 (non-goals): 어떤 렌더도 바꾸지 않는다. `apps/web/i18n/legal/open-step-terms.json` 을 펴거나 값을 바꾸는 일, `terms-messages.ts`·`OpenStepClauseSentence.tsx`·`page.tsx`·`PreviousVersions.tsx`·`refund-policy-page.tsx` 몸체, 두 getter 가 파일을 읽게 하는 일, `KR.ko.json` 의 판 확인은 TASK-7 이다. `apps/web/i18n/legal/KR.ko.json` 과 다른 나라 약관 판 파일, `apps/web/lib/legal.ts` 는 고치지 않는다. 테스트 파일·마이그레이션·`package.json` 의존성을 더하지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 vitest 단위 테스트 전부, epic root 에서 green 인 인수 TC 전부, `corepack pnpm build`, 약관·환불 정책 페이지와 시험 진입점 두 개의 지금 렌더.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 상수 이름·값을 그대로 둘 수 없으면 이 task 를 blocked 로 두고 ADR-0003 6절을 고치도록 상류로 돌린다(ADR-0001 N절 "그대로 둘 수 없으면 이 절을 먼저 고친다").

## 4. 검증 기준

- [ ] V1 [static]: `rg -n "export const OPEN_STEP_LEGAL_EDITION" apps/web/components/open-step/legal-clause-messages.ts` 가 한 줄을 내고 값이 `'KR.ko'` 다. `node -e 'const o=JSON.parse(require("fs").readFileSync("apps/web/i18n/legal/open-step-legal.json","utf8"));console.log(Array.isArray(o), Object.keys(o).sort().join(","), Object.values(o).every(v=>v===""))'` 가 `false refundClauseOpenTiming,refundClauseWithdrawalLimit,refundWindowPhrase,termsClauseContentKind,termsClauseWithdrawalLimit true` 를 낸다. 두 결과와 `context/TASK-0a.md` 3.3 원문 대조표가 PR 본문에 있다.
- [ ] V2 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 머지 전후 vitest 요약 줄의 통과 수가 줄지 않았다(PR 본문에 적는다).
- [ ] V3 [integration·widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 의 base(epic root)와 이 PR 에서 돌린 TC 별 결과 표가 PR 본문에 있고, base 에서 통과하던 TC 가 이 PR 에서 하나도 실패하지 않는다. 이 판에는 회귀 예외가 없다.
- [ ] V4 [static]: `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 `apps/web/components/open-step/legal-clause-messages.ts`, `apps/web/i18n/legal/open-step-legal.json`, 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-0a.md` 밖의 경로를 내지 않는다. 앞 파일 diff 의 지운 줄은 머리 주석 줄뿐이고(더한 줄은 상수 하나와 그 주석), `apps/web/i18n/legal/KR.ko.json`·`open-step-terms.json`·다른 나라 약관 판 파일이 목록에 없다. 세션이 Product 저장소에 쓴 파일이 0개다.
- [ ] V5 [static]: PR 본문 대응표에 `context/TASK-0a.md` 4.5 표의 행마다 정한 값과 검색 명령·출력이 있다(`rg -n "export function editionFor|status: \"live\"" apps/web/lib/legal.ts`, `rg -n "결제가 끝나|결제와 동시에|168\s*시간" apps/web/i18n/legal/KR.ko.json`, `rg -c "열어보기|open_to_unlock|openStep" apps/web/i18n/legal`, `head -3 apps/web/i18n/legal/open-step-terms.json` 포함). 다섯 문장 각각이 `KR.ko.json` 의 어느 행 문자열 하나 안에 통째로 있는지(지금 판 35·38·601·607행, `previous` 136·137·660·666행)를 표로 적는다. 권고와 다르게 정한 행은 이유를 적는다.

## N. Notes

- 스텁의 기본값은 TASK-0b 의 새 판정이 assertion 으로 실패하게 하는 값이다. `open-step-legal.json` 의 빈 값은 TC-open-to-unlock-061 의 "값이 UXDR-0004 표와 같다" 에서, `open-step-terms.json` 의 로캘 키 한 겹(`{ "ko": … }`)은 TC-open-to-unlock-027 의 "키 집합이 넷과 같다" 에서 실패한다. 그래서 TASK-0a 는 `open-step-terms.json` 을 펴지 않는다(펴면 027 의 파일 판정이 기준에서 green 이 될 수 있다).
- `OPEN_STEP_LEGAL_EDITION` 은 값이 정해진 상수라 스텁이어도 `'KR.ko'` 다. 테스트 계획 1절 약관 판 줄의 머리 단언은 이 PR 뒤에 통과하고, 그 TC 들은 다른 판정(빈 문구, 접힘 Key 없음)으로 red 다.
- 2026-10-22(Q-open-to-unlock-34·35·36) 재계획: 이 task 는 2026-10-21 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-0a-769cb1c858d1-r1`, `PREVIOUS_VERSIONS_UX_KEY`·`currentVersionBodyText` 스텁 PR 은 epic root 에 머지됨). ADR-0003 새 판(sha256 `2c8ebb6c…`)이 6절에 `OPEN_STEP_LEGAL_EDITION` 과 별도 파일 `open-step-legal.json` 을 더해 다시 열었다. 그 판 범위와 2026-10-13 판 범위(새 모듈 스텁, 시험 진입점 몸체, `payWithConsentChecked`·`sqliteD1UpTo`·`tableColumns`, 대응표 4.2·4.3)는 다시 하지 않는다. 2026-10-13 판 evidence 는 `verify-open-to-unlock-TASK-0a-60e4476f45f0-r1`, 첫 판 evidence 는 `verify-open-to-unlock-TASK-0a-2af8434bbc34` 다.
- 약관 스텁 커밋 규칙을 두지 않는 까닭: ADR-0003 2절은 epic root 끝 E 의 약관 파일을 경로로 가져오므로(4절 H 거절) 커밋 단위 나누기가 필요 없다. `open-step-legal.json` 과 `legal-clause-messages.ts` 는 약관 파일이고 TASK-7 이 값을 채운 E 판이 배포에 실린다.
