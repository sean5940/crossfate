<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-13
status: todo
epic-key: open-to-unlock
task-id: TASK-7
deps: [TASK-0m, TASK-0b]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-open-to-unlock-016, UX-open-to-unlock-03]
tested-by: [TC-open-to-unlock-027, TC-open-to-unlock-028, TC-open-to-unlock-060, TC-open-to-unlock-061, TC-open-to-unlock-062, TC-open-to-unlock-063, TC-open-to-unlock-064]
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related:
  - .planning/epics/payment-launch/tasks/TASK-5.md
supersedes: null
superseded-by: null
---

# TASK-7: 환불 정책·이용약관 기존 조항의 결제 기준 문장 넷을 열어보기 기준으로 갈고 새 절 문장 2 를 날 단위 기간으로 바꿔 약관만 따로 낼 수 있게 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-016(약관·환불 정책이 열어보기 단계를 적는다, 기존 조항 보강 포함), UX-open-to-unlock-03 default·terms(brief.md 5.3), UXDR-0002 새 약관 문장 2(brief.md 5.7), UXDR-0004 기존 조항 문장(brief.md 5.9), ADR-0003 2절 약관·환불 정책 페이지와 배포 순서 2. 첫 판 범위(환불 정책 페이지의 새 절 `OpenStepTermsSection`)는 main 에 있다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구매자는 환불 정책 「리포트가 열리는 때」·「청약철회가 제한되는 경우」 와 이용약관 「유료 콘텐츠」 에서 결제 기준이 아니라 열어보기 기준의 문장을 읽고, 새 절 문장 2 에서 "결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지" 를 읽는다. 두 페이지 어디에도 "168시간" 환불 기간과 결제 즉시 열림·제공 시작 문장이 없다. 운영자는 이 변경을 결과·궁합 페이지와 열어보기 코드 없이 배포 순서 2 로 따로 낸다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/open-step/legal-clause-messages.ts`: `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 다섯 칸을 UXDR-0004 2절 표(brief.md 5.9)와 글자 그대로 채우고 `getOpenStepLegalClauseMessages(locale)` 가 사전 `openStepLegal.*` 를 읽어 없는 로캘은 ko 로 낸다. `OpenStepClauseSentence.tsx` 는 element 에 맞는 칸 하나를 `ux.open_to_unlock.03.<element>` Key 와 함께 `span`(기본)·`p` 로 그린다. 둘 다 TASK-0a 스텁을 채운다.
  - `apps/web/app/[locale]/legal/[slug]/page.tsx`: 환불 정책(`REFUND_POLICY_SLUG` = `refund`)의 「리포트가 열리는 때」 문단과 「청약철회가 제한되는 경우」 첫 문장 자리, 이용약관(`TERMS_SLUG` = `terms`)의 「유료 콘텐츠」 두 문장 자리에 `OpenStepClauseSentence` 를 둔다. 기존 문단 안의 한 문장이면 그 문장만 갈고 같은 문단의 다른 문장(예: 이용약관 35행의 "같은 내용은 결과 주소에서 언제든 다시 볼 수 있습니다", 38행의 "결제 전에 미리보기로 …", 환불 정책 607행 끝의 법 조항 괄호)은 글자 그대로 둔다. 조항 제목, 같은 조항의 다른 문장, 그 밖의 조항은 바꾸지 않는다(UXDR-0004 2절, PRD 5절 Hold). 문장 자리를 고르는 방법(사전 문단을 문장 조각으로 나누는 꼴 등)은 구현이 정하고 PR 본문에 적는다.
  - 새 절 문장 2: `apps/web/i18n/legal/open-step-terms.json` 의 `clauseRefundWindow` 와 `OPEN_STEP_TERMS_MESSAGES_KO.clauseRefundWindow` 를 UXDR-0002 새 문구로 바꾼다(지금 값은 "결제 확인 시각부터 168시간(7일)"). 제목·문장 1·3 은 그대로다.
  - 사전: `openStepLegal.*` 를 TASK-0a 대응표가 정한 자리(권고 `apps/web/i18n/legal/open-step-terms.json` 과 같은 갈래)에 둔다. 다른 국가·언어 약관 파일(`apps/web/i18n/legal/<국가>.<언어>.json`)에 같은 뜻의 결제 기준 문장이나 168시간 표현이 있으면 같은 뜻의 열어보기 기준 번역으로 간다(UXDR-0004 2절). 고칠 파일과 줄은 TASK-0a 대응표의 검색 결과를 따른다.
  - 기존 payment-launch 약관 페이지 테스트의 기대값 가운데 UXDR-0004 로 바뀐 네 문장과 새 절 문장 2 만 고친다(테스트 계획 5절).
