<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-22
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

# TASK-7: 환불 정책·이용약관 지금 판 본문의 결제 기준 문장 넷과 새 절 문장 2 를 열어보기·날 단위 기준으로 갈고(법 조항 괄호는 고친 문장 안) 「이전 판」 접힘에 Key 를 달아 약관 파일만 따로 낼 수 있게 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-016(약관·환불 정책이 열어보기 단계를 적는다, 지금 판 본문의 기존 조항 보강 포함), UX-open-to-unlock-03 default·terms(brief.md 5.3 과 `context/TASK-0b.md` 3절의 접힘 Key 둘), UXDR-0002 새 약관 문장 2(brief.md 5.7), UXDR-0004 기존 조항 문장·지금 판 본문 범위·법 조항 괄호 자리(brief.md 5.9, `context/TASK-0b.md` 3절, Q-open-to-unlock-33), ADR-0003 2절 약관·환불 정책 페이지·법 조항 괄호·「이전 판」 접힘·약관 배포 가지와 6절 `currentVersionBodyText`(`context/TASK-0a.md` 2.3·3.3). 첫 판 범위(환불 정책 페이지의 새 절 `OpenStepTermsSection`)는 epic root 에 있다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구매자는 환불 정책 「리포트가 열리는 때」·「청약철회가 제한되는 경우」 와 이용약관 「유료 콘텐츠」 에서 결제 기준이 아니라 열어보기 기준의 문장을 읽고, 「청약철회가 제한되는 경우」 문장은 "…제한됩니다(전자상거래법 제17조 제2항 제5호)." 로 마침표가 한 번만 찍힌다. 새 절 문장 2 에서 "결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지" 를 읽는다. 두 페이지의 지금 판 본문 어디에도 "168시간" 환불 기간과 결제 즉시 열림·제공 시작 문장이 없다. 페이지 아래 「이전 판」 접힘은 지난 판 글 그대로 보인다. 운영자는 이 PR 의 약관 파일만 운영 커밋 위에 경로로 가져와 배포 순서 2 로 따로 낸다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/open-step/legal-clause-messages.ts`: `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 다섯 칸을 UXDR-0004 2절 표(brief.md 5.9)와 글자 그대로 채운다. `refundClauseWithdrawalLimit` 은 "열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호)." 다(Q-open-to-unlock-33). `getOpenStepLegalClauseMessages(locale)` 가 사전 `openStepLegal.*` 를 읽어 없는 로캘은 ko 로 낸다. `OpenStepClauseSentence.tsx` 는 element 에 맞는 칸 하나를 `ux.open_to_unlock.03.<element>` Key 와 함께 `span`(기본)·`p` 로 그린다. 둘 다 2026-10-13 판 TASK-0a 스텁을 채운다.
  - `apps/web/app/[locale]/legal/[slug]/page.tsx`: 환불 정책(`REFUND_POLICY_SLUG` = `refund`)의 「리포트가 열리는 때」 문단과 「청약철회가 제한되는 경우」 첫 문장 자리, 이용약관(`TERMS_SLUG` = `terms`)의 「유료 콘텐츠」 두 문장 자리에 `OpenStepClauseSentence` 를 둔다. 기존 문단 안의 한 문장이면 그 문장만 갈고 같은 문단의 다른 문장(예: 이용약관 35행의 "같은 내용은 결과 주소에서 언제든 다시 볼 수 있습니다", 38행의 "결제 전에 미리보기로 …")은 글자 그대로 둔다. 「청약철회가 제한되는 경우」 자리는 `apps/web/i18n/legal/KR.ko.json` 607행 문단의 "결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호)." 를 괄호와 끝 마침표까지 통째로 `refund_clause_withdrawal_limit` 로 갈고, 컴포넌트 앞뒤에 괄호·마침표를 따로 남기거나 붙이지 않는다(ADR-0003 2절, UXDR-0004 2절, `context/TASK-0a.md` 4.4). 괄호가 다른 사전 키나 JSX 조각으로 따로 있으면 그 조각을 이 자리에서 뺀다. 조항 제목, 같은 조항의 다른 문장, 그 밖의 조항은 바꾸지 않는다(UXDR-0004 2절, PRD 5절 Hold). 문장 자리를 고르는 방법(사전 문단을 문장 조각으로 나누는 꼴 등)은 구현이 정하고 PR 본문에 적는다.
  - 「이전 판」 접힘(`apps/web/components/PreviousVersions.tsx`, `context/TASK-0a.md` 4.3): 컨테이너 `<details>` 에 `data-ux-key="ux.open_to_unlock.03.previous_versions"`, 접힘 제목 `<summary>` 에 `data-ux-key="ux.open_to_unlock.03.previous_versions_label"` 만 더한다. 자리·`className`·여닫기 동작·판 제목·안의 지난 판 글(`apps/web/i18n/legal/*.json` 의 `previous`·`previousLabel`, 예: `KR.ko.json` 666행)은 바꾸지 않는다(Q-open-to-unlock-31, UXDR-0004 2절). 이 파일은 `refund-policy-page.tsx` 를 import 하지 않는다(그 파일이 legal `Page` 를 import 해 고리가 생긴다). Key 문자열은 리터럴로 둔다.
  - `apps/web/components/open-step/refund-policy-page.tsx`: TASK-0a 스텁 `currentVersionBodyText` 의 몸체를 ADR-0003 6절 주석대로 채운다(root 의 깊은 복제에서 `[data-ux-key="ux.open_to_unlock.03.previous_versions"]` 요소를 모두 떼고 남은 `textContent`, 없으면 전체, root 무변경).
  - 새 절 문장 2: `apps/web/i18n/legal/open-step-terms.json` 의 `clauseRefundWindow` 와 `OPEN_STEP_TERMS_MESSAGES_KO.clauseRefundWindow` 를 UXDR-0002 새 문구로 바꾼다(지금 값은 "결제 확인 시각부터 168시간(7일)"). 제목·문장 1·3 은 그대로다.
  - 사전: `openStepLegal.*` 는 `apps/web/i18n/legal/` 안(권고 `open-step-terms.json` 과 같은 갈래)에 둔다. `apps/web/i18n/<locale>/ui.json`·`apps/web/i18n/open-step.json` 같은 공용 사전에 두지 않는다. 공용 사전에 두면 약관 파일만 경로로 가져오는 배포 가지에 다른 task 키가 함께 실린다(`context/TASK-0a.md` 4.3 메시지 사전 행). 다른 국가·언어 약관 파일(`apps/web/i18n/legal/<국가>.<언어>.json`)의 지금 판 본문에 같은 뜻의 결제 기준 문장이나 168시간 표현이 있으면 같은 뜻의 열어보기 기준 번역으로 간다(UXDR-0004 2절). 다른 로캘의 `openStepLegal.refundClauseWithdrawalLimit` 도 같은 자리에 법 조항 괄호를 담아 마침표가 한 번만 찍히게 한다(ADR-0003 N절 2026-10-22). `previous` 안은 어느 로캘에서도 고치지 않는다.
  - 인수 테스트 경로 밖의 기존 약관 테스트(`apps/web/lib/__tests__/legalPageRefundSection.test.ts` 등) 가운데 UXDR-0004 로 바뀐 네 문장·법 조항 괄호 자리·새 절 문장 2·새 Key 때문에 깨지는 기대값만 고친다(테스트 계획 5절). 지금 그 파일 54행은 지금 판 옛 문장을, 79행은 이용약관에 `ux.open_to_unlock.03` 이 없기를 기대한다. 괄호를 따로 된 조각으로 기대하는 줄이 있으면 괄호가 고친 문장 안 마침표 앞에 든 꼴로 고친다.
