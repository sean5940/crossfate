<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-10
last-reviewed: 2026-10-22
status: done
epic-key: open-to-unlock
task-id: TASK-7
deps: [TASK-0m, TASK-0a, TASK-0b]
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
evidence: verify-open-to-unlock-TASK-7-d54ab140582a-r1
---

# TASK-7: 한국 약관 판(KR.ko) 환불 정책·이용약관 지금 판 본문의 결제 기준 문장 넷을 렌더할 때 열어보기 기준으로 갈고(법 조항 괄호는 고친 문장 안) 새 절 문구를 별도 파일 둘에 두며 「이전 판」 접힘에 Key 를 달아 약관 파일만 따로 낼 수 있게 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-open-to-unlock-016(한국 약관 판의 약관·환불 정책이 열어보기 단계를 적는다, 지금 판 본문의 기존 조항 보강 포함), UX-open-to-unlock-03 default·terms(brief.md 5.3, `context/TASK-0b.md` 3절의 1절 단락과 접힘 Key 둘), UXDR-0002 새 약관 문장 1·2·3 과 문구 파일 자리(brief.md 5.7), UXDR-0004 기존 조항 문장·지금 판 본문 범위·법 조항 괄호 자리·KR.ko 판만 고침(brief.md 5.9), ADR-0003 2절 약관·환불 정책 페이지(KR.ko 판에서만 바꾸기, 렌더 갈기, `KR.ko.json` 무변경)·약관 배포 가지와 6절 `OPEN_STEP_LEGAL_EDITION`·두 getter·별도 파일 둘·`currentVersionBodyText`(`context/TASK-0a.md` 2.3·3.3·4.5).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 한국 약관 판(`ko`) 구매자는 환불 정책 「리포트가 열리는 때」·「청약철회가 제한되는 경우」 와 이용약관 「유료 콘텐츠」 에서 결제 기준이 아니라 열어보기 기준의 문장을 읽고, 「청약철회가 제한되는 경우」 문장은 "…제한됩니다(전자상거래법 제17조 제2항 제5호)." 로 마침표가 한 번만 찍힌다. 환불 정책 새 절에서 UXDR-0002 문장 1·2·3 을 읽는다. 두 페이지의 지금 판 본문 어디에도 "168시간" 환불 기간과 결제 즉시 열림·제공 시작 문장이 없다. 페이지 아래 「이전 판」 접힘은 지난 판 글 그대로 보인다. 다른 나라 약관 판은 바뀌지 않는다. 운영자는 이 PR 의 약관 파일만 운영 커밋 위에 경로로 가져와 배포 순서 2 로 따로 내고, 배포 전 확인 (3) 에 `KR.ko.json` 이 나오지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 문구 파일 둘(ADR-0003 6절, Q-open-to-unlock-36): `apps/web/i18n/legal/open-step-terms.json` 을 맨 위가 `heading`·`clauseOpenStart`·`clauseRefundWindow`·`clauseTocPreview` 넷을 바로 칸으로 둔 객체로 펴고(지금 `{ "ko": … }` 한 겹을 걷는다) 값을 UXDR-0002 2절 약관 절 제목·문장 1·2·3 과 글자 그대로 둔다(brief.md 5.7. 지금 값의 문장 1 은 "단순 변심으로는" 이 없고 문장 2 는 "168시간(7일)" 이다). `apps/web/i18n/legal/open-step-legal.json`(TASK-0a 스텁)의 다섯 칸을 UXDR-0004 2절 표(brief.md 5.9)와 글자 그대로 채운다. `refundClauseWithdrawalLimit` 은 "열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호)." 다(Q-open-to-unlock-33).
  - `apps/web/components/open-step/terms-messages.ts`·`legal-clause-messages.ts`: `OPEN_STEP_TERMS_MESSAGES_KO`·`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 를 각 파일의 값으로 두고, `getOpenStepTermsMessages(locale)`·`getOpenStepLegalClauseMessages(locale)` 가 locale 과 상관없이 그 KR.ko 판 값을 낸다(ADR-0003 6절). 로캘 사전 갈래(`Object.hasOwn(DICTIONARY, locale)`)를 걷는다. `OPEN_STEP_LEGAL_EDITION`(TASK-0a)은 그대로다.
  - `apps/web/components/open-step/OpenStepClauseSentence.tsx`: element 에 맞는 칸 하나를 `ux.open_to_unlock.03.<element>` Key 와 함께 `span`(기본)·`p` 로 그린다(2026-10-13 판 TASK-0a 스텁을 채운다).
  - `apps/web/app/[locale]/legal/[slug]/page.tsx`: 아래 바꾸기는 라우트가 고른 약관 판이 `OPEN_STEP_LEGAL_EDITION` 일 때만 한다(`context/TASK-0a.md` 4.5 권고: `editionFor` 결과의 `${country}.${locale}` 와 견주고 그 확인을 `page.tsx` 안에 둔다). 다른 판이면 지금 렌더 그대로이고 새 절·고친 문장·Key 를 두지 않는다. 지금 무조건 그리는 `doc.slug === REFUND_SLUG && <OpenStepTermsSection …/>` 도 이 조건 안으로 넣는다.
    - 렌더 갈기(ADR-0003 2절): `apps/web/i18n/legal/KR.ko.json` 은 고치지 않는다. 문단 글을 그릴 때 고칠 문장 자리를 `OpenStepClauseSentence` 로 바꾼다. 환불 정책 「리포트가 열리는 때」 601행 문단(문장 둘)은 `refund_clause_open_timing` 한 자리, 「청약철회가 제한되는 경우」 607행 문단의 "결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호)." 는 괄호와 끝 마침표까지 통째로 `refund_clause_withdrawal_limit` 한 자리로 간다. 컴포넌트 앞뒤에 괄호·마침표를 남기거나 붙이지 않는다(UXDR-0004 2절, `context/TASK-0a.md` 4.4). 이용약관 「유료 콘텐츠」 35행·38행 문단은 그 안 한 문장만 `terms_clause_content_kind`·`terms_clause_withdrawal_limit` 로 갈고 같은 문단의 다른 문장("같은 내용은 결과 주소에서 …", "결제 전에 미리보기로 …")은 글자 그대로 둔다. 갈 자리는 문단 안에서 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 문장(607행은 그 뒤 괄호·마침표까지)을 찾아 고르고, 찾지 못하면 바꾸지 않고 그대로 그린다(그러면 TC-open-to-unlock-062·063 이 실패로 잡는다). 조항 제목, 같은 조항의 다른 문장, 그 밖의 조항은 바꾸지 않는다(PRD 5절 Hold). `refundWindowPhrase` 로 갈 "168시간" 은 `KR.ko.json` 에 없어 갈기 자리가 없다(`context/TASK-0a.md` 4.2·4.5). 문장 자리를 고르는 방법은 PR 본문에 적는다.
  - 「이전 판」 접힘(`apps/web/components/PreviousVersions.tsx`, `context/TASK-0a.md` 4.3): 컨테이너 `<details>` 에 `data-ux-key="ux.open_to_unlock.03.previous_versions"`, 접힘 제목 `<summary>` 에 `data-ux-key="ux.open_to_unlock.03.previous_versions_label"` 만 더한다. 자리·`className`·여닫기 동작·판 제목·안의 지난 판 글(`KR.ko.json` 의 `previous`·`previousLabel`, 예: 666행)은 바꾸지 않는다(Q-open-to-unlock-31). 이 파일은 `refund-policy-page.tsx` 를 import 하지 않는다(그 파일이 legal `Page` 를 import 해 고리가 생긴다). Key 문자열은 리터럴로 둔다. KR.ko 판에서만 다는지는 `page.tsx` 가 prop 으로 정하고 다른 판의 접힘 HTML 은 지금 그대로다.
  - `apps/web/components/open-step/refund-policy-page.tsx`: TASK-0a 스텁 `currentVersionBodyText` 의 몸체를 ADR-0003 6절 주석대로 채운다(root 의 깊은 복제에서 `[data-ux-key="ux.open_to_unlock.03.previous_versions"]` 요소를 모두 떼고 남은 `textContent`, 없으면 전체, root 무변경).
  - 다른 나라 약관 판(Q-open-to-unlock-34): `apps/web/i18n/legal/` 의 KR.ko 밖 열한 파일은 바꾸지 않고 번역 값을 어디에도 두지 않는다. epic root 에는 되돌릴 번역이 없다(`context/TASK-0a.md` 4.5). 2026-10-21 PR #84·#89 에 남은 번역 커밋을 이어 쓰면 그 변경을 PR 에서 뺀다.
  - 인수 테스트 경로 밖의 기존 약관 테스트(`apps/web/lib/__tests__/legalPageRefundSection.test.ts` 등) 가운데 페이지 렌더 결과를 보는 기대값만 UXDR-0002·0004 로 바뀐 문장·법 조항 괄호 자리·새 Key 에 맞춰 고친다. `KR.ko.json` 값을 직접 읽는 기대값과 다른 판 페이지 기대값은 그대로 통과해야 한다(테스트 계획 5절). 지금 그 파일 54행은 지금 판 옛 문장을, 79행은 이용약관에 `ux.open_to_unlock.03` 이 없기를 기대한다.
- 약관 파일(ADR-0003 2절, `context/TASK-0a.md` 4.5): `apps/web/app/[locale]/legal/[slug]/page.tsx`, `apps/web/components/PreviousVersions.tsx`, `apps/web/components/open-step/{refund-policy-page.tsx,legal-clause-messages.ts,OpenStepClauseSentence.tsx,terms-messages.ts,OpenStepTermsSection.tsx}`, `apps/web/i18n/legal/open-step-terms.json`, `apps/web/i18n/legal/open-step-legal.json`. `apps/web/i18n/legal/KR.ko.json`·다른 나라 약관 판 파일·`apps/web/lib/legal.ts`·테스트 파일은 들지 않는다. 이 PR 은 약관 파일과 그 파일을 시험하는 비인수 테스트 파일만 바꾼다. 약관 파일이 이 PR 에서 새 약관 밖 모듈을 import 하지 않는다. PR 본문에 확정한 약관 파일 목록을 적고 TASK-8 의 체크리스트 「약관 파일 목록」 과 같은지 적는다. 다르면 다른 경로를 적어 TASK-8 을 다시 여는 재계획으로 돌린다(체크리스트는 이 task 범위 밖이다).
- 명시적 제외 (non-goals): `apps/web/i18n/legal/KR.ko.json` 의 글 고치기(Q-open-to-unlock-36, 확인 (3) 이 실패한다), 다른 나라 약관 판 파일과 그 번역(Q-open-to-unlock-34), 메시지 사전·`apps/web/i18n/<locale>/ui.json`·`apps/web/i18n/open-step.json` 에 약관 키 두기, `apps/web/lib/legal.ts`(약관 밖 모듈), 결과·궁합 페이지·opengraph·서버 액션·`apps/web/app/api/**`·`apps/web/server/**`, 결제·계약 내용 화면(TASK-9), 새 약관 링크, 약관 적용일 공지 규칙과 `previous` 에 판을 더하는 일(payment-launch TASK-5), 이용약관에 새 절 겹쳐 두기(UXDR-0004 2절), 이용약관 「유료 콘텐츠」 청약철회 제한 문장 뒤에 괄호 더하기(UXDR-0004 N절 상류 확인 요청, 지금 결정은 "그대로"), 「이전 판」 접힘 안 지난 판 글 고치기, 배포 체크리스트(TASK-8), 인수 테스트 파일(TASK-0b), Product 저장소의 어느 경로.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 첫 판 TC-open-to-unlock-027 의 절 구조(`section`·`h2`·`p` 셋), 다른 slug 페이지의 렌더, 국가·언어별 약관 선택(`docs/adr/0004-legal-by-country-and-language.md`, `editionFor`), 다른 나라 약관 판 페이지 전체, 기존 조항의 자리와 제목, `PreviousVersions` 의 자리·여닫기·판 제목·지난 판 글, `KR.ko.json` 의 바이트.

## 3. 의존성

- 선행 task: TASK-0m, TASK-0a(`OPEN_STEP_LEGAL_EDITION`·`open-step-legal.json` 스텁. 같은 두 파일을 채운다), TASK-0b(이 판 진입 웨이브. 두 문구 파일·`KR.ko.json` 판정과 약관 판 단언으로 고친 TC-open-to-unlock-027·060~063 이 epic root 에 있어야 한다. TASK-0b 가 TASK-0a 를 기다린다)
- 외부 자원·결정:
  - 지침 대조(REQ-open-to-unlock-018)나 payment-launch TASK-5 의 최종 법률 문장이 바뀌면 UXDR-0002·0004 대로 화면 명세 표를 먼저 고치는 CR 을 거친다. UXDR-0004 N절 상류 확인 요청(이용약관 문장 뒤 괄호)이 답을 받아 terms 문장이 바뀌면 S3 가 먼저 바뀐 뒤 이 task 가 `termsClauseWithdrawalLimit` 값을 따른다.
  - 운영 배포(ADR-0003 2절 배포 순서 2)는 사람이 TASK-8 체크리스트 (2) 의 약관 배포 가지(뿌리 R = 배포 직전 운영 main 커밋, epic root 끝 E 의 약관 파일만 `git checkout E -- <약관 파일>`, P2 로컬 게이트, 배포 전 확인 셋)로 한다. V6 의 P2' 는 이 PR 시점에 그 절차가 서는지 보는 시험이다. 배포 순서 2 는 아직 나가지 않았으므로 이 PR 이 머지된 E 에서 P2 를 만든다.
  - 상류 확인 요청 10(INDEX N절, 테스트 계획 N절 22·24): P2 는 테스트 파일을 가져오지 않아 R 에 있는 기존 약관 테스트가 옛 기대값으로 P2 로컬 게이트를 깨뜨릴 수 있다. 답이 오기 전에 이 task 는 V6 에서 실제로 깨지는 테스트와 줄을 적는 데까지 하고 배포 방법은 정하지 않는다.

## 4. 검증 기준

- [ ] V1 [widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-027·061 이 통과한다. `open-step-terms.json`·`open-step-legal.json` 이 맨 위 객체 하나에 키 넷·다섯이고 값이 두 상수와 엄격히 같다. `OPEN_STEP_TERMS_MESSAGES_KO` 가 UXDR-0002 약관 절 제목·문장 1·2·3 과 같고 문장 2 가 "다음 날을 1일로 세어 7일째" 와 "23:59:59" 를 담으며 절에 "168시간" 이 없다. `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 다섯 칸과 `getOpenStepLegalClauseMessages('ko'|'xx')`·`getOpenStepTermsMessages('ko'|'xx')` 가 UXDR 표와 같고, `refundClauseWithdrawalLimit` 이 "(전자상거래법 제17조 제2항 제5호)." 로 끝나며 `/\.\s*\(/`·`/\.\s*\.$/` 가 맞지 않는다. `KR.ko.json` 의 모든 문자열에 고친 문장 넷·약관 문장 1·2·3 이 0건이고 `openStepTerms`·`openStepLegal` 키가 없다.
- [ ] V2 [widget]: 같은 명령에서 TC-open-to-unlock-060 이 통과한다. `refundPolicyPageElement('ko')` 의 지금 판 본문 글(`currentVersionBodyText`)에 약관 문장 1·2·3 이 하나씩 있고 `/168\s*시간/` 이 없으며 `open_terms` 앞에 기존 조항 텍스트가 있고 렌더가 테스트 계획 1절 접힘 자리 확인(접힘 Key 하나, 접힘 제목 Key 하나, 접힘 안에 고친 문장·새 절 Key 없음, 그 Key 들이 접힘보다 앞)을 지난다.
- [ ] V3 [widget]: 같은 명령에서 TC-open-to-unlock-062·063 이 통과한다. 두 페이지 지금 판 본문 글에 결제 기준 다섯 문장이 0건이고, `refund_clause_open_timing`·`refund_clause_withdrawal_limit` 는 환불 정책에만, `terms_clause_content_kind`·`terms_clause_withdrawal_limit` 는 이용약관에만 하나씩 있으며 각 Key 앞 마지막 조항 제목이 「리포트가 열리는 때」·「청약철회가 제한되는 경우」·「유료 콘텐츠」 다. 지금 판 본문의 때 문장이 모두 "열어보기" 를 담는다. 환불 정책 렌더에서 `refund_clause_withdrawal_limit` 뒤로 처음 오는 비지 않은 텍스트 노드가 `(`·`.` 로 시작하지 않고 그 요소를 담은 블록 요소 텍스트에 `/다\.\s*\(전자상거래법/`·`/\)\.\s*\./` 이 맞지 않는다.
- [ ] V4 [integration]: 비인수 테스트가 약관 페이지 기본 export 를 렌더해 아래를 확인하고 통과한다. (가) `ko` 의 `refund`·`terms`·그 밖의 slug 하나에서, 고친 네 자리(「청약철회가 제한되는 경우」 는 뒤 법 조항 괄호까지 한 자리) 밖의 지금 판 기존 문단 텍스트와 조항 제목이 이 PR 의 base(epic root) 렌더와 글자 그대로 같고(문단 수·순서 포함), 「이전 판」 접힘 HTML 이 base 와 `data-ux-key` 속성 둘만 다르며, 다른 slug 의 HTML 이 바뀌지 않았다. 환불 정책 HTML 에서 "전자상거래법 제17조 제2항 제5호" 가 지금 판 본문에 한 번만 나온다. (나) KR.ko 밖 약관 판 하나 이상(`EDITIONS` 의 다른 판을 `editionFor` 가 고르게 하는 꼴. live 판이 KR.ko 하나뿐이면 `page.tsx` 의 판 조건 함수에 다른 판 값을 넣어 본다)에서 새 절·고친 문장·`ux.open_to_unlock.03` Key 가 0개이고 렌더가 base 와 같다(ADR-0003 리스크 표 "다른 판 요청에도 한국어 새 절을 그림"). (다) 기존 약관 페이지 테스트가 고친 문장·괄호 자리·새 절 문구·새 Key 밖의 기대값 변경 없이 통과한다(`git diff origin/epic/open-to-unlock -- '*.test.*'` 의 기대값 변경 줄마다 UXDR-0002·0004·UX-open-to-unlock-03 4절 근거 줄을 PR 본문에 적는다).
- [ ] V5 [device]: device_manual TC-open-to-unlock-028·064 가 열 두 URL(운영 도메인 `ko` 의 `/legal/refund`·`/legal/terms`, KR.ko 판)과 브라우저 찾기 검색어(다섯 문장, "결제가 끝나", "결제와 동시에", "168", "전자상거래법")를 PR 본문에 적고, 로컬 `next dev` 에서 두 경로를 열어 새 절·고친 조항이 보이는 화면 캡처와 검색어별 건수를 지금 판 본문과 「이전 판」 접힘 안으로 나눠 PR 에 붙인다. 「청약철회가 제한되는 경우」 문장 끝을 확대한 캡처로 마침표가 한 번만 찍힌 것을 보인다. 다른 나라·언어 판 페이지는 열지 않는다(Q-open-to-unlock-35). 운영 배포본 서명은 배포 순서 2 뒤와 5 뒤에 사람이 한다(테스트 계획 N절 6).
- [ ] V6 [static]: 약관 배포 가지(ADR-0003 2절, 7절 P2 단락)로 이 PR 을 낼 수 있는지 P2' 로 본다. (가) `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 2절 「약관 파일」 과 그 파일을 시험하는 비인수 테스트 파일, 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-7.md` 안에만 있고, `apps/web/i18n/legal/KR.ko.json` 과 다른 나라 약관 판 파일이 없으며, 세션이 Product 저장소에 쓴 파일이 0개다. (나) 뿌리 R 은 지금 운영에 선 main 커밋이다. TASK-8 체크리스트 (2) 가 정한 운영 배포 기록에서 읽고, 워커가 읽을 수 없으면 사람에게 받아 출처와 함께 적는다. 첫 판 TASK-7 머지 커밋이나 그 밖의 옛 커밋을 뿌리로 쓰지 않는다(ADR-0003 4절 G). 가져올 곳은 이 PR 의 HEAD(머지 뒤 E 가 될 약관 파일 상태)다. R 에서 딴 시험 가지에서 `git checkout <PR HEAD> -- <약관 파일 목록>` 으로 가져와 커밋 하나를 만든 것이 P2' 다(R 에 `open-step-legal.json` 이 없어도 경로 가져오기로 새 파일이 든다). 머지된 커밋을 `git cherry-pick` 하지 않고 jq 같은 JSON 도구 단계를 두지 않는다(ADR-0003 4절 H, Q-open-to-unlock-36). (다) `git merge-base --is-ancestor R P2'` 가 종료 코드 0 이고 `git diff --name-only R P2'` 가 약관 파일 안에만 있으며 `KR.ko.json`·다른 나라 약관 판 파일·`apps/web/messages/` 가 하나도 없다(배포 전 확인 (3) 꼴). P2' 를 체크아웃한 깨끗한 작업트리에서 CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)을 이 순서로 돌려 종료 코드를 적는다. 약관 파일이 R 에 없거나 다른 꼴인 약관 밖 모듈(`@/lib/legal` 의 `editionFor`·`EDITIONS`, `./ux-key` 등)을 불러 깨지면 이 PR 에서 그 의존을 걷어 다시 돌리고, 걷을 수 없으면 그 모듈·줄을 PR 본문에 적어 blocked 로 둔다(ADR-0003 2절 「만든 뒤 빌드」). 두 번째 명령이 R 에 있는 기존 약관 테스트의 옛 기대값(옛 문장, 따로 된 법 조항 괄호 조각, 이용약관 Key 없음)으로만 실패하면 그 테스트 파일·줄·기대값을 적고, 그 파일만 `--exclude` 에 더한 같은 명령이 종료 코드 0 임을 함께 적는다(상류 확인 요청 10 의 근거. 배포 방법을 정하는 것은 아니다). 그 밖의 실패는 0건이다. (라) R sha 와 그 출처, P2' sha, 가져온 파일 목록, (다) 의 확인과 다섯 명령 결과를 PR 본문 끝에 적는다. P2' 는 밀어 올리지 않고 어느 가지에도 머지하지 않는다. 운영 배포의 P2 는 사람이 배포 직전에 운영 커밋과 E 를 다시 읽어 TASK-8 체크리스트 (2) 대로 새로 만든다.
- [ ] V7 [static]: `rg -n "결제가 끝나|결제와 동시에|168\s*시간|전자상거래법" apps/web/i18n/legal/KR.ko.json apps/web/i18n/legal/open-step-terms.json apps/web/i18n/legal/open-step-legal.json apps/web/components/open-step apps/web/components/PreviousVersions.tsx 'apps/web/app/[locale]/legal'` 출력의 줄마다 처리(렌더 갈기 자리, `previous` 안의 지난 판 글이라 그대로, 때를 적지 않는 Hold 문장, 고친 문장 안의 법 조항 괄호)가 PR 본문에 있고 지금 판 본문 자리에서 갈기 자리로 잡지 않은 줄이 0 이다. `git diff --quiet origin/epic/open-to-unlock -- apps/web/i18n/legal/KR.ko.json` 이 종료 코드 0 이고, `git diff --name-only origin/epic/open-to-unlock...HEAD -- apps/web/i18n/legal` 이 `open-step-terms.json`·`open-step-legal.json` 밖의 경로를 내지 않는다. `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 PR 에서 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 새 절과 고친 조항은 한 배포에 함께 낸다(UXDR-0004 2절). 새 절만 먼저 나가면 한 페이지가 맞서는 두 기준을 적는다. 그래서 새 절 문구, 기존 조항 렌더 갈기, 법 조항 괄호 자리, 접힘 Key 를 한 task 에 둔다. 접힘 Key 가 빠지면 개정 약관 확인(TC-open-to-unlock-060·062·063)이 지난 판 글 때문에 red 다.
- 배포 순서 2 는 epic root 머리로 낼 수 없다. epic root 와 main 에 결과·궁합 페이지와 route handler 변경이 이미 들어 있기 때문이다. ADR-0003 2절은 배포 직전 운영 main 커밋 R 위에 epic root 끝 E 의 약관 파일만 경로로 가져온 P2 를 내게 했다(Q-open-to-unlock-30·32). `KR.ko.json` 을 고치지 않고 렌더할 때 가는 까닭은 그 파일을 약관 파일에서 빼 R 의 운영 변경을 되돌리지 않게 하려는 것이다(Q-open-to-unlock-36, ADR-0003 4절 J).
- 판 확인을 `@/lib/legal` 에 더하지 않고 `page.tsx` 안에 두라는 권고의 까닭: `apps/web/lib/legal.ts` 는 약관 밖 모듈이라 P2 에 실리지 않는다. 그 파일에 새 export 를 더해 `page.tsx` 가 부르면 R 위의 P2 가 타입 검사에서 깨진다(V6 (다)). `editionFor`·`EDITIONS` 는 R 에 있을 가능성이 높지만 V6 이 실제로 본다.
- 둘째 문장 끝 구절("문의한 뒤 환불 처리 전에 열어보기를 누르면 환불되지 않습니다")은 REQ-open-to-unlock-010·AC-open-to-unlock-028 과 맞추려고 둔 것이라 빼지 않는다.
- 2026-10-13 재계획: 이 task 는 첫 판에서 done 이었다(evidence `verify-open-to-unlock-TASK-7-5bdf20d73ff0`). PRD 의 REQ-open-to-unlock-016 보강·AC-open-to-unlock-041, UXDR-0002 새 문장 2·UXDR-0004, ADR-0003 6절의 `legal-clause-messages.ts`·`OpenStepClauseSentence`·`termsPageElement` 로 다시 열었다.
- 2026-10-21 재계획: 2026-10-14 워커가 `needs_human` 으로 멈췄다(PR #79 draft). Q-open-to-unlock-31 답 "지난 판 그대로" 로 판정 범위를 지금 판 본문으로 좁히고 접힘 Key 둘과 `currentVersionBodyText` 를 더했다. Q-open-to-unlock-32 답으로 ADR-0003 2절이 경로 가져오기로 바뀌었다.
- 2026-10-22(Q-open-to-unlock-33) 재계획: PR #84(head `59225f3`)의 마침표 두 번을 Q-open-to-unlock-33 답 "확정 문장에 괄호 넣기" 로 풀고 `scope_violation`(Product 의 다른 에픽 ADR 두 경로 쓰기)을 범위 밖으로 두었다(INDEX N절 상류 확인 요청 12).
- 2026-10-22(Q-open-to-unlock-34·35·36) 재계획: PR #89(head `7de9685`)가 독립 검토의 차단 finding 으로 막혔다(아래 기록). 2026-10-21 사용자가 PR #84 에서 다른 판 9개 번역을 되돌리라고 정한 결정(커밋 4c25801)이 설계에 없고 이 task 2절이 그 번역을 요구했기 때문이다(Q-open-to-unlock-34 질문 글). 사람 답 셋으로 ADR-0003·UXDR-0002·0004·UX-open-to-unlock-03·테스트 계획이 바뀌었다. 그래서 2절의 "다른 로캘 번역" 과 "`openStepLegal.*` 사전" 줄을 걷고, 문구 파일 둘(맨 위 객체, `open-step-terms.json` 펴기), KR.ko 판에서만 바꾸기, `KR.ko.json` 무변경 렌더 갈기, 약관 파일 목록(별도 파일 둘, `KR.ko.json`·다른 판 제외)을 넣었다. V1(파일 판정), V4 (나)(다른 판 렌더 무변경), V6 (가)·(다)(`KR.ko.json`·다른 판 없음, jq 없음), V7(`KR.ko.json` 무변경)을 고쳤다. V 수는 7 그대로다. deps 에 같은 두 파일을 쓰는 TASK-0a 를 더했다. 상태를 blocked 에서 todo 로 되돌렸다. PR #89 는 다른 판 번역과 `KR.ko.json` 변경이 있으면 빼고 이 판 범위로 이어 쓰거나 닫고 새로 연다.

### blocked 사유 (2026-10-21)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #84 · head 59225f3 · scope: {"foreign": [{"evidence": "harness_write:hw-20261021095318-79396-783e5ba3", "kind": "cross_epic", "path": "decisions/adr/0005-kst-period-and-deterministic-content.md", "repo": "product"}, {"evidence": "harness_write:hw-20261021095318-79396-783e5ba3", "kind": "cross_epic", "path": "decisions/adr/0006-period-products-and-open-step.md", "repo": "product"}, {"evidence": "harness_write:hw-2026102109531… · 검증: sdlc_task_verify (2026-10-21)

### blocked 사유 (2026-10-22)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #89 · head 7de9685 · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "f6502c42f1c876937f0762ff25f47b1f40670e82316cda091682c82e9d851ce9", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "medium", "runtime": "claude", "slots": ["review/build/s1", "refute/build/4ed224c2461e"], "survivors": ["TASK-open-to-unlock-7|build-enginee… · 검증: sdlc_task_verify (2026-10-22)