- PR 꼴(ADR-0003 2절 약관 배포 가지): 이 PR 은 약관 파일만 바꾼다. 약관 파일은 `apps/web/app/[locale]/legal/**`, `apps/web/i18n/legal/**`(ADR 의 `apps/web/messages/<locale>.json` 약관 키와 기존 약관 본문의 Source 자리, `context/TASK-0a.md` 4.2), `apps/web/components/open-step/{refund-policy-page.tsx,legal-clause-messages.ts,OpenStepClauseSentence.tsx,terms-messages.ts,OpenStepTermsSection.tsx}`, 그리고 이 파일들을 시험하는 비인수 테스트 파일이다. 커밋마다 이 안에서만 바꾸고 PR 은 squash 하지 않고 merge commit 으로 머지한다. 운영자가 배포 직전 운영 main 커밋 R 위에 이 PR 의 커밋을 `git cherry-pick -x` 로 얹어 배포 커밋 P2 를 만들기 때문이다.
- 명시적 제외 (non-goals): 결과·궁합 페이지·opengraph·서버 액션·`apps/web/app/api/**`·`apps/web/server/**`, 결제·계약 내용 화면(TASK-9), 새 약관 링크, 약관 적용일 공지 규칙(payment-launch TASK-5), 이용약관에 새 절 겹쳐 두기(UXDR-0004 2절), `previous`(바뀌기 전 판) 본문의 문장 고치기(3절 상류 확인 요청 1 의 답 전까지), 배포 체크리스트(TASK-8).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 첫 판 TC-open-to-unlock-027 의 절 구조(`section`·`h2`·`p` 셋), 다른 slug 페이지의 렌더, 국가·언어별 약관 선택(`docs/adr/0004-legal-by-country-and-language.md`), 기존 조항의 자리와 제목, `PreviousVersions` 의 표시.

## 3. 의존성