- 약관 파일(ADR-0003 2절, `context/TASK-0a.md` 4.3): `apps/web/app/[locale]/legal/[slug]/page.tsx`, `apps/web/components/PreviousVersions.tsx`, `apps/web/components/open-step/{refund-policy-page.tsx,legal-clause-messages.ts,OpenStepClauseSentence.tsx,terms-messages.ts,OpenStepTermsSection.tsx}`, `apps/web/i18n/legal/*.json`. 이 PR 이 `apps/web/lib/legal.ts` 를 바꾸면 그 파일도 든다. 테스트 파일은 들지 않는다. 이 PR 은 약관 파일과 그 파일을 시험하는 비인수 테스트 파일만 바꾼다. 약관 파일이 이 PR 에서 새 약관 밖 모듈을 import 하지 않는다. PR 본문에 확정한 약관 파일 목록을 적는다. TASK-8 이 머지한 `deploy-checklist.md` 「약관 파일 목록」 과 견줘 같은지 적고, 다르면 다른 경로를 적어 TASK-8 을 다시 여는 재계획으로 돌린다(체크리스트는 이 task 범위 밖이다).
- 명시적 제외 (non-goals): 결과·궁합 페이지·opengraph·서버 액션·`apps/web/app/api/**`·`apps/web/server/**`, 결제·계약 내용 화면(TASK-9), 새 약관 링크, 약관 적용일 공지 규칙과 `previous` 에 판을 더하는 일(payment-launch TASK-5), 이용약관에 새 절 겹쳐 두기(UXDR-0004 2절), 이용약관 「유료 콘텐츠」 청약철회 제한 문장 뒤에 괄호 더하기(UXDR-0004 N절 상류 확인 요청, 지금 결정은 "그대로"), 「이전 판」 접힘 안 지난 판 글 고치기(Q-open-to-unlock-31 답 "지난 판 그대로"), 배포 체크리스트(TASK-8), 인수 테스트 파일(TASK-0b), Product 저장소의 어느 경로(2026-10-21 `scope_violation`).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 첫 판 TC-open-to-unlock-027 의 절 구조(`section`·`h2`·`p` 셋), 다른 slug 페이지의 렌더, 국가·언어별 약관 선택(`docs/adr/0004-legal-by-country-and-language.md`), 기존 조항의 자리와 제목, `PreviousVersions` 의 자리·여닫기·판 제목·지난 판 글.

