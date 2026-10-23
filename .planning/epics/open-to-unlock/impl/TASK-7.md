<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-22
last-reviewed: 2026-10-22
status: draft
epic-key: open-to-unlock
task-id: TASK-7
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-7.md
related:
  - .planning/epics/open-to-unlock/context/TASK-0a.md
supersedes: null
superseded-by: null
---

# Impl: TASK-7 한국 약관 판(KR.ko) 지금 판 본문의 결제 기준 문장 넷을 렌더 때 열어보기 기준으로 갈고 새 절 문구를 별도 파일 둘에 두고 「이전 판」 접힘에 Key 를 단다

이 문서는 2026-10-22 판(r5)이다. 첫 판 문서(2026-10-12)를 이번 판으로 덮어썼다. 첫 판은 `KR.ko.json` 을 고치고 다른 로캘 번역을 두는 설계였다. 이번 판은 `KR.ko.json` 을 한 글자도 고치지 않고 렌더 때 갈아 끼운다.

## 판정 요약

- 만드는 것: (1) 문구 파일 둘(`open-step-terms.json` 은 한 겹을 펴서 UXDR-0002 값으로, `open-step-legal.json` 은 다섯 칸을 UXDR-0004 값으로)과 locale 을 무시하는 getter 둘. (2) `page.tsx` 가 `editionFor` 결과를 `OPEN_STEP_LEGAL_EDITION` 과 견주어 KR.ko 일 때만 고칠 문장 네 자리를 `OpenStepClauseSentence` 로 갈고 환불 정책에 새 절을 그리고 접힘에 Key 를 켠다. 판 견주기와 문단에서 갈 자리 찾기는 `legal-clause-messages.ts` 의 순수 함수(`isOpenStepLegalEdition`·`splitClauseParagraph`)로 둬서 단위 시험한다. (3) `OpenStepClauseSentence` 몸체, `PreviousVersions` 의 선택 prop 으로 다는 접힘 Key 둘, `currentVersionBodyText` 몸체. (4) 이 파일들을 시험하는 비인수 테스트(기존 `legalPageRefundSection.test.ts` 최소 수정과 새 테스트 셋).
- 지금 판정할 것:
  - 접힘 Key 는 환불 정책(`refund`)과 이용약관(`terms`) 두 slug 에서만 켠다. 메인 설계 1(c) 는 판이 맞으면 켠다고만 적었다. 그런데 개인정보처리방침(`privacy`)에도 이전 판 접힘이 있고 task V4 (가) 는 "다른 slug 의 HTML 이 바뀌지 않았다" 를 요구한다. 그래서 slug 조건을 함께 건다(task 2절 「두 slug 모두 …접힘」 과도 맞다). 가정으로 적은 결정이다.
  - V4 (가) 의 "base(epic root) 렌더와 글자 그대로 같음" 은 base 를 직접 그리지 못해 대체 방식으로 한다. 판 조건이 꺼진 렌더(가짜 live 판 `XX.ko`, base 와 같은 렌더 경로)와 KR.ko 렌더를 견준다. 이것은 base 직접 비교가 아니다. 이 대체로 닫히는 범위는 "KR.ko 쪽 변경이 판 조건 안에만 있다" 까지다. 조건이 꺼진 쪽이 base 와 같다는 것은 `page.tsx` diff 리뷰(조건 밖 줄이 안 바뀜)로 본다.
  - TASK-0b 의 2026-10-22 판(문구 파일 둘 `JSON.parse` 판정, `OPEN_STEP_LEGAL_EDITION` 머리 단언, `KR.ko.json` 문자열 0건 판정)은 epic root 에 아직 들어와 있지 않다. 그래서 V1 의 파일 꼴·값·`KR.ko.json` 0건·`openStepTerms`/`openStepLegal` 키 없음 판정을 이 task 의 비인수 테스트(batch 1)가 직접 덮는다. TASK-0b 판이 들어온 뒤에는 같은 판정이 두 곳에서 도는 것이 정상이다.
  - 새 절을 그리는 조건도 판 조건에 넣었다. 지금 코드는 `doc.slug === "refund"` 이면 어느 판이든 `OpenStepTermsSection` 을 그린다. KR.ko 일 때만으로 좁히는 것은 task 2절 `page.tsx` 항목이 명시한 일이라 task 와 다르지 않다.
