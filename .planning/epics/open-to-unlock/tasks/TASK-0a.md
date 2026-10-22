<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-21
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
evidence: verify-open-to-unlock-TASK-0a-769cb1c858d1-r1
---

# TASK-0a: ADR-0003 6절에 새로 든 지금 판 본문 시험 도우미 둘을 스텁으로 더하고 「이전 판」 접힘·약관 파일의 Source 대응을 적는다

## 1. 목적

- 연결되는 brief 능력 (Capability): 2026-10-21 승인된 S3 설계의 ADR-0003 6절 새 심볼 `PREVIOUS_VERSIONS_UX_KEY`·`currentVersionBodyText`(Q-open-to-unlock-31 답, `context/TASK-0a.md` 3.3)와 ADR-0003 N절이 S4a·TASK-0a 에 맡긴 Source 대응(「이전 판」 접힘을 그리는 파일, 지난 판 글의 자리, 운영자 터미널의 jq 필요 여부). 이 판 진입 웨이브의 인터페이스 스텁이다. 2026-10-13 판 스텁과 시험 진입점은 epic root 에 있다(N절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: QA(TASK-0b)가 TC-open-to-unlock-060·062·063 의 지금 판 본문 판정을 이 두 심볼을 import 해 구현 없이 컴파일할 수 있다. TASK-7 은 이름·인자·반환 꼴이 고정된 자리를 채우고 기존 접힘에 Key 를 단다. TASK-7·8 이 쓸 약관 파일 목록과 그 파일이 기대는 약관 밖 모듈이 한 곳에 적힌다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/open-step/refund-policy-page.tsx` 에 두 export 를 더한다. `PREVIOUS_VERSIONS_UX_KEY` 는 시그니처가 값을 정한 상수라 `'ux.open_to_unlock.03.previous_versions'` 그대로 둔다. `currentVersionBodyText(root: ParentNode): string` 은 빈 문자열을 돌려주는 스텁이다. 기존 export(`REFUND_POLICY_SLUG`·`TERMS_SLUG`·`withI18nProvider`·`refundPolicyPageElement`·`termsPageElement`)와 그 몸체는 바꾸지 않는다.
  - Source 대응 기록: `context/TASK-0a.md` 4.3 표의 행마다 다시 확인해 PR 본문 대응표에 적는다(새 심볼의 자리, 「이전 판」 접힘을 그리는 `apps/web/components/PreviousVersions.tsx` 의 컨테이너·접힘 제목 요소와 그 파일을 쓰는 곳, 지난 판 글의 자리 `previous`·`previousLabel`, `apps/web/messages/<locale>.json` 이 없어 jq 단계가 해당 없음인지, 약관 파일 목록, 약관 파일이 import 하는 약관 밖 모듈, 인수 테스트 경로 밖의 기존 약관 테스트 파일과 지금 판 옛 문장·`ux.open_to_unlock.03` 을 기대하는 줄). `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 다섯 문장과 "결제가 끝나"·"결제와 동시에" 의 `apps/web/` 검색 결과를 지금 판 본문 자리와 `previous` 자리로 나눠 적는다(ADR-0003 리스크 표 첫 줄).
- 명시적 제외 (non-goals): 어떤 렌더도 바꾸지 않는다. 「이전 판」 접힘에 Key 를 다는 일, `currentVersionBodyText` 몸체, 약관 문장·사전 값은 TASK-7 이다. `apps/web/i18n/**`·`apps/web/app/**`·`apps/web/components/PreviousVersions.tsx` 를 고치지 않는다. 테스트 파일·마이그레이션·`package.json` 의존성을 더하지 않는다. 2026-10-13 판의 "약관 스텁 세 파일을 따로 된 커밋에 둔다" 규칙은 이 판에 두지 않는다(N절).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 vitest 단위 테스트 전부, epic root 에서 green 인 인수 TC 전부, `corepack pnpm build`, 약관·환불 정책 페이지와 시험 진입점 두 개의 지금 렌더.

## 3. 의존성

- 선행 task: 없음
- 외부 자원·결정: 두 심볼의 이름·인자·반환 꼴을 그대로 둘 수 없으면(예: `ParentNode` 타입을 앱 tsconfig 가 받지 않음) 이 task 를 blocked 로 두고 ADR-0003 6절을 고치도록 상류로 돌린다(ADR-0001 N절 "그대로 둘 수 없으면 이 절을 먼저 고친다").

## 4. 검증 기준

- [ ] V1 [static]: `rg -n "export (const|function) (PREVIOUS_VERSIONS_UX_KEY|currentVersionBodyText)\b" apps/web/components/open-step/refund-policy-page.tsx` 가 두 줄을 내고, 상수 값이 `'ux.open_to_unlock.03.previous_versions'` 이며 함수 인자 이름·개수·반환 꼴이 `context/TASK-0a.md` 3.3 원문과 같다는 표가 PR 본문에 있다. 스텁이 throw 하지 않고 빈 문자열을 돌려준다(throw 하면 TASK-0b 의 red-first 가 assertion 실패가 아닌 오류로 잡힌다).
- [ ] V2 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 머지 전후 vitest 요약 줄의 통과 수가 줄지 않았다(PR 본문에 적는다).
- [ ] V3 [integration·widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)를 이 PR 의 base(epic root)와 이 PR 에서 돌린 TC 별 결과 표가 PR 본문에 있고, base 에서 통과하던 TC 가 이 PR 에서 하나도 실패하지 않는다. 이 판에는 회귀 예외가 없다.
- [ ] V4 [static]: `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 `apps/web/components/open-step/refund-policy-page.tsx` 와 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-0a.md` 밖의 경로를 내지 않고, 앞 파일 diff 의 지운 줄이 0 이다(더한 줄은 두 export 와 그 주석·import 뿐).
- [ ] V5 [static]: PR 본문 대응표에 `context/TASK-0a.md` 4.3 표의 행마다 정한 값과 검색 명령·출력이 있다(`rg -n "PreviousVersions" apps/web`, `rg -n "\"previous(Label)?\"" apps/web/i18n/legal`, `ls apps/web/messages`, 약관 파일마다 `rg -n "^import" <파일>`, `rg -ln "결제가 끝나|결제와 동시에|ux\.open_to_unlock\.03" apps/web --glob '*.test.*'` 포함). 권고와 다르게 정한 행은 이유를 적는다. 다섯 문장·"결제가 끝나"·"결제와 동시에" 검색에서 고친 네 자리와 `previous` 밖의 지금 판 본문에서 나온 줄이 있으면 그 줄과 처리(디자이너 질문 위치)를 적는다.

## N. Notes

- 스텁의 기본값은 TASK-0b 의 새 판정이 assertion 으로 실패하게 하는 값이다. `currentVersionBodyText` 가 빈 문자열을 내면 테스트 계획 1절 도우미 확인 (2)(밖 문장을 담는다)·(3)(접힘이 없으면 전체 글과 같다)이 assertion 으로 실패한다.
- 약관 스텁 커밋 규칙을 걷은 까닭: 2026-10-13 판은 ADR-0003 이 약관 task 커밋을 `git cherry-pick -x` 로 운영 커밋 위에 얹게 해서 약관 스텁 세 파일을 따로 된 커밋에 두게 했다. 2026-10-21 판 ADR-0003 2절은 Q-open-to-unlock-32 답으로 epic root 끝 E 의 약관 파일을 경로로 가져오므로(4절 H 거절) 커밋 단위 나누기가 필요 없다. 대신 약관 파일이 운영 커밋 R 에 없는 약관 밖 모듈에 기대지 않아야 하고 그 확인은 TASK-7 V6 이 한다.
- 2026-10-21 재계획: 이 task 는 2026-10-13 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-0a-60e4476f45f0-r1`, PR #71 은 epic root 에 머지됨). 그 판 범위(새 모듈 스텁, 기존 모듈의 새 칸, 시험 진입점 몸체, `payWithConsentChecked`·`sqliteD1UpTo`·`tableColumns`, Source 대응표 4.2)는 다시 하지 않는다. 그 판의 blocked 기록(2026-10-13 `needs_human`·`review_block` 둘)은 PR #71 에서 풀렸다. 첫 판 evidence 는 `verify-open-to-unlock-TASK-0a-2af8434bbc34` 다.