## 3. 의존성

- 선행 task: TASK-0m, TASK-0b(이 판 진입 웨이브. 괄호 판정·대조 (마)로 고친 TC-open-to-unlock-061·062 가 epic root 에 있어야 한다. 2026-10-21 판의 `PREVIOUS_VERSIONS_UX_KEY`·`currentVersionBodyText` 스텁과 TC-open-to-unlock-060~063 은 이미 epic root 에 있다. TASK-0b 가 TASK-0a 를 기다린다)
- 외부 자원·결정:
  - 지침 대조(REQ-open-to-unlock-018)나 payment-launch TASK-5 의 최종 법률 문장이 바뀌면 UXDR-0002·0004 대로 화면 명세 표를 먼저 고치는 CR 을 거친다. UXDR-0004 N절 상류 확인 요청(이용약관 문장 뒤 괄호)이 답을 받아 terms 문장이 바뀌면 S3 가 먼저 바뀐 뒤 이 task 가 `termsClauseWithdrawalLimit` 값을 따른다.
  - 운영 배포(ADR-0003 2절 배포 순서 2)는 사람이 TASK-8 체크리스트 (2) 의 약관 배포 가지(뿌리 R = 배포 직전 운영 main 커밋, epic root 끝 E 의 약관 파일만 `git checkout E -- <약관 파일>`, P2 로컬 게이트, 배포 전 확인 셋)로 한다. V6 의 P2' 는 이 PR 시점에 그 절차가 서는지 보는 시험이다. 배포 순서 2 는 아직 나가지 않았으므로 이 PR 이 머지된 E 에서 P2 를 만든다(ADR-0003 N절 배포 영향).
  - 상류 확인 요청 10(INDEX N절, 테스트 계획 N절 22·24): P2 는 테스트 파일을 가져오지 않아 R 에 있는 기존 약관 테스트가 옛 기대값(옛 문장, 따로 된 괄호 조각)으로 P2 로컬 게이트를 깨뜨릴 수 있다. 답이 오기 전에 이 task 는 V6 에서 실제로 깨지는 테스트와 줄을 적는 데까지 하고 배포 방법은 정하지 않는다.

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-027·061 이 통과한다. `OPEN_STEP_TERMS_MESSAGES_KO.clauseRefundWindow` 가 UXDR-0002 새 문장 2 와 같고 "다음 날을 1일로 세어 7일째" 와 "23:59:59" 를 담으며 절에 "168시간" 이 없다. `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 다섯 칸과 `getOpenStepLegalClauseMessages('ko'|'xx')` 가 UXDR-0004 표와 같고, `refundClauseWithdrawalLimit` 이 "(전자상거래법 제17조 제2항 제5호)." 로 끝나며 `/\.\s*\(/`·`/\.\s*\.$/` 가 맞지 않는다. `OpenStepClauseSentence` 여덟 렌더가 Key 하나와 그 칸 값 하나를 `span`·`p` 로 그리고(`refund_clause_withdrawal_limit` 렌더 텍스트가 괄호까지 담는다), 네 값의 때 문장 셋이 모두 "열어보기" 를 담는다.
- [ ] V2 [widget]: 같은 명령에서 TC-open-to-unlock-060 이 통과한다. `refundPolicyPageElement('ko')` 의 지금 판 본문 글(`currentVersionBodyText`)에 약관 문장 1·2·3 이 하나씩 있고 `/168\s*시간/` 이 없으며 `open_terms` 앞에 기존 조항 텍스트가 있고 렌더가 테스트 계획 1절 접힘 자리 확인(접힘 Key 하나, 접힘 제목 Key 하나, 접힘 안에 고친 문장·새 절 Key 없음, 그 Key 들이 접힘보다 앞)을 지난다.
- [ ] V3 [widget]: 같은 명령에서 TC-open-to-unlock-062·063 이 통과한다. 두 페이지 지금 판 본문 글에 결제 기준 다섯 문장이 0건이고, `refund_clause_open_timing`·`refund_clause_withdrawal_limit` 는 환불 정책에만, `terms_clause_content_kind`·`terms_clause_withdrawal_limit` 는 이용약관에만 하나씩 있으며 각 Key 앞 마지막 조항 제목이 「리포트가 열리는 때」·「청약철회가 제한되는 경우」·「유료 콘텐츠」 다. 지금 판 본문의 때 문장이 모두 "열어보기" 를 담는다. 환불 정책 렌더에서 `refund_clause_withdrawal_limit` 뒤로 처음 오는 비지 않은 텍스트 노드가 `(`·`.` 로 시작하지 않고 그 요소를 담은 블록 요소 텍스트에 `/다\.\s*\(전자상거래법/`·`/\)\.\s*\./` 이 맞지 않는다(TC-open-to-unlock-062 괄호 판정).
- [ ] V4 [integration]: 비인수 테스트가 약관 페이지 기본 export 를 `refund`·`terms`·그 밖의 slug 하나로 `ko` 렌더해, 고친 네 문장(「청약철회가 제한되는 경우」 는 뒤 법 조항 괄호까지 한 자리) 밖의 지금 판 기존 문단 텍스트와 조항 제목이 이 PR 의 base(epic root) 렌더와 글자 그대로 같고(문단 수·순서 포함), 「이전 판」 접힘 HTML 이 base 와 `data-ux-key` 속성 둘만 다르며(지난 판 글 그대로), 다른 slug 의 HTML 이 바뀌지 않았음을 확인하고 통과한다. 환불 정책 HTML 에서 "전자상거래법 제17조 제2항 제5호" 가 지금 판 본문에 한 번만 나온다. 기존 약관 페이지 테스트가 네 문장·괄호 자리·새 절 문장 2·새 Key 밖의 기대값 변경 없이 통과한다(`git diff origin/epic/open-to-unlock -- '*.test.*'` 의 기대값 변경 줄마다 UXDR-0002·0004·UX-open-to-unlock-03 4절 근거 줄을 PR 본문에 적는다).
- [ ] V5 [device]: device_manual TC-open-to-unlock-028·064 가 열 두 URL(운영 도메인 `ko` 의 `/legal/refund`·`/legal/terms`)과 브라우저 찾기 검색어(다섯 문장, "결제가 끝나", "결제와 동시에", "168", "전자상거래법")를 PR 본문에 적고, 로컬 `next dev` 에서 두 경로를 열어 새 절·고친 조항이 보이는 화면 캡처와 검색어별 건수를 지금 판 본문과 「이전 판」 접힘 안으로 나눠 PR 에 붙인다. 「청약철회가 제한되는 경우」 문장 끝을 확대한 캡처로 마침표가 한 번만 찍힌 것을 보인다. 운영 배포본 서명은 배포 순서 2 뒤와 5 뒤에 사람이 한다(테스트 계획 N절 6).
- [ ] V6 [static]: 약관 배포 가지(ADR-0003 2절, 7절 P2 단락)로 이 PR 을 낼 수 있는지 P2' 로 본다. (가) `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 2절 「약관 파일」 과 그 파일을 시험하는 비인수 테스트 파일, 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-7.md` 안에만 있고, 세션이 Product 저장소에 쓴 파일이 0개다. (나) 뿌리 R 은 지금 운영에 선 main 커밋이다. TASK-8 체크리스트 (2) 가 정한 운영 배포 기록에서 읽고, 워커가 읽을 수 없으면 사람에게 받아 출처와 함께 적는다. 첫 판 TASK-7 머지 커밋이나 그 밖의 옛 커밋을 뿌리로 쓰지 않는다(ADR-0003 4절 G). 가져올 곳은 이 PR 의 HEAD(머지 뒤 E 가 될 약관 파일 상태)다. R 에서 딴 시험 가지에서 `git checkout <PR HEAD> -- <약관 파일 목록>` 으로 가져와 커밋 하나를 만든 것이 P2' 다. 머지된 커밋을 `git cherry-pick` 하지 않는다(ADR-0003 4절 H). `git ls-tree -r --name-only R -- apps/web/messages` 가 빈 출력이면 사전 키 갈기(jq)는 해당 없음이라고 적는다. (다) `git merge-base --is-ancestor R P2'` 가 종료 코드 0 이고 `git diff --name-only R P2'` 가 약관 파일 안에만 있다. P2' 를 체크아웃한 깨끗한 작업트리에서 CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)을 이 순서로 돌려 종료 코드를 적는다. 약관 파일이 R 에 없거나 다른 꼴인 약관 밖 모듈을 불러 깨지면 이 PR 에서 그 의존을 걷어 다시 돌리고, 걷을 수 없으면 그 모듈·줄을 PR 본문에 적어 blocked 로 둔다(ADR-0003 2절 「만든 뒤 빌드」). 두 번째 명령이 R 에 있는 기존 약관 테스트의 옛 기대값(옛 문장, 따로 된 법 조항 괄호 조각, 이용약관 Key 없음)으로만 실패하면 그 테스트 파일·줄·기대값을 적고, 그 파일만 `--exclude` 에 더한 같은 명령이 종료 코드 0 임을 함께 적는다(상류 확인 요청 10 의 근거. 배포 방법을 정하는 것은 아니다). 그 밖의 실패는 0건이다. (라) R sha 와 그 출처, P2' sha, 가져온 파일 목록, (다) 의 확인과 다섯 명령 결과를 PR 본문 끝에 적는다. P2' 는 밀어 올리지 않고 어느 가지에도 머지하지 않는다. 운영 배포의 P2 는 사람이 배포 직전에 운영 커밋과 E 를 다시 읽어 TASK-8 체크리스트 (2) 대로 새로 만든다(배포 전 확인 (1) 은 그때 한다).
- [ ] V7 [static]: `rg -n "결제가 끝나|결제와 동시에|168\s*시간|전자상거래법" apps/web/i18n/legal apps/web/components/open-step apps/web/components/PreviousVersions.tsx 'apps/web/app/[locale]/legal'` 출력의 줄마다 처리(고침, `previous` 안의 지난 판 글이라 그대로, 때를 적지 않는 Hold 문장, 고친 문장 안의 법 조항 괄호)가 PR 본문에 있고 지금 판 본문 자리에서 고치지 않은 줄이 0 이다. 같은 경로에서 `rg -n "다\.\s*\(전자상거래법|\)\.\s*\." ` 이 낸 줄 가운데 `previous` 밖(지금 판 본문 자리)의 줄이 0 이다. `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 PR 에서 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 새 절과 고친 조항은 한 배포에 함께 낸다(UXDR-0004 2절). 새 절만 먼저 나가면 한 페이지가 맞서는 두 기준을 적는다. 그래서 새 절 문장 2 변경, 기존 조항 고치기, 법 조항 괄호 자리, 접힘 Key 를 한 task 에 둔다. 접힘 Key 가 빠지면 개정 약관 확인(TC-open-to-unlock-060·062·063)이 지난 판 글 때문에 red 다.
- 배포 순서 2 는 epic root 머리로 낼 수 없다. epic root 와 main 에 결과·궁합 페이지와 route handler 변경이 이미 들어 있기 때문이다. ADR-0003 2절은 배포 직전 운영 main 커밋 R 위에 epic root 끝 E 의 약관 파일만 경로로 가져온 P2 를 내게 했다(Q-open-to-unlock-30·32). 그래서 이 PR 은 약관 파일이 약관 밖 변경에 기대지 않게 두고 V6 이 P2' 로 그 절차를 미리 돌린다. 운영 배포 절차는 TASK-8 (2) 다.
- ADR-0003 2절은 다른 로캘 기존 조항의 번역 값을 TASK-0a 가 정해 사전에 두라고 했다. 이 계획은 TASK-0a 가 렌더를 바꾸지 않도록 사전 쓰기를 이 task 로 옮겼고 TASK-0a 는 고칠 파일·줄의 검색 결과만 대응표에 적는다.
- 둘째 문장 끝 구절("문의한 뒤 환불 처리 전에 열어보기를 누르면 환불되지 않습니다")은 REQ-open-to-unlock-010·AC-open-to-unlock-028 과 맞추려고 둔 것이라 빼지 않는다.
- 2026-10-13 재계획: 이 task 는 첫 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-7-5bdf20d73ff0`). PRD 의 REQ-open-to-unlock-016 보강·AC-open-to-unlock-041, UXDR-0002 새 문장 2·UXDR-0004, ADR-0003 6절의 `legal-clause-messages.ts`·`OpenStepClauseSentence`·`termsPageElement` 로 다시 열었다.
- 2026-10-21 재계획: 2026-10-14 워커가 `needs_human` 으로 멈췄다(PR #79 draft, 세션 fc2cfac0-3b6b-443e-8bc6-7abb2c53e50e). 까닭 둘이 사람 답으로 닫혔다. (1) 지난 판 글의 옛 문장 때문에 인수 TC 둘이 실패: Q-open-to-unlock-31 답 "지난 판 그대로" 로 판정 범위를 지금 판 본문으로 좁히고 접힘 Key 둘과 `currentVersionBodyText` 를 더했다. (2) 약관 밖 파일을 함께 바꾼 머지된 커밋 셋 때문에 cherry-pick 배포 가지를 만들지 못함: Q-open-to-unlock-32 답으로 ADR-0003 2절이 경로 가져오기로 바뀌었다.
- 2026-10-22 재계획: 2026-10-21 PR #84(head `59225f3`)에서 두 가지가 나왔다. (1) 환불 정책 「청약철회가 제한되는 경우」 문단이 "…제한됩니다.(전자상거래법 제17조 제2항 제5호)." 로 마침표가 두 번 찍혔다. 확정 문장이 마침표로 끝나는데 `KR.ko.json` 607행 문단의 괄호를 남겼기 때문이다. Q-open-to-unlock-33 답 "확정 문장에 괄호 넣기" 로 UXDR-0004·UX-open-to-unlock-03·ADR-0003 2절·6절이 확정 문장에 괄호를 넣었고 테스트 계획 N절 24 가 TC-open-to-unlock-061·062 에 괄호 판정과 대조 (마)를 더했다. 그래서 2절의 "607행 끝의 법 조항 괄호는 그대로 둔다" 를 "괄호까지 통째로 간다" 로 바꾸고, V1·V3·V4·V5·V7 에 괄호 판정을, V6 (가)·(다) 에 Product 쓰기 0과 괄호 조각 기대값을 더했다. (2) 검증이 `scope_violation` 으로 막았다(아래 기록). 근거의 `harness_write` 두 경로(Product `decisions/adr/0005-kst-period-and-deterministic-content.md`·`0006-period-products-and-open-step.md`)는 이 에픽의 경로가 아니다. 이 계획은 그 쓰기를 이 task 범위 밖으로 두고(2절 제외, V6 (가)) 상태를 todo 로 되돌렸다. PR #84 는 Product 쓰기가 PR 과 세션에 남지 않게 정리한 뒤 이 판 범위로 이어 쓰거나 닫고 새로 연다. 같은 세션에서 다른 에픽 산출물을 쓴 것이면 그 세션 기록을 L0·사람이 본다(INDEX N절 상류 확인 요청 12).

### blocked 사유 (2026-10-21)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #84 · head 59225f3 · scope: {"foreign": [{"evidence": "harness_write:hw-20261021095318-79396-783e5ba3", "kind": "cross_epic", "path": "decisions/adr/0005-kst-period-and-deterministic-content.md", "repo": "product"}, {"evidence": "harness_write:hw-20261021095318-79396-783e5ba3", "kind": "cross_epic", "path": "decisions/adr/0006-period-products-and-open-step.md", "repo": "product"}, {"evidence": "harness_write:hw-2026102109531… · 검증: sdlc_task_verify (2026-10-21)