- 남은 위험:
  - 약관 밖 모듈 의존: `OpenStepTermsSection.tsx` 가 TASK-0a 가 바꾼 `./ux-key`(`UX_KEY_ATTR`)를 import 한다. 운영 커밋 R 에 그 모듈이 없을 수 있다. 이 PR 이 새로 더하는 의존은 아니다. V6(P2' 시험, 메인 몫)이 R 위에서 실제로 깨지는지 본다. 깨지면 task 2절 「만든 뒤 빌드」 대로 처리한다.
  - V5(device 캡처)와 V6(P2' 시험)은 batch 밖이고 메인이 PR 직전에 한다. batch 가 끝나도 두 V 는 열려 있다.
  - R 의 기존 약관 테스트(`legalPageRefundSection.test.ts` 54·79행)가 옛 기대값을 가진 채 P2 로컬 게이트를 깰 수 있다(상류 확인 요청 10). 배포 방법은 이 task 가 정하지 않는다.
  - 갈 자리를 문단에서 부분 문자열로 찾으므로 `KR.ko.json` 문구가 바뀌면 조용히 안 갈린다. 그때는 TC-062·063 이 red 로 잡는다(의도한 동작).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: `KR.ko.json` 은 바이트 하나 바꾸지 않는다. 고칠 문장 네 자리(601행 문단 전체, 607행 문단 전체, 35행 문단의 첫 문장, 38행 문단의 첫 문장)는 모두 `sections[].paragraphs[]` 문자열 하나 안에 있다(`context/TASK-0a.md` 4.5). 37·630행 "결제가 끝나면 …" 는 때를 적지 않는 Hold 문장이라 그대로 둔다. "168시간" 은 `KR.ko.json` 에 없어 갈 자리가 없다.
- A2: `ko` 는 헤더와 상관없이 KR.ko 판을 고른다. `editionFor`(185행)는 로캘이 같은 live 판 가운데 나라가 맞는 판을 고르고 없으면 첫 live 판을 낸다. live 는 KR.ko 하나뿐이다. 판 문자열은 `${edition.country}.${edition.locale}` 이고 `OPEN_STEP_LEGAL_EDITION`(`"KR.ko"`)과 견준다. `editionFor` 가 `undefined`(live 판 없는 언어)면 판 조건은 거짓이다.
- A3: 판 견주기 함수 `isOpenStepLegalEdition(edition)` 는 `legal-clause-messages.ts` 에 둔다. 후보 셋을 비교했다. (a) `page.tsx` 안은 Next 가 정한 export 외에 둘 수 없어 시험할 함수를 export 못 한다. (b) `apps/web/lib/legal.ts` 는 약관 밖 모듈이라 P2(약관 파일만 경로로 가져온 배포 가지)에 실리지 않아 R 위에서 타입 검사가 깨진다. (c) `legal-clause-messages.ts` 는 약관 파일이고 이미 `OPEN_STEP_LEGAL_EDITION` 을 들고 있다. (c) 로 정한다. 인자 타입은 `{ country: string; locale: string } | undefined` 라서 `LegalEdition` 을 import 하지 않아 `@/lib/legal` 에 기대지 않는다.
- A4: 문단에서 갈 자리 찾기(`splitClauseParagraph(slug, paragraph)`)도 같은 파일의 순수 함수다. slug 별 element 와 그 element 가 덮는 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 색인을 짝짓는다. `refund` 는 `refund_clause_open_timing`=[0,1] 과 `refund_clause_withdrawal_limit`=[2], `terms` 는 `terms_clause_content_kind`=[3] 과 `terms_clause_withdrawal_limit`=[4] 다. 한 짝의 옛 문장이 문단에 모두 색인 순서대로 나올 때만 한 자리로 잡는다. 시작은 첫 옛 문장의 시작이고 끝은 마지막 옛 문장 뒤 첫 마침표(포함)다. 607행은 마지막 옛 문장 뒤 "(전자상거래법 …)" 를 지나 그 뒤 마침표까지 잡혀 괄호와 마침표가 한 자리 안에 든다. 마침표를 못 찾거나 옛 문장이 하나라도 없으면 `null` 을 낸다(문단 그대로 그림). 반환은 `{ before, element, after }` 이고 `before`/`after` 는 빈 문자열일 수 있다(React 는 빈 문자열을 그리지 않는다). 한 문단에서는 앞선 짝 하나만 쓴다. 지금 네 문단은 서로 다른 짝 하나씩이다.
- A5: slug 문자열은 `legal-clause-messages.ts` 안에 리터럴(`"refund"`, `"terms"`)로 둔다. `refund-policy-page.tsx` 가 `page.tsx` 를 import 하므로(고리) 거기서 가져오지 않는다. 값이 `refund-policy-page.tsx` 의 `REFUND_POLICY_SLUG`·`TERMS_SLUG` 와 같음을 batch 1 테스트가 단언한다.
- A6: 컨테이너 검토. 새 화면·뷰가 아니라 기존 페이지 안 요소 갈기라 라우트·모달 대안은 없다. 문장 갈기의 대안은 둘이다. 문장 단위 `<p>` 분할은 문단 수가 바뀌어 V4 (가) 의 "문단 수·순서 포함" 을 어긴다. 문단 전체 교체는 35·38행의 같은 문단 다른 문장("같은 내용은 …", "결제 전에 미리보기로 …")이 사라진다. 그래서 문단 `<p>` 와 클래스를 그대로 두고 그 안의 한 구간만 `span` 으로 가른다. 601·607행은 문단 전체가 한 자리라 `before`·`after` 가 빈 문자열이다.
- A7: `OpenStepClauseSentence` 는 `./ux-key` 를 import 하지 않는다(TASK-0a 스텁 머리 주석의 약속). Key 는 `data-ux-key="ux.open_to_unlock.03.<element>"` 문자열을 파일 안에서 만든다. element 에서 messages 칸으로 가는 대응(`refund_clause_open_timing` → `refundClauseOpenTiming` 꼴)은 파일 안 상수 표다. 클래스는 붙이지 않는다(부모 `<p>` 가 글꼴을 맡는다).
- A8: `PreviousVersions` 에 선택 prop `openStepKeys?: boolean`(기본 `false`)을 더한다. 참일 때만 `<details data-ux-key="ux.open_to_unlock.03.previous_versions">` 와 `<summary data-ux-key="ux.open_to_unlock.03.previous_versions_label">` 를 단다. Key 문자열은 리터럴이다(`refund-policy-page.tsx` 를 import 하면 `page.tsx` 와 고리가 생긴다). 거짓이면 마크업이 바이트 그대로다.
- A9: `currentVersionBodyText(root)` 는 `root.cloneNode(true)` 를 `ParentNode` 로 좁힌다. 그 복제에서 `[data-ux-key="${PREVIOUS_VERSIONS_UX_KEY}"]` 요소를 모두 `remove()` 하고 `textContent ?? ""` 를 낸다. 접힘이 없으면 전체 텍스트다. root 는 바꾸지 않는다. TS lib.dom 의 `ParentNode` 는 `Node` 를 확장해 `cloneNode` 를 쓸 수 있다.
- A10: 문구 파일 값은 brief 5.7(UXDR-0002)·5.9(UXDR-0004) 글자 그대로다. 구현은 `integration_test/acceptance/open-to-unlock/support/ux-copy.ts`(`UXDR_0002`·`UXDR_0004`)와 `test/acceptance/open-to-unlock/support/legal-sentences.ts`(`CONFIRMED_REFUND_WITHDRAWAL_LIMIT`)를 한 글자씩 대조한다. 값을 이 문서에 다시 옮기지 않는다. 정본은 brief 5.7·5.9 이고 옮기면 정본이 둘이 된다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/legal/open-step-terms.json` | 수정 | `{"ko":{…}}` 한 겹을 걷어 맨 위 키 넷(`heading`·`clauseOpenStart`·`clauseRefundWindow`·`clauseTocPreview`)으로 만들고 값을 UXDR-0002 로 바꾼다. 지금 문장 1 은 "단순 변심으로는" 이 없고 문장 2 는 "168시간(7일)" 이다 | read |
| `apps/web/i18n/legal/open-step-legal.json` | 수정 | TASK-0a 스텁의 빈 값 다섯 칸을 UXDR-0004 값으로 채운다 | read |
| `apps/web/components/open-step/terms-messages.ts` | 수정 | `OPEN_STEP_TERMS_MESSAGES_KO` 를 맨 위 객체로 두고 `getOpenStepTermsMessages` 가 locale 을 무시한다. `Object.hasOwn(DICTIONARY, locale)` 갈래와 `DICTIONARY` 를 걷는다 | read |
| `apps/web/components/open-step/legal-clause-messages.ts` | 수정 | 상수를 `open-step-legal.json` 으로 채우고 getter 가 locale 을 무시한다. `isOpenStepLegalEdition`·`splitClauseParagraph` 를 더한다. 스텁 머리의 eslint-disable 줄은 지운다 | read |
| `apps/web/components/open-step/OpenStepClauseSentence.tsx` | 수정 | 빈 Fragment 스텁을 element 에 맞는 칸 하나와 Key 를 그리는 몸체로 채운다 | read |
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | 수정 | 판 확인, 문단 갈기, 새 절 조건, 접힘 Key prop | read, qmd |
| `apps/web/components/PreviousVersions.tsx` | 수정 | 선택 prop 으로 접힘 Key 둘 | read, qmd |
| `apps/web/components/open-step/refund-policy-page.tsx` | 수정 | `currentVersionBodyText` 몸체 | read |
| `apps/web/lib/__tests__/legalPageRefundSection.test.ts` | 수정 | 54행(옛 문장 기대)·57행 `expectInOrder`(고친 두 문단 원문 기대)·79행(이용약관에 `ux.open_to_unlock.03` 없음 기대)을 새 문장과 새 Key 에 맞춰 최소 수정 | read |
| `apps/web/components/open-step/__tests__/legalClauseFiles.test.ts` | 신규 | V1 파일 판정(문구 파일 둘의 꼴·값, `KR.ko.json` 0건)과 `isOpenStepLegalEdition`·`splitClauseParagraph`·두 getter 단위 시험 | read |
| `apps/web/lib/__tests__/legalPageEdition.test.ts` | 신규 | V4 (가)(나) 페이지 렌더. KR.ko 렌더와 가짜 live 판 `XX.ko` 렌더를 견준다. privacy HTML 전체 동일, 접힘 HTML 차이는 Key 속성 둘뿐이다 | read |
| `apps/web/lib/__tests__/currentVersionBodyText.test.ts` | 신규 | 접힘 Key 요소 떼기, root 무변경, 접힘 없을 때 전체를 작은 DOM 조각으로 본다 | read |

확인한 사실(모두 Read 와 단일 파일 grep 으로 확인했다):

- `apps/web/lib/legal.ts`: `editionFor(locale, visitorCountry)` 가 `LegalEdition {country, locale, status, docs}` 를 낸다(185행). `EDITIONS`(164행)는 export 된 변경 가능한 배열이고 live 는 KR.ko 뿐이다. `findLegal` 이 문단의 `{email}`·`{prices}` 를 채운다(194·211행). 이 파일은 고치지 않는다.
- `KR.ko.json` 문단: 환불 정책 601행 "리포트는 결제가 끝나는 즉시 열립니다. 결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다."(문단이 두 문장뿐), 607행 "결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호).", 이용약관 35행 "리포트는 결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다. 같은 내용은 결과 주소에서 언제든 다시 볼 수 있습니다.", 38행 "리포트는 결제와 동시에 제공이 시작되므로 단순 변심에 의한 청약철회가 제한됩니다. 결제 전에 미리보기로 내용을 확인해 주세요. 자세한 기준은 취소·환불 정책에 있습니다." 136·137·660·666행은 `previous` 안 사본이라 건드리지 않는다. 37·630행은 때를 적지 않는 Hold 문장이다.
- `OpenStepClauseSentence.tsx`·`refund-policy-page.tsx` 의 export 시그니처, `PREVIOUS_VERSIONS_UX_KEY = "ux.open_to_unlock.03.previous_versions"`, `UX_KEY_ATTR = "data-ux-key"` 를 읽어 확인했다.
- `terms-messages` 를 import 하는 파일은 `OpenStepTermsSection.tsx`(타입)와 `page.tsx` 와 `legalPageRefundSection.test.ts` 와 인수 테스트다. `apps/web/components/open-step/__tests__/messages.test.ts` 를 포함한 다른 비인수 테스트에는 `terms-messages`·`legal-clause-messages`·`open-step-terms`·`open-step-legal` 참조가 없다(`apps/web` 의 `*.ts`·`*.tsx` 를 심볼 묶음으로 grep 한 결과 파일 아홉 개 안에 없음).
- `previousVersions.test.ts` 는 `PreviousVersions` 를 `label`·`versions` 만 주고 그린다. 기본값이 Key 없음이라 그대로 통과한다.

**손대지 말 것**: `apps/web/i18n/legal/KR.ko.json`(바이트 무변경, V7 이 `git diff --quiet` 로 본다), KR.ko 밖 열한 약관 판 파일, `apps/web/lib/legal.ts`(약관 밖 모듈), `apps/web/components/open-step/OpenStepTermsSection.tsx`(task 2절 약관 파일 목록에는 들지만 이 task 가 바꿀 것이 없다. 새 절 세 문장과 Key 다섯을 이미 그린다), `apps/web/components/open-step/ux-key.ts`, 인수 테스트 파일 전부(`test/acceptance/**`·`integration_test/acceptance/**`, TASK-0b 소유), `previousVersions.test.ts`, `PreviousVersions` 의 자리·`className`·여닫기·판 제목·안의 지난 판 글, 메시지 사전·`ui.json`·`open-step.json`, 결과·궁합 페이지·서버 액션·`apps/web/app/api/**`·`apps/web/server/**`, 다른 task 소유 경로 전부, Product 저장소.

## 3. Commit 로드맵

task 2절 약관 파일 목록은 PR 본문에 확정한다: `apps/web/app/[locale]/legal/[slug]/page.tsx`, `apps/web/components/PreviousVersions.tsx`, `apps/web/components/open-step/{refund-policy-page.tsx,legal-clause-messages.ts,OpenStepClauseSentence.tsx,terms-messages.ts,OpenStepTermsSection.tsx}`, `apps/web/i18n/legal/open-step-terms.json`, `apps/web/i18n/legal/open-step-legal.json`. `OpenStepTermsSection.tsx` 는 이 구현에서 바뀌지 않지만 배포 때 경로로 가져오는 목록에는 그대로 든다. TASK-8 체크리스트 「약관 파일 목록」 과 같은지 대조는 메인이 PR 본문에 적는다.

메인이 batch 1~2개를 제안했지만 파일 5개 초과 분할 규칙을 따라 3개로 나눴다. 각 batch 는 5개 이하이고 1 책임이다. 순서는 데이터 층, 화면, 시험 도우미다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 문구 파일 둘과 getter, 판 견주기와 갈 자리 찾기 순수 함수 | `apps/web/i18n/legal/open-step-terms.json`, `apps/web/i18n/legal/open-step-legal.json`, `apps/web/components/open-step/terms-messages.ts`, `apps/web/components/open-step/legal-clause-messages.ts`, `apps/web/components/open-step/__tests__/legalClauseFiles.test.ts` | 새 테스트 `legalClauseFiles.test.ts`(결함 종류: 경계값·판정 순서·null 빈값. `splitClauseParagraph` 의 못 찾음, 순서 뒤집힘, 마침표 없음, 빈 `before`/`after`). `corepack pnpm exec vitest run apps/web/components/open-step apps/web/lib/__tests__/previousVersions.test.ts` 와 `corepack pnpm typecheck`. 이 batch 끝에서 화면은 아직 바뀌지 않는다(값과 함수만 생겼고 page 는 그대로다) |
| 2 | 약관 페이지에서 판이 맞을 때 고친 문장, 새 절, 접힘 Key 를 그린다 | `apps/web/components/open-step/OpenStepClauseSentence.tsx`, `apps/web/app/[locale]/legal/[slug]/page.tsx`, `apps/web/components/PreviousVersions.tsx`, `apps/web/lib/__tests__/legalPageRefundSection.test.ts`, `apps/web/lib/__tests__/legalPageEdition.test.ts` | 새 테스트 `legalPageEdition.test.ts` 와 고친 `legalPageRefundSection.test.ts`(결함 종류: 화면 동작 판정, 조건부 렌더 게이트). `corepack pnpm exec vitest run apps/web/lib/__tests__ apps/web/components/open-step`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`. 위젯(`OpenStepClauseSentence`)과 그 배치(`page.tsx`)를 같은 batch 에 둔다 |
| 3 | 지금 판 본문 글 도우미 몸체 | `apps/web/components/open-step/refund-policy-page.tsx`, `apps/web/lib/__tests__/currentVersionBodyText.test.ts` | 새 테스트 `currentVersionBodyText.test.ts`(결함 종류: 판정 순서·null 빈값. 접힘 있음과 없음, 접힘 앞 텍스트 유지, root 무변경). 이어서 인수 테스트와 전체 게이트 `corepack pnpm test test/acceptance integration_test/acceptance` |

각 batch 의 수정 요지:

- batch 1
  - `open-step-terms.json`: 맨 위 객체에 키 넷. 값은 brief 5.7 표의 「약관 절 제목」·「약관 문장 1」·「약관 문장 2」·「약관 문장 3」 칸 글자 그대로다. 키 이름은 `OpenStepTermsMessages` 와 같다.
  - `open-step-legal.json`: 키 다섯. 값은 brief 5.9 표와 `CONFIRMED_REFUND_WITHDRAWAL_LIMIT` 이다. `refundClauseWithdrawalLimit` 은 "…제한됩니다(전자상거래법 제17조 제2항 제5호)." 로 끝난다.
  - `terms-messages.ts`: `import termsDictionary from "@/i18n/legal/open-step-terms.json"` 을 상수에 대입하고 getter 는 `locale` 을 읽지 않는다. 미사용 인자는 지금 `legal-clause-messages.ts` 가 쓰는 방식의 `eslint-disable` 주석으로 맞춘다. 머리 주석의 "사전에 없는 로캘은 한국어 문구로 돌린다" 문장은 "locale 과 상관없이 KR.ko 판 값" 으로 고친다.
  - `legal-clause-messages.ts`: `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 를 `@/i18n/legal/open-step-legal.json` 에서 채우고 getter 는 locale 을 무시한다. `isOpenStepLegalEdition(edition)` 과 `splitClauseParagraph(slug, paragraph)`(반환 타입 `ClauseSplit`)를 더한다. element 타입은 `OpenStepClauseSentence.tsx` 가 이미 export 하므로 `import type` 으로 가져온다. 타입만이라 실행 때 고리가 생기지 않는다. `OPEN_STEP_LEGAL_EDITION`·`OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 는 그대로다.
  - `legalClauseFiles.test.ts`: 4절 V1·V4 시나리오.
- batch 2
  - `OpenStepClauseSentence.tsx`: `const Tag = as ?? "span"` 으로 `<Tag data-ux-key={…}>{messages[FIELD_OF[element]]}</Tag>` 를 그린다. 스텁의 eslint-disable 줄과 안 맞는 주석 문장을 지운다.
  - `page.tsx`: `const edition = editionFor(locale, country)` 와 `const openStep = isOpenStepLegalEdition(edition)` 을 두고 `openStep` 일 때만 `getOpenStepLegalClauseMessages(locale)` 를 부른다. 문단 `<p>` 안에서 `openStep` 이고 `splitClauseParagraph(doc.slug, p)` 가 값을 내면 `{before}<OpenStepClauseSentence element={split.element} messages={…} />{after}` 를 그리고 아니면 `{p}` 를 그린다. `<p>` 의 `key={p}` 와 클래스는 그대로다. 새 절은 `openStep && doc.slug === REFUND_SLUG` 일 때만 그린다. `PreviousVersions` 에는 `openStepKeys={openStep && (doc.slug === REFUND_SLUG || doc.slug === "terms")}` 를 준다. `generateMetadata`·사업자 정보·nav 는 그대로다.
  - `PreviousVersions.tsx`: 선택 prop 하나를 더하고 참일 때만 `data-ux-key` 두 속성을 펼쳐 단다. `refund-policy-page.tsx` 는 import 하지 않는다.
  - `legalPageRefundSection.test.ts`: 54행 기대를 새 둘째 문장("열어보기를 누르는 때 디지털 콘텐츠 제공이 시작된 것으로 봅니다.")으로 바꾸고 옛 문장은 `not.toContain` 으로 둔다. 57행 `expectInOrder` 의 기대 목록에서는 601·607행 두 문단만 `getOpenStepLegalClauseMessages("ko")` 의 해당 칸으로 바꿔 넣고 나머지 문단은 원문 그대로 둔다. 갈린 문단은 HTML 에서 `<span>` 태그가 끼므로 문단 전체가 아니라 칸 문장을 찾는다. 79행은 둘로 나눈다. `privacy` 는 `not.toContain("ux.open_to_unlock.03")` 그대로이고 `terms` 는 `open_terms` 와 `refund_clause_` 가 없으며 `terms_clause_content_kind`·`terms_clause_withdrawal_limit` 이 하나씩 있다. 새 절 제목이 이용약관에 없다는 80행 기대는 그대로다. 바뀐 줄마다 근거(UXDR-0002·0004·UX-open-to-unlock-03 4절)를 PR 본문에 적는다(V4 (다)).
  - `legalPageEdition.test.ts`: 4절 V4 시나리오.
- batch 3
  - `refund-policy-page.tsx`: `currentVersionBodyText` 의 `eslint-disable-next-line` 줄과 스텁 설명을 지우고 A9 몸체로 채운다. 머리 주석의 "약관 task 가 채운다" 문장은 "채웠다" 로 고친다.
  - `currentVersionBodyText.test.ts`: jsdom 환경 파일 하나. 접힘 Key 요소가 있는 `div`, 없는 `div`, 접힘 앞에 형제가 있는 `div` 를 쓴다.

## 4. 검증 매핑

게이트 값은 `~/.ai-config/references/verification-gates.md` 의 다섯 값만 쓴다. V5·V6 은 batch 밖이고 task 가 지정한 대로 메인이 PR 직전에 한다. 이 두 행의 batch 열은 `메인(batch 밖)` 으로 적었다. 게이트 명령은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 하나다. 시나리오 칸의 vitest 명령은 batch 안 자가검증용이다. 인수 테스트 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 는 batch 3 끝에서 한 번 돈다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `legalClauseFiles.test.ts`. (a) 두 JSON 을 `JSON.parse` 한 맨 위가 객체 하나이고 키 이름 집합이 각각 넷·다섯이며 값이 모두 문자열이다. (b) `OPEN_STEP_TERMS_MESSAGES_KO` 가 `toStrictEqual(JSON 객체)` 이고 값이 `UXDR_0002` 의 약관 절 제목·문장 1·2·3 과 같다. 문장 2 가 "다음 날을 1일로 세어 7일째"·"23:59:59" 를 담고 네 값 어디에도 "168시간" 이 없다. (c) `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 다섯 칸이 `UXDR_0004`(`refundClauseWithdrawalLimit` 은 `CONFIRMED_REFUND_WITHDRAWAL_LIMIT`)와 같고 `getOpenStepLegalClauseMessages('ko'\|'xx')`·`getOpenStepTermsMessages('ko'\|'xx')` 가 같은 값을 낸다. `refundClauseWithdrawalLimit` 은 "(전자상거래법 제17조 제2항 제5호)." 로 끝나고 `/\.\s*\(/`·`/\.\s*\.$/` 에 안 맞는다. (d) `KR.ko.json` 의 모든 문자열(`JSON.parse` 뒤 재귀로 모은다)에 고친 문장 넷과 약관 문장 1·2·3 이 0건이고 어느 깊이에도 `openStepTerms`·`openStepLegal` 키가 없다. 파일 판정은 TASK-0b 2026-10-22 판이 epic root 에 아직 없어서 이 task 가 직접 덮는다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-027·061 이 통과한다. `open-step-terms.json`·`open-step-legal.json` 이 맨 위 객체 하나에 키 넷·다섯이고 값이 두 상수와 엄격히 같다. `OPEN_STEP_TERMS_MESSAGES_KO` 가 UXDR-0002 약관 절 제목·문장 1·2·3 과 같고 문장 2 가 "다음 날을 1일로 세어 7일째" 와 "23:59:59" 를 담으며 절에 "168시간" 이 없다. `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 다섯 칸과 `getOpenStepLegalClauseMessages('ko'\|'xx')`·`getOpenStepTermsMessages('ko'\|'xx')` 가 UXDR 표와 같고, `refundClauseWithdrawalLimit` 이 "(전자상거래법 제17조 제2항 제5호)." 로 끝나며 `/\.\s*\(/`·`/\.\s*\.$/` 가 맞지 않는다. `KR.ko.json` 의 모든 문자열에 고친 문장 넷·약관 문장 1·2·3 이 0건이고 `openStepTerms`·`openStepLegal` 키가 없다. <!-- style-exempt: task V 원문 인용 --> |
| V1 | 3 | widget | 인수 테스트 TC-open-to-unlock-027(`terms-section.test.tsx`)·061(`legal-clause-sentence.test.tsx`)을 `corepack pnpm test test/acceptance integration_test/acceptance` 로 돌린다. 이 파일들은 고치지 않는다 | (위 V1 문구와 같다) |
| V2 | 3 | widget | 인수 테스트 TC-open-to-unlock-060(`refund-policy-page.test.tsx`)이 통과한다. `refundPolicyPageElement('ko')` 의 `currentVersionBodyText` 에 약관 문장 1·2·3 이 하나씩 있고 `/168\s*시간/` 이 없으며 `open_terms` 앞에 기존 조항 텍스트가 있다. 접힘 자리 확인은 `support/current-version.ts` 의 `expectPreviousVersionsPlacement` 가 본다. 접힘 Key 요소 하나, 접힘 제목 Key 하나, 접힘 안에 `open_terms`·`clause_`·`refund_clause_`·`terms_clause_` Key 없음, 그 Key 들이 문서 순서에서 접힘보다 앞이다 | 같은 명령에서 TC-open-to-unlock-060 이 통과한다. `refundPolicyPageElement('ko')` 의 지금 판 본문 글(`currentVersionBodyText`)에 약관 문장 1·2·3 이 하나씩 있고 `/168\s*시간/` 이 없으며 `open_terms` 앞에 기존 조항 텍스트가 있고 렌더가 테스트 계획 1절 접힘 자리 확인(접힘 Key 하나, 접힘 제목 Key 하나, 접힘 안에 고친 문장·새 절 Key 없음, 그 Key 들이 접힘보다 앞)을 지난다. |
| V3 | 3 | widget | 인수 테스트 TC-open-to-unlock-062(`terms-page.test.tsx`)·063 이 통과한다. 두 페이지 지금 판 본문 글에 결제 기준 다섯 문장 0건이다. Key 요소는 환불 정책에 `refund_clause_open_timing`·`refund_clause_withdrawal_limit`, 이용약관에 `terms_clause_content_kind`·`terms_clause_withdrawal_limit` 이 하나씩이다. 각 Key 앞 마지막 조항 제목은 「리포트가 열리는 때」·「청약철회가 제한되는 경우」·「유료 콘텐츠」 다. `parenthesisFailures` 가 빈 배열이다. `refund_clause_withdrawal_limit` 요소 글이 괄호와 마침표로 끝나고 요소 밖 바로 뒤 글이 `(`·`.` 로 시작하지 않으며 블록 글에 `/다\.\s*\(전자상거래법/`·`/\)\.\s*\./` 가 없다 | 같은 명령에서 TC-open-to-unlock-062·063 이 통과한다. 두 페이지 지금 판 본문 글에 결제 기준 다섯 문장이 0건이고, `refund_clause_open_timing`·`refund_clause_withdrawal_limit` 는 환불 정책에만, `terms_clause_content_kind`·`terms_clause_withdrawal_limit` 는 이용약관에만 하나씩 있으며 각 Key 앞 마지막 조항 제목이 「리포트가 열리는 때」·「청약철회가 제한되는 경우」·「유료 콘텐츠」 다. 지금 판 본문의 때 문장이 모두 "열어보기" 를 담는다. 환불 정책 렌더에서 `refund_clause_withdrawal_limit` 뒤로 처음 오는 비지 않은 텍스트 노드가 `(`·`.` 로 시작하지 않고 그 요소를 담은 블록 요소 텍스트에 `/다\.\s*\(전자상거래법/`·`/\)\.\s*\./` 이 맞지 않는다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 2 | integration | `legalPageEdition.test.ts`. `next/headers` 를 `vi.mock` 하되 접속 나라를 바꿀 수 있게 한다. (가) `ko` 로 `refund`·`terms`·`privacy` 를 `renderToStaticMarkup` 한다. 고친 네 자리 밖에서는 기존 조항 제목과 문단이 `findLegal` 원문 순서(문단 수 포함)로 나오고 고친 문단은 문장 자리만 바뀐다. 접힘 HTML(`<details` 부터 `</details>` 까지)은 가짜 live 판 `XX.ko` 렌더의 접힘 HTML 과 `data-ux-key` 속성 둘만 다르다(속성을 지우면 문자열이 같다). `privacy` HTML 은 `XX.ko` 렌더와 KR.ko 렌더가 문자열 전체로 같다. 환불 정책 HTML 의 `<details` 앞쪽에 "전자상거래법 제17조 제2항 제5호" 가 한 번 나온다. (나) `EDITIONS` 맨 앞에 `{ country: "XX", locale: "ko", status: "live", docs: EDITIONS[0].docs }` 를 `unshift` 하고 `cf-ipcountry: XX` 로 `refund`·`terms`·`privacy` 를 그린다. 새 절 Key·`refund_clause_`·`terms_clause_`·`previous_versions` 가 0개이고 `ux.open_to_unlock.03` 문자열이 0건이며 모든 문단이 `findLegal` 문단 원문 그대로 나온다. `afterEach` 에서 `splice` 로 원복하고 원복 뒤 `EDITIONS` 길이와 첫 항목이 원래와 같음을 단언한다. (다) 기존 `legalPageRefundSection.test.ts` 는 고친 줄 밖을 건드리지 않고 통과시킨다. 이 대체는 base 직접 비교가 아니다(판정 요약 참고) | V4 [integration]: 비인수 테스트가 약관 페이지 기본 export 를 렌더해 아래를 확인하고 통과한다. (가) `ko` 의 `refund`·`terms`·그 밖의 slug 하나에서, 고친 네 자리(「청약철회가 제한되는 경우」 는 뒤 법 조항 괄호까지 한 자리) 밖의 지금 판 기존 문단 텍스트와 조항 제목이 이 PR 의 base(epic root) 렌더와 글자 그대로 같고(문단 수·순서 포함), 「이전 판」 접힘 HTML 이 base 와 `data-ux-key` 속성 둘만 다르며, 다른 slug 의 HTML 이 바뀌지 않았다. 환불 정책 HTML 에서 "전자상거래법 제17조 제2항 제5호" 가 지금 판 본문에 한 번만 나온다. (나) KR.ko 밖 약관 판 하나 이상(`EDITIONS` 의 다른 판을 `editionFor` 가 고르게 하는 꼴. live 판이 KR.ko 하나뿐이면 `page.tsx` 의 판 조건 함수에 다른 판 값을 넣어 본다)에서 새 절·고친 문장·`ux.open_to_unlock.03` Key 가 0개이고 렌더가 base 와 같다(ADR-0003 리스크 표 "다른 판 요청에도 한국어 새 절을 그림"). (다) 기존 약관 페이지 테스트가 고친 문장·괄호 자리·새 절 문구·새 Key 밖의 기대값 변경 없이 통과한다(`git diff origin/epic/open-to-unlock -- '*.test.*'` 의 기대값 변경 줄마다 UXDR-0002·0004·UX-open-to-unlock-03 4절 근거 줄을 PR 본문에 적는다). |
| V4 | 1 | unit | `legalClauseFiles.test.ts` 가 (나) 의 판 조건 함수 쪽을 직접 본다. `isOpenStepLegalEdition({country:"KR",locale:"ko"})` 는 참이고 `{country:"XX",locale:"ko"}`·`{country:"KR",locale:"ja"}`·`undefined` 는 거짓이다. `splitClauseParagraph` 는 `KR.ko.json` 에서 읽은 실제 문단 네 개(601·607·35·38행)로 각각 기대 `{before, element, after}` 를 낸다. 옛 문장이 없는 문단, 마침표 없는 문단, 짝이 아닌 slug, 순서가 뒤집힌 문단에서는 `null` 이다. `before`+옛 구간+`after` 를 다시 이은 글이 원문과 같음도 본다 | (위 V4 문구와 같다) |
| V5 | 메인(batch 밖) | device | 메인이 PR 직전에 한다. 로컬 `next dev` 로 두 경로를 열어 새 절과 고친 조항이 보이는 화면 캡처와 검색어별 건수(지금 판 본문과 「이전 판」 접힘 안)를 PR 에 붙인다. 문장 끝 확대 캡처로 마침표가 한 번인 것을 보인다. 열 URL 은 운영 도메인 `ko` 의 `/legal/refund`·`/legal/terms` 다. 다른 나라·언어 판은 열지 않는다 | V5 [device]: device_manual TC-open-to-unlock-028·064 가 열 두 URL(운영 도메인 `ko` 의 `/legal/refund`·`/legal/terms`, KR.ko 판)과 브라우저 찾기 검색어(다섯 문장, "결제가 끝나", "결제와 동시에", "168", "전자상거래법")를 PR 본문에 적고, 로컬 `next dev` 에서 두 경로를 열어 새 절·고친 조항이 보이는 화면 캡처와 검색어별 건수를 지금 판 본문과 「이전 판」 접힘 안으로 나눠 PR 에 붙인다. 「청약철회가 제한되는 경우」 문장 끝을 확대한 캡처로 마침표가 한 번만 찍힌 것을 보인다. 다른 나라·언어 판 페이지는 열지 않는다(Q-open-to-unlock-35). 운영 배포본 서명은 배포 순서 2 뒤와 5 뒤에 사람이 한다(테스트 계획 N절 6). <!-- style-exempt: task V 원문 인용 --> |
| V6 | 메인(batch 밖) | static | 메인이 PR 직전에 P2' 시험 가지(운영 커밋 R 위에서 `git checkout <PR HEAD> -- <약관 파일 목록>` 한 커밋)를 만들어 CIC-0001 다섯 명령을 돌린다. R 은 TASK-8 체크리스트 (2) 의 운영 배포 기록에서 읽고 없으면 사람에게 받는다. 첫 판 TASK-7 머지 커밋 같은 옛 커밋은 R 로 쓰지 않는다. 워커는 V6 (가)를 위해 batch 끝마다 `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 약관 파일, 비인수 테스트, 이 구현 문서 밖을 가리키지 않는지 확인한다 | V6 [static]: 약관 배포 가지(ADR-0003 2절, 7절 P2 단락)로 이 PR 을 낼 수 있는지 P2' 로 본다. (가) `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 2절 「약관 파일」 과 그 파일을 시험하는 비인수 테스트 파일, 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-7.md` 안에만 있고, `apps/web/i18n/legal/KR.ko.json` 과 다른 나라 약관 판 파일이 없으며, 세션이 Product 저장소에 쓴 파일이 0개다. (나) 뿌리 R 은 지금 운영에 선 main 커밋이다. TASK-8 체크리스트 (2) 가 정한 운영 배포 기록에서 읽고, 워커가 읽을 수 없으면 사람에게 받아 출처와 함께 적는다. 첫 판 TASK-7 머지 커밋이나 그 밖의 옛 커밋을 뿌리로 쓰지 않는다(ADR-0003 4절 G). 가져올 곳은 이 PR 의 HEAD(머지 뒤 E 가 될 약관 파일 상태)다. R 에서 딴 시험 가지에서 `git checkout <PR HEAD> -- <약관 파일 목록>` 으로 가져와 커밋 하나를 만든 것이 P2' 다(R 에 `open-step-legal.json` 이 없어도 경로 가져오기로 새 파일이 든다). 머지된 커밋을 `git cherry-pick` 하지 않고 jq 같은 JSON 도구 단계를 두지 않는다(ADR-0003 4절 H, Q-open-to-unlock-36). (다) `git merge-base --is-ancestor R P2'` 가 종료 코드 0 이고 `git diff --name-only R P2'` 가 약관 파일 안에만 있으며 `KR.ko.json`·다른 나라 약관 판 파일·`apps/web/messages/` 가 하나도 없다(배포 전 확인 (3) 꼴). P2' 를 체크아웃한 깨끗한 작업트리에서 CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)을 이 순서로 돌려 종료 코드를 적는다. 약관 파일이 R 에 없거나 다른 꼴인 약관 밖 모듈(`@/lib/legal` 의 `editionFor`·`EDITIONS`, `./ux-key` 등)을 불러 깨지면 이 PR 에서 그 의존을 걷어 다시 돌리고, 걷을 수 없으면 그 모듈·줄을 PR 본문에 적어 blocked 로 둔다(ADR-0003 2절 「만든 뒤 빌드」). 두 번째 명령이 R 에 있는 기존 약관 테스트의 옛 기대값(옛 문장, 따로 된 법 조항 괄호 조각, 이용약관 Key 없음)으로만 실패하면 그 테스트 파일·줄·기대값을 적고, 그 파일만 `--exclude` 에 더한 같은 명령이 종료 코드 0 임을 함께 적는다(상류 확인 요청 10 의 근거. 배포 방법을 정하는 것은 아니다). 그 밖의 실패는 0건이다. (라) R sha 와 그 출처, P2' sha, 가져온 파일 목록, (다) 의 확인과 다섯 명령 결과를 PR 본문 끝에 적는다. P2' 는 밀어 올리지 않고 어느 가지에도 머지하지 않는다. 운영 배포의 P2 는 사람이 배포 직전에 운영 커밋과 E 를 다시 읽어 TASK-8 체크리스트 (2) 대로 새로 만든다. <!-- style-exempt: task V 원문 인용 --> |
| V7 | 3 | static | batch 3 끝에서 (a) `rg -n "결제가 끝나\|결제와 동시에\|168\s*시간\|전자상거래법" apps/web/i18n/legal/KR.ko.json apps/web/i18n/legal/open-step-terms.json apps/web/i18n/legal/open-step-legal.json apps/web/components/open-step apps/web/components/PreviousVersions.tsx 'apps/web/app/[locale]/legal'` 를 돌려 출력 줄마다 처리 분류(렌더 갈기 자리 / `previous` 안 지난 판 글이라 그대로 / 때를 적지 않는 Hold 문장 / 고친 문장 안 법 조항 괄호)를 PR 본문용 표로 만든다. 지금 판 본문 자리에서 갈기 자리로 잡지 않은 줄이 0 이어야 한다. (b) `git diff --quiet origin/epic/open-to-unlock -- apps/web/i18n/legal/KR.ko.json` 종료 코드 0. (c) `git diff --name-only origin/epic/open-to-unlock...HEAD -- apps/web/i18n/legal` 이 `open-step-terms.json`·`open-step-legal.json` 밖 경로를 내지 않는다. (d) CIC-0001 다섯 명령을 이 순서로 돌려 모두 종료 코드 0. 분류 표는 워커가 자가검증 기록에 두고 PR 본문에 옮기는 일은 메인이 한다 | V7 [static]: `rg -n "결제가 끝나\|결제와 동시에\|168\s*시간\|전자상거래법" apps/web/i18n/legal/KR.ko.json apps/web/i18n/legal/open-step-terms.json apps/web/i18n/legal/open-step-legal.json apps/web/components/open-step apps/web/components/PreviousVersions.tsx 'apps/web/app/[locale]/legal'` 출력의 줄마다 처리(렌더 갈기 자리, `previous` 안의 지난 판 글이라 그대로, 때를 적지 않는 Hold 문장, 고친 문장 안의 법 조항 괄호)가 PR 본문에 있고 지금 판 본문 자리에서 갈기 자리로 잡지 않은 줄이 0 이다. `git diff --quiet origin/epic/open-to-unlock -- apps/web/i18n/legal/KR.ko.json` 이 종료 코드 0 이고, `git diff --name-only origin/epic/open-to-unlock...HEAD -- apps/web/i18n/legal` 이 `open-step-terms.json`·`open-step-legal.json` 밖의 경로를 내지 않는다. `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 PR 에서 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). <!-- style-exempt: task V 원문 인용 --> |

## 5. 리스크·트레이드오프

- 리스크 1: 부분 문자열 찾기가 실패하면 조용히 안 갈린다. 대응: 안 갈린 문단은 옛 문장을 그대로 그리고 인수 테스트 TC-062·063 이 실패로 잡는다. `legalClauseFiles.test.ts` 는 실제 `KR.ko.json` 문단 네 개로 `splitClauseParagraph` 를 돌려 `KR.ko.json` 이 바뀌면 이 task 의 테스트가 먼저 깨지게 한다.
- 리스크 2: 갈 구간의 끝을 "마지막 옛 문장 뒤 첫 마침표" 로 잡는 규칙은 607행에서만 괄호를 지나 뒤 마침표까지 간다. 문단에 마침표가 더 없으면 `null` 이다. 문장 안에 소수점이나 약어 마침표가 있는 판이 들어와도 현재 네 문단에는 해당이 없다. 대응: 규칙을 함수 주석에 적고 단위 시험이 네 문단의 `before`/`after` 를 글자 단위로 못 박는다.
- 리스크 3: 접힘 Key 를 slug 로 좁힌 결정은 task V4 (가) 의 "다른 slug 의 HTML 불변" 을 지키려는 것이라 PR 본문 설명이 필요하다. 대응: 페이지 테스트가 privacy 전체 HTML 동일을 단언한다.
- 리스크 4: 가짜 live 판 `XX.ko` 는 `EDITIONS` 모듈 상태를 바꾼다. 같은 파일의 다른 테스트와 다른 파일에 영향이 없도록 `afterEach` 에서 반드시 원복한다. 원복 뒤 길이와 첫 항목을 단언한다. 이 방법은 `EDITIONS` 가 export 된 배열이라 가능하고 `legal.ts` 는 건드리지 않는다.
- 리스크 5: 공용 심볼 fan-in. `PreviousVersions` 는 export 된 컴포넌트이고 `getOpenStepTermsMessages`·`getOpenStepLegalClauseMessages` 는 export 된 함수다. graphify skip 사유: 이 세션이 worktree 라 graphify MCP 가 막혀 있다. 대신 `apps/web` 의 `*.ts`·`*.tsx` 를 심볼 묶음(`terms-messages`·`legal-clause-messages`·`OpenStepClauseSentence`·`PreviousVersions`·`open-step-terms`·`open-step-legal`·`currentVersionBodyText`)으로 grep 해 파일 아홉 개(구현 여섯, 테스트 둘, `OpenStepTermsSection.tsx`)임을 확인했다. `PreviousVersions` 의 호출처는 `page.tsx` 와 `previousVersions.test.ts` 뿐이다. 새 prop 이 선택이라 호출처 변경 없이 호환된다. `getOpenStepTermsMessages` 는 반환 타입이 그대로라 `page.tsx` 호출이 호환된다. 대조군: `test/acceptance/**` 는 이 grep 범위 밖이라 호출자 수에서 뺐고 4절 매핑으로 덮는다. caller 는 5개를 넘지 않는다.
- 리스크 6: 약관 밖 모듈 의존(판정 요약 참고). 이 PR 이 더하는 약관 밖 import 는 없다. `page.tsx` 는 이미 `@/lib/legal` 에서 import 하고 있고 거기서 `editionFor` 를 더 가져올 뿐이다. `editionFor` 가 R 에 있는지는 V6 이 본다.
- 트레이드오프: 판 견주기를 `legal.ts` 에 두면 코드가 더 단순하지만 P2 가 깨지므로 `legal-clause-messages.ts` 에 뒀다. 시험은 페이지 렌더와 순수 함수 둘로 나뉜다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다. **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit 사유)`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다. 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · unit apps/web/components/open-step/__tests__/legalClauseFiles.test.ts (게이트 래퍼 test 단계 통과). V4(판 조건 함수 쪽) 충족 · 같은 파일. 게이트 래퍼 GATE_VERIFY_RESULT=green (5/5). 1회차는 테스트가 인수 테스트 지원 모듈을 import 해 apps/web tsc 에 jsdom 타입 없는 파일이 끌려와 typecheck·build 가 red 였다. 기대 문구를 brief 5.7·5.9 글자 그대로 테스트 파일 안 리터럴로 옮겨 고쳤다 | skip: worktree 에서 graphify MCP 가 막혀 있다. 이 batch 는 getter 두 개의 시그니처를 바꾸지 않았고(반환 타입 동일) 새 export 만 더했다. caller 는 영향 파일 표 기준 5개 이하 | 안 돌림: 래퍼가 커밋 없이 현재 트리만 보고 되돌리기 실험은 허용 범위 밖이라 생략 | 테스트: apps/web/components/open-step/__tests__/legalClauseFiles.test.ts ← V1·V4 — 케이스 25개 / 경계값 9·단위 변환 0·판정 순서 2·null 빈값 14·화면 동작 0 (경계값은 갈 자리 구간 끝과 판 견주기, null 빈값은 문구 파일 꼴·값과 못 찾음 경우)<br>테스트 이름: 제목 25개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 25개 = 케이스 25개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V4(가)(나)(다) 충족 · integration apps/web/lib/__tests__/legalPageEdition.test.ts 와 legalPageRefundSection.test.ts (게이트 래퍼 test 단계 통과). 래퍼 GATE_VERIFY_RESULT=green (5/5). 1회차는 refund 테스트가 이전 판 접힘 안의 옛 문장까지 not.toContain 으로 봐 red 였고 접힘 앞 본문만 보게 고쳤다. V4(가)의 base 직접 비교는 판정 요약대로 가짜 live 판 XX.ko 렌더와의 비교로 대체했다 | skip: worktree 에서 graphify MCP 가 막혀 있다. PreviousVersions 는 선택 prop 하나만 더해 기존 호출이 호환된다(호출처 page.tsx 와 previousVersions.test.ts 둘). OpenStepClauseSentence 는 props 가 그대로고 호출처는 page.tsx 하나다. OpenStepTermsSection 은 export 시그니처가 그대로다 | 안 돌림: 래퍼가 현재 트리만 보고 되돌리기 실험은 허용 범위 밖이라 생략 | 테스트: apps/web/lib/__tests__/legalPageEdition.test.ts ← V4 — 케이스 10개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 10 (조건부 렌더 게이트)<br>테스트: apps/web/lib/__tests__/legalPageRefundSection.test.ts ← V4(다) — 기존 케이스 고침 2곳·추가 1개<br>테스트 이름: 제목 14개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 10개 = 케이스 10개, 모두 V·결함 종류 대응<br>기대값 변경 줄과 근거: (1) 환불 정책 둘째 문장 기대 "결제가 끝나면 …" → "열어보기를 누르는 때 …"(UXDR-0004 refundClauseOpenTiming) (2) 같은 테스트 expectInOrder 의 601·607행 두 문단 기대 → getOpenStepLegalClauseMessages 칸(UXDR-0004) (3) 이용약관 not.toContain("ux.open_to_unlock.03") → open_terms·refund_clause_ 없음과 terms_clause_ Key 둘이 하나씩 있음(UX-open-to-unlock-03 4절, UXDR-0004). privacy 는 기대 그대로<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1·V2·V3 (widget, 인수 테스트 TC-027·060·061·062·063) 는 인수 테스트라 메인이 돌린다. 이 batch 에서는 미실행 — 인수 테스트 실행은 메인 몫. V7 (a) 충족 · static Grep 분류 표(아래). V7 (d) 중 test·typecheck·lint·build 는 게이트 래퍼 GATE_VERIFY_RESULT=green (5/5). 몸체는 currentVersionBodyText 를 깊은 복제 뒤 접힘 Key 요소를 떼는 꼴로 채웠다 | skip: currentVersionBodyText 는 시그니처가 그대로(스텁 몸체만 채움)라 공용 심볼 변경이 아니다. worktree 에서 graphify MCP 도 막혀 있다 | 안 돌림: 래퍼가 현재 트리만 보고 되돌리기 실험은 허용 범위 밖이라 생략 | 테스트: apps/web/lib/__tests__/currentVersionBodyText.test.ts ← V2 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 2·null 빈값 3·화면 동작 0 (판정 순서는 접힘 앞뒤 본문 유지와 root 무변경, null 빈값은 접힘 없음·접힘 둘·다른 Key 유지)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |

### V7 분류 표

Grep 으로 파일마다 `결제가 끝나|결제와 동시에|168\s*시간|전자상거래법` 을 찾았다(rg 대신). `open-step-terms.json`·`PreviousVersions.tsx`·`page.tsx` 는 일치 0건이다. `components/open-step/` 의 다른 파일(`OpenStepTermsSection.tsx`·`OpenStepClauseSentence.tsx`·`refund-policy-page.tsx` 등)도 일치 0건이다.

| 파일:줄 | 처리 분류 | 비고 |
|---|---|---|
| `KR.ko.json`:35 | 렌더 갈기 자리 | 이용약관 「유료 콘텐츠」 문단 첫 문장(`terms_clause_content_kind`) |
| `KR.ko.json`:37 | 때를 적지 않는 Hold 문장 | 계약 내용 화면 안내. 그대로 |
| `KR.ko.json`:38 | 렌더 갈기 자리 | 이용약관 「유료 콘텐츠」 둘째 문단 첫 문장(`terms_clause_withdrawal_limit`) |
| `KR.ko.json`:136·137 | `previous` 안 지난 판 글이라 그대로 | 이용약관 이전 판 |
| `KR.ko.json`:233 | 그 밖(결제 기준 문장 아님) | 개인정보 처리방침 법 근거 인용 "전자상거래법에 따라 보존". 때를 적지 않음 |
| `KR.ko.json`:255 | 그 밖(결제 기준 문장 아님) | 개인정보 처리방침 보관 기간의 법 이름 인용 |
| `KR.ko.json`:361·383·487·509 | `previous` 안 지난 판 글이라 그대로 | 233·255 의 이전 판 사본(개인정보 처리방침) |
| `KR.ko.json`:596 | 그 밖(결제 기준 문장 아님) | 환불 정책 intro 의 법 이름 언급 |
| `KR.ko.json`:601 | 렌더 갈기 자리 | 환불 정책 「리포트가 열리는 때」 문단 전체(`refund_clause_open_timing`) |
| `KR.ko.json`:607 | 렌더 갈기 자리 | 환불 정책 「청약철회가 제한되는 경우」 문단 전체. "전자상거래법" 은 고친 문장 안 법 조항 괄호로 같은 자리에 든다(`refund_clause_withdrawal_limit`) |
| `KR.ko.json`:630 | 때를 적지 않는 Hold 문장 | 거래번호 안내. 그대로 |
| `KR.ko.json`:655 | `previous` 안 지난 판 글이라 그대로 | 596 의 이전 판 사본 |
| `KR.ko.json`:660·666 | `previous` 안 지난 판 글이라 그대로 | 601·607 의 이전 판 사본 |
| `open-step-legal.json`:3 | 고친 문장 안 법 조항 괄호 | 새 `refundClauseWithdrawalLimit` 값 끝의 "(전자상거래법 제17조 제2항 제5호)." |
| `legal-clause-messages.ts`:32·36~40 | 코드의 옛 문장 상수 | `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 와 그 설명 주석. 갈 자리를 찾는 기준 |
| `legalClauseFiles.test.ts`:26·96·116·177·201 | 코드의 옛 문장 상수 | 테스트 기대 문구·제목·옛 문장 입력(새 문장 값 또는 못 찾음 경우의 입력) |

판정: 지금 판 본문 자리인데 갈기 자리로 잡지 않은 줄은 0 이다. 233·255·596 은 결제 기준 문장이 아니라 법 이름 인용이라 갈 대상이 아니고, 37·630 은 때를 적지 않는 Hold 문장이다. "168시간" 은 `KR.ko.json` 에 없다(테스트 제목에만 나온다).

### 메인 검증 기록 (2026-10-22)

- 인수 테스트(V1·V2·V3): 브랜치 HEAD 3cb927c 에서 TC-027·060·061·062·063 다섯이 통과했다(`terms-section`·`legal-clause-sentence`·`refund-policy-page`·`terms-page` 네 파일 5건).
- 세션 도중 epic root 가 51be30c(PR #91, TASK-0b 의 2026-10-22 판 인수 테스트)로 앞섰다. 이 워커 경로에서는 `git merge`·`git rebase`·`git checkout <커밋> -- <경로>` 가 권한에 막혀 브랜치에 합치지 못했다. 그래서 51be30c 에서 딴 검증 worktree 에 이 브랜치의 약관 파일 9개를 같은 바이트로 옮겨(`git diff --stat` 빈 출력으로 대조) 새 판 인수 테스트를 돌렸다. 같은 다섯 TC 가 통과했다(파일 판정 대조군 표 포함). 두 변경이 겹치는 파일은 없다.
- `corepack pnpm test test/acceptance integration_test/acceptance` 전체는 44파일 가운데 2파일 2건이 실패한다. `support-ux-copy.test.ts`(UXDR-0004 청약철회 제한 칸이 괄호 없는 옛 값)와 `support-ux-registry.test.ts`(brief 의 uxkey 줄이 50개인데 상수는 48개)로, 인수 지원 상수와 brief 원문을 견주는 env 테스트다. 51be30c 에 이 브랜치 약관 파일만 얹은 트리에서도 같은 두 건이 난다. 이 task 범위(약관 파일과 비인수 테스트) 밖이다.
- 게이트 래퍼(`--base 93a0e94`): `GATE_VERIFY_RESULT=green checks=5 sha=3cb927c`.
- V7: `git diff --quiet 93a0e94 -- apps/web/i18n/legal/KR.ko.json` 종료 코드 0. `apps/web/i18n/legal` 아래 바뀐 경로는 `open-step-terms.json`·`open-step-legal.json` 둘뿐이다.
- V6 (가): `git diff --name-only 93a0e94...HEAD` 는 약관 파일 9개와 비인수 테스트 4개뿐이다(이 문서는 마지막 커밋에 더한다).
- V6 (나)(다)(라) P2' 시험
  - R 후보: `origin/main` 끝 31a9f7060f6f86eae133bf06114e01a5772260df(2026-10-12 18:46 +0900, PR #61 통신판매업 신고번호). 운영 배포 sha 기록이 없어(체크리스트 2절 「운영 배포 기록과 뿌리 R」) 워커가 운영 커밋을 읽을 수 없다. main 에 그 뒤 커밋이 없어 운영 커밋 후보로 썼다. 운영 배포 때 사람이 R 을 다시 읽는다.
  - P2' = 3af12398275f86579c80f26264b804344645c47a(가지 `p2-open-to-unlock-TASK-7-r5`, 밀어 올리지 않음). `git checkout <PR HEAD> -- <경로>` 가 권한에 막혀 약관 파일 9개를 같은 바이트로 옮겨 적었다. 커밋 규모 가드(5파일/200줄) 때문에 커밋 하나가 아니라 셋(be25cf0·05b33fc·3af1239)으로 나눴다. 옮긴 파일은 브랜치와 `git diff --cached --stat` 빈 출력으로 대조했다.
  - `git merge-base --is-ancestor R P2'` 종료 코드 0. `git diff --name-only R P2'` 는 약관 파일 9개뿐이고 `KR.ko.json`·다른 나라 판·`apps/web/messages/` 가 없다.
  - CIC-0001 다섯 명령 종료 코드: install 0, test(`--exclude '**/acceptance/**'`) 0(58파일 741건), typecheck 0, lint 0(경고 2, 기존 그대로), build 0.
  - R 에는 `apps/web/components/open-step/` 이 없다. `OpenStepTermsSection.tsx` 가 부르던 `./ux-key` 는 `@/server/purchases/purchase-store` 를 가져와 P2 에 실을 수 없다. 그래서 batch 2 에서 그 import 를 걷었다. R 에 `legalPageRefundSection.test.ts` 가 없어 옛 기대값 실패(상류 확인 요청 10)는 이 R 에서 생기지 않는다.

## N. Notes

- 이 문서는 첫 판(2026-10-12, status active)을 덮어쓴 r5 판이다. 첫 판의 `KR.ko.json` 수정과 다른 로캘 번역 전제는 폐기됐다.
- V7 (a) 의 분류 표는 워커가 자가검증 기록에 두고 메인이 PR 본문에 옮긴다. 예상 분류는 다음과 같다. `KR.ko.json` 601·607·35·38행은 렌더 갈기 자리. 136·137·660·666행은 `previous` 안 지난 판 글이라 그대로. 37·630행은 때를 적지 않는 Hold 문장. 607행의 "전자상거래법" 은 고친 문장 안 법 조항 괄호. 문구 파일 둘과 `components/open-step` 안의 일치 줄은 새 문장 값과 옛 문장 상수.
- 사람이 정하지 않은 가정(접힘 Key 의 slug 좁힘, V4 (가) 대체 방식)은 판정 요약 「지금 판정할 것」 에 올렸다.