- 선행 task: TASK-0m, TASK-0b(이번 판 진입 웨이브. `legal-clause-messages.ts`·`OpenStepClauseSentence.tsx`·`refund-policy-page.tsx` 스텁과 TC-open-to-unlock-060~063 이 main 에 있어야 한다, INDEX N절)
- 외부 자원·결정:
  - 상류 확인 요청 1(INDEX N절, QA·PO): 승인된 TC-open-to-unlock-062·063 은 페이지 전체에서 (가) `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 다섯 문장이 0건이고 (나) `LEGAL_TIMING_PATTERNS` 에 맞는 문장 조각이 모두 "열어보기" 를 담기를 요구한다. 지금 Source 에서는 (가) legal 페이지가 같은 페이지 아래 `PreviousVersions` 로 그리는 `previous`(바뀌기 전 판, `KR.ko.json` 136·137·660·666행)에 다섯 문장이 있고 개정하면 지금 판도 `previous` 로 옮겨진다. (나) UXDR-0004 가 그대로 두라는 조항 제목 「청약철회가 제한되는 경우」(`h2`)와 같은 조항 둘째 문장 "결제 화면에서 결제 전에 청약철회가 제한된다는 사실을 알리고 …"(608행), 조항 제목 「청약철회 제한과 관계없이 환불받는 경우」(612행)가 `/청약철회[^.]*제한/` 에 맞고 "열어보기" 를 담지 않는다. 권고: 테스트 계획이 TC-open-to-unlock-062·063 의 판정 범위를 지금 판 본문(`PreviousVersions` 밖)으로 좁히고 (나) 는 조항 제목 요소와 때를 적지 않는 Hold 문장을 빼도록 고친다. 바뀌기 전 판의 글을 고치면 지난 계약 조건 기록이 바뀌기 때문이다. 답이 오기 전에 이 task 는 1·2절 범위를 구현하고, V3 의 두 TC 가 (가)·(나) 의 까닭으로만 실패하면 실패 줄과 까닭을 PR 본문에 적고 blocked 로 둔다.
  - 지침 대조(REQ-open-to-unlock-018)나 payment-launch TASK-5 의 최종 법률 문장이 바뀌면 UXDR-0002·0004 대로 화면 명세 표를 먼저 고치는 CR 을 거친다.
  - 운영 배포(ADR-0003 2절 배포 순서 2)는 사람이 TASK-8 체크리스트 (2) 의 약관 배포 가지(뿌리 R = 배포 직전 운영 main 커밋, 약관 커밋만 `git cherry-pick -x`, 배포 전 확인 셋)로 한다. V6 의 P2' 는 이 PR 시점에 그 절차가 서는지 보는 시험이다.
  - 상류 확인 요청 8(INDEX N절): R 에 첫 판 약관 파일이 없고 그 파일을 만든 main 커밋이 약관 밖 파일을 함께 바꿨으면 약관 커밋만 얹는 절차가 서지 않는다. V6 (나) 에서 그런 커밋이 나오면 blocked 로 둔다.

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-027·061 이 통과한다. `OPEN_STEP_TERMS_MESSAGES_KO.clauseRefundWindow` 가 UXDR-0002 새 문장 2 와 같고 "다음 날을 1일로 세어 7일째" 와 "23:59:59" 를 담으며 절에 "168시간" 이 없다. `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 다섯 칸과 `getOpenStepLegalClauseMessages('ko'|'xx')` 가 UXDR-0004 표와 같고 `OpenStepClauseSentence` 여덟 렌더가 Key 하나와 그 칸 값 하나를 `span`·`p` 로 그린다.
- [ ] V2 [widget]: 같은 명령에서 TC-open-to-unlock-060 이 통과한다. `refundPolicyPageElement('ko')` 전체 텍스트에 약관 문장 1·2·3 이 하나씩 있고 `/168\s*시간/` 이 없으며 `open_terms` 앞에 기존 조항 텍스트가 있다.
- [ ] V3 [widget]: 같은 명령에서 TC-open-to-unlock-062·063 이 통과한다. 두 페이지 전체에 결제 기준 다섯 문장이 0건이고, `refund_clause_open_timing`·`refund_clause_withdrawal_limit` 는 환불 정책에만, `terms_clause_content_kind`·`terms_clause_withdrawal_limit` 는 이용약관에만 하나씩 있으며 각 Key 앞 마지막 조항 제목이 「리포트가 열리는 때」·「청약철회가 제한되는 경우」·「유료 콘텐츠」 다. 상류 확인 요청 1 의 답이 판정 범위를 바꾸면 그 답의 TC 판으로 본다.
- [ ] V4 [integration]: 비인수 테스트가 약관 페이지 기본 export 를 `refund`·`terms`·그 밖의 slug 하나로 `ko` 렌더해, 고친 네 문장 밖의 기존 문단 텍스트와 조항 제목이 이 PR 전 main 렌더와 글자 그대로 같고(문단 수·순서 포함) 다른 slug 의 HTML 이 바뀌지 않았음을 확인하고 통과한다. payment-launch 약관 페이지 테스트가 네 문장·새 절 문장 2 밖의 기대값 변경 없이 통과한다(`git diff main -- '*.test.*'` 의 기대값 변경 줄마다 UXDR-0002·0004 근거 줄을 PR 본문에 적는다).
- [ ] V5 [device]: device_manual TC-open-to-unlock-028·064 가 열 두 URL(운영 도메인 `ko` 의 `/legal/refund`·`/legal/terms`)과 브라우저 찾기 검색어(다섯 문장, "결제가 끝나", "결제와 동시에", "168")를 PR 본문에 적고, 로컬 `next dev` 에서 두 경로를 열어 새 절·고친 조항이 보이는 화면 캡처와 검색어별 건수를 PR 에 붙인다. 운영 배포본 서명은 배포 순서 2 뒤 사람이 한다(테스트 계획 N절 6).
- [ ] V6 [static]: 약관 배포 가지(ADR-0003 2절, 7절 P2 줄)로 이 PR 을 낼 수 있는지 본다. (가) `git diff --name-only main...HEAD` 와 `git log --format=%H main..HEAD` 의 커밋마다 `git show --name-only --format= <커밋>` 이 2절 「PR 꼴」 의 약관 파일 안에만 있고, PR 본문 첫 줄에 "squash 하지 말고 merge commit 으로 머지" 가 있다. (나) 뿌리 R 은 지금 운영에 선 main 커밋이다. TASK-8 체크리스트 (2) 가 정한 운영 배포 기록에서 읽고, 워커가 읽을 수 없으면 사람에게 받아 출처와 함께 적는다. 첫 판 TASK-7 머지 커밋이나 그 밖의 옛 커밋을 뿌리로 쓰지 않는다(ADR-0003 4절 G). R 에서 딴 시험 가지에 `git log --reverse --no-merges --format=%H R..HEAD -- 'apps/web/app/[locale]/legal' apps/web/i18n/legal apps/web/components/open-step/refund-policy-page.tsx apps/web/components/open-step/legal-clause-messages.ts apps/web/components/open-step/OpenStepClauseSentence.tsx apps/web/components/open-step/terms-messages.ts apps/web/components/open-step/OpenStepTermsSection.tsx` 가 낸 커밋(R 에 없는 TASK-0a 약관 스텁 커밋과 이 PR 커밋, R 에 첫 판이 없으면 첫 판 약관 커밋)을 그 순서로 `git cherry-pick -x` 해 P2' 를 만든다. 낸 커밋마다 `git show --name-only --format=` 이 약관 파일 안에만 있다. 밖을 함께 바꾼 커밋이 나오면 P2' 를 만들지 않고 그 커밋과 파일을 PR 본문에 적어 blocked 로 둔다. (다) `git merge-base --is-ancestor R P2'` 가 종료 코드 0 이고, `git diff --name-only R P2'` 가 약관 파일 안에만 있으며, `git diff R P2' -- apps/web/i18n/legal` 에서 바뀐 값이 약관 절 문구(`open-step-terms.json`)·`openStepLegal.*` 키와 UXDR-0004 로 고친 기존 약관 본문 값뿐이다. P2' 를 체크아웃한 깨끗한 작업트리에서 CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. (라) R sha 와 그 출처, P2' sha, 얹은 커밋 목록과 순서, (다) 의 확인과 다섯 명령 결과를 PR 본문 끝에 적는다. P2' 는 밀어 올리지 않고 main 에 머지하지 않는다. 운영 배포의 P2 는 사람이 배포 직전에 운영 커밋을 다시 읽어 TASK-8 체크리스트 (2) 대로 새로 만든다(배포 전 확인 (1) 은 그때 한다).
- [ ] V7 [static]: `rg -n "결제가 끝나|결제와 동시에|168\s*시간" apps/web/i18n/legal apps/web/components/open-step apps/web/app/[locale]/legal` 출력의 줄마다 처리(고침, `previous` 블록이라 상류 확인 요청 1 대기, 때를 적지 않는 Hold 문장)가 PR 본문에 있다. `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 새 절과 고친 조항은 한 배포에 함께 낸다(UXDR-0004 2절). 새 절만 먼저 나가면 한 페이지가 맞서는 두 기준을 적는다. 그래서 이번 판의 새 절 문장 2 변경과 기존 조항 고치기를 한 task 에 둔다.
- 이번 판 배포 순서 2 는 main 머리로 낼 수 없다. main 에 첫 판 TASK-2·TASK-4(결과·궁합 페이지와 route handler 변경)가 이미 들어 있기 때문이다. ADR-0003 2절은 그 대신 배포 직전 운영 main 커밋 R 위에 약관 커밋만 `git cherry-pick -x` 로 얹은 P2 를 내게 했다(Q-open-to-unlock-30). 그래서 이 PR 은 약관 파일만 바꾸고(2절 「PR 꼴」) V6 이 P2' 로 그 절차를 미리 돌린다. 운영 배포 절차는 TASK-8 (2) 다.
- 2026-10-13 S4a 반복 2(findings `TASK-open-to-unlock-7|plan-infra-03`): 반복 1 의 V6 은 ADR-0003 4절 G 가 거절한 방법(첫 판 TASK-7 머지 커밋에서 딴 가지에 파일을 옮김)으로 시험하고 CIC-0001 명령 가운데 둘만 돌렸다. V6 을 R + `git cherry-pick -x` + 확인(ADR 2절 (2)·(3)) + CIC-0001 다섯 명령으로 바꾸고, 2절에 「PR 꼴」 을 더했다.
- ADR-0003 2절은 다른 로캘 기존 조항의 번역 값을 TASK-0a 가 정해 사전에 두라고 했다. 이 계획은 TASK-0a 가 렌더를 바꾸지 않도록 사전 쓰기를 이 task 로 옮겼고 TASK-0a 는 고칠 파일·줄의 검색 결과만 대응표에 적는다.
- 둘째 문장 끝 구절("문의한 뒤 환불 처리 전에 열어보기를 누르면 환불되지 않습니다")은 REQ-open-to-unlock-010·AC-open-to-unlock-028 과 맞추려고 둔 것이라 빼지 않는다.
- 2026-10-13 재계획: 이 task 는 첫 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-7-5bdf20d73ff0`). PRD 의 REQ-open-to-unlock-016 보강·AC-open-to-unlock-041, UXDR-0002 새 문장 2·UXDR-0004, ADR-0003 6절의 `legal-clause-messages.ts`·`OpenStepClauseSentence`·`termsPageElement` 로 다시 열었다.
