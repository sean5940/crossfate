<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-12
last-reviewed: 2026-10-12
status: active
epic-key: open-to-unlock
task-id: TASK-7
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-7.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related:
  - .planning/epics/payment-launch/tasks/TASK-5.md
supersedes: null
superseded-by: null
---

# Impl: TASK-7 약관·환불 정책 페이지의 기존 환불 조항 뒤에 열어보기와 환불 절 세 문장을 더하고 열어보기 코드보다 먼저 따로 배포할 수 있게 한다

## 판정 요약

승인자가 표 네 개를 끝까지 읽지 않고도 "지금 내가 정할 것"을 알 수 있게 맨 앞에 둔다.

- 만드는 것: 환불 정책 페이지(`/legal/refund`, 한국어)의 현재 판 조항 맨 끝에 `유료 리포트 열어보기와 환불` 절(제목 하나와 문장 셋)을 더한다. 문구 사전 파일, 문구 모듈, 절 컴포넌트, 페이지 연결, 페이지 렌더 회귀 테스트가 든다. 결과·궁합 페이지와 열어보기 서버 코드는 건드리지 않는다.
- 지금 판정할 것:
  1. **`uxKey` 채우기를 이 task 에 넣는다(범위 확장).** TC-open-to-unlock-027(V1)은 첫 줄 `expectUxKeysMatchRegistry()` 에서 화면 01·02 의 모든 요소에 `uxKey` 를 불러 Key 문자열을 대조한다. `uxKey` 는 TASK-0a 스텁이라 빈 문자열을 낸다. 그래서 약관 절만 구현해서는 V1 이 통과할 수 없다. task 선행은 TASK-0m 뿐이고 `uxKey` 를 채우는 task 가 선행에 없다(2026-10-12 재계획이 TASK-3 을 선행에서 뺐다. task N절). 이 계획은 Batch 1 에서 `ux-key.ts` 의 `uxKey` 본문 한 줄만 채운다. 앱 안 호출처는 스텁 컴포넌트 셋뿐이고 어느 페이지도 아직 쓰지 않아 화면 동작은 바뀌지 않는다. 다른 길은 `uxKey` 를 채우는 task 를 선행에 넣고 Batch 1 을 지우는 것이다. 원문 위치: task 2절(범위에 `ux-key.ts` 없음)과 4절 V1, `test/acceptance/open-to-unlock/terms-section.test.tsx` 의 첫 단언, `integration_test/acceptance/open-to-unlock/support/ux-registry.ts` 의 `expectUxKeysMatchRegistry`, `apps/web/components/open-step/ux-key.ts` 의 `uxKey` 스텁.
  2. **V4 의 비교 기준을 `main` 에서 `origin/epic/open-to-unlock` 으로 바꿔 돌린다.** 에픽 브랜치에는 TASK-0a 스텁이 이미 들어 있다. `git diff --name-only origin/main origin/epic/open-to-unlock -- apps/web/server apps/web/app/api apps/web/app/actions.ts` 가 `apps/web/server/**` 파일 여럿과 `apps/web/app/api/open-step/open/route.ts` 를 낸다(2026-10-12 확인). 글자대로 `main` 기준이면 이 task 와 상관없이 V4 가 실패한다. 그래서 이 task 가 더한 변경분에 금지 경로가 없다는 확인으로 읽는다. 원문 위치: task 4절 V4.
  3. **문구 사전을 `apps/web/i18n/legal/open-step-terms.json` 새 파일에 둔다(task 권고는 `KR.ko.json`).** `KR.ko.json` 은 최상위가 문서 배열(`slug`·`title`·`sections`)이고 `lib/legal.ts` 의 `LegalEdition.docs: LegalDocument[]` 로 읽힌다. `openStepTerms.*` 네 칸을 끼울 곳이 없다. 문서 객체에 칸을 더하면 기존 약관 JSON 을 건드리게 되어 "기존 환불 조항 불변"을 파일 diff 로 보일 수 없다. 원문 위치: task 2절 메시지 항목과 `context/TASK-0a.md` 4절 메시지 사전 행.
  4. **"기존 환불 조항 바로 뒤"를 현재 판 마지막 절(`정책의 변경`) 뒤로 읽는다.** 같은 목록 컨테이너 안이고 이전 판 접힘(`PreviousVersions`) 앞이다. 원문 위치: task 2절 `page.tsx` 항목.
  5. **새 절 제목에는 이웃 절처럼 `N.` 번호가 붙지 않는다.** UXDR-0002 가 제목 문자열을 `유료 리포트 열어보기와 환불` 로 정했고 TC-027 이 `h2` 텍스트가 그 문자열과 같다고 단언한다. 원문 위치: brief 5.5 표 `약관 절 제목`과 TC-open-to-unlock-027.
- 남은 위험:
  - V3 는 `device` 만 받는다. 로컬 `next dev` 화면 캡처는 사람이 찍는다. 무인 워커는 dev 서버를 띄우지 못한다. PR 본문의 URL·캡처와 measurements 기록이 없으면 확인하지 않은 것이다.
  - 약관 절이 열어보기 단계보다 먼저 운영에 서는 동안 이 절은 아직 없는 기능을 적는다(ADR-0003 2절과 UX-open-to-unlock-03 N절). 프로젝트 규칙 "없는 기능을 된다고 쓰지 않는다"와 긴장한다. 그 기간을 줄이는 일은 배포 순서 2 와 4·5 를 같은 날 내는 운영 몫(TASK-8)이다.
  - 에픽 브랜치째 `main` 에 합치면 TASK-0a 스텁 route(`POST /api/open-step/open`, 500 을 내는 스텁)가 약관 절과 함께 운영에 선다. "약관 절만 담은 배포"를 어느 커밋으로 낼지는 사람이 정한다(미결 사안 표).
  - `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped` 로 끝났다. task 의 V 줄이 `V1 [widget]:` 꼴이라 스크립트가 V 를 읽지 못한다(task 파일은 시점 박제라 고칠 수 없다). 배정은 손으로 확인했고 자세한 내용은 Notes 의 `게이트 매핑 검사` 항목에 있다.
  - graphify skip 사유: 이 worktree 에 `graphify-out/graph.json` 이 없고 MCP 연결이 끊겨 있다(`graphify explain` 이 graph file not found). fan-in 은 단일 디렉터리 Grep 으로 5절에 적었다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 같은 페이지의 기존 문장과 새 절의 뜻이 부딪힌다. 환불 정책 `리포트가 열리는 때`("결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다")와 `청약철회가 제한되는 경우`("결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다"), 이용약관 `유료 콘텐츠` 절("결제와 동시에 제공이 시작되므로")은 열어보기 코드 배포(ADR-0003 배포 순서 5) 뒤에 사실과 어긋난다. 브리프 5.3 제목은 `약관·환불 정책 페이지` 인데 이 task 는 환불 정책 문서(slug `refund`)에만 절을 더한다 | 사람(법률·약관 판단). payment-launch TASK-5 최종 문장과 UXDR-0002 | 기존 문장을 고치는 CR 을 이 task 밖에서 열지 배포 순서 5 전에 맞출지 정한다. 이용약관에도 절이 필요한지 함께 정한다. 이 task 는 기존 문장을 바꾸지 않는다(task 2절 명시적 제외) |
| `uxKey` 를 채울 task 가 선행에 없다(판정 요약 1번) | 사람(승인자) | Batch 1 을 받아들이거나 `uxKey` 를 채우는 task 를 선행에 넣고 Batch 1 을 뺀다 |
| "약관 절만 담은 배포"를 낼 커밋 단위. 에픽 브랜치에는 스텁 route 와 스텁 컴포넌트가 이미 있어 에픽 브랜치째 합치면 운영에 함께 선다 | 사람(TASK-8 체크리스트) | 약관 절 선배포용 커밋(이 task 만 골라 담기 또는 스텁 포함 수용)을 정하고 sha 를 TASK-8 이 가리키게 한다 |

## 1. 가정·전제

구현 시작 전 명시화한 가정. 사용자가 동의한 뒤에만 다음 단계 진입.

- A1: 절이 나가는 곳은 환불 정책 문서 하나다. `apps/web/server/open-step/guarded-routes.ts` 머리 주석(TASK-0a 대응표)이 "열어보기 약관 절은 이 페이지의 환불 정책 문서(slug `refund`, 주소 `/legal/refund`)에 들어간다"고 적었다. 한국어 주소에는 로캘 접두어가 없다(`localePath`, 기본 로캘 ko).
- A2: 약관 판은 지금 `KR.ko` 하나만 `live` 다(`apps/web/lib/legal.ts` 의 `EDITIONS`). `editionFor` 는 `live` 판이 없는 언어에 문서를 주지 않아 다른 언어의 약관 주소는 404 다. 그래서 `getOpenStepTermsMessages` 의 "없는 로캘은 ko" 물러섬은 지금 화면에 드러나지 않는 안전장치다. ADR-0004(약관은 번역이 아니라 나라 법으로 따로 쓴다)를 깨지 않는다.
- A3: 새 절은 `LegalDocument.sections` 에 넣지 않고 페이지가 `sections` 뒤에 따로 그린다. `legal.test.ts` 가 각 문서의 마지막 절을 적용일 문장("정책의 변경")으로 단언하고 `previous`·`notice` 구조를 고정한다(payment-launch TASK-5). 절을 `sections` 에 넣으면 그 테스트 기대값이 바뀐다.
- A4: `OpenStepTermsSection` 은 서버에서 그리는 순수 표시 컴포넌트다(`'use client'` 없음. 상태·훅 없음). 문구는 서버 페이지가 `getOpenStepTermsMessages(locale)` 로 골라 prop 으로 넘긴다. ADR-0001 2절의 화면 문구 규칙과 같은 모양이다.
- A5: 컨테이너 대안. 이 task 는 새 화면이 아니라 기존 라우트 안의 한 절이다. 별도 라우트(`/legal/open-terms` 등)는 TC-028 과 UX-open-to-unlock-03 이 "환불 정책 페이지의 기존 환불 조항 뒤"로 못박았고 `LEGAL_SLUGS` 를 늘려 약관 목록과 내비게이션을 바꾸므로 배제한다. 접힘(`details`)은 TC-028 이 "절 제목과 세 문장이 보인다"를 요구하고 UXDR-0002 가 고지 문구를 접힘으로 두지 않는다고 한 취지와 어긋나 배제한다.
- A6: V2 테스트는 `apps/web/lib/__tests__/` 에 둔다. 이유는 둘이다. 하나는 V5 의 `--exclude '**/acceptance/**'` 에 걸리지 않아 `gate_verify.sh` 가 돌린다는 것이다. 다른 하나는 `jsdom` 이 루트 개발 의존성이고 타입 선언(`@types/jsdom`)이 의존성 목록에 없어 `apps/web` 타입 검사에서 막힐 수 있다는 것이다. 그래서 DOM 파서 대신 HTML 문자열 검사를 쓴다. 페이지는 `async` 라서 기본 export 를 직접 불러 돌려받은 요소를 `renderToStaticMarkup` 으로 그린다(TASK-0b 의 `page-env.ts` 와 같은 방식이다. `noticeBanner.test.ts` 가 같은 도구로 `next/link` 를 그린다). 자식이 모두 동기 컴포넌트라 이 방식이 된다.
- A7: 결함 수정 task 가 아니라서 근본 원인 표는 뺀다.

## 2. 영향 파일

**추정이 아니라 검증된 경로**. 파일이 실재하는지 확인한 뒤 표에 적는다.

`출처` 칸에는 그 파일을 영향 파일로 처음 찾게 한 경로를 적는다. 여럿이면 쉼표로 잇는다.
`trace`(L1 이 입력 사본에 넣은 trace 주입·`sdlc trace impact` 결과)·`seed`(T-Box 개념 멤버를 따라간 개념 시드)·`qmd`(qmd 검색)·`read`(파일을 직접 읽어 찾음) 네 값만 쓴다.
출처가 `trace`·`seed` 뿐인 파일 수가 효과 지표 「고유 기여」의 원천이다(ADR-0011 2.10).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | 수정 | 문서가 `refund` 일 때 `sections` 목록 맨 끝(같은 `space-y-8` 컨테이너 안)에 `<OpenStepTermsSection messages={getOpenStepTermsMessages(locale)} />` 를 더한다. 다른 slug 는 그대로다 | qmd, read |
| `apps/web/components/open-step/OpenStepTermsSection.tsx` | 수정 | 빈 `<section />` 스텁을 `section` 안의 `h2` 하나와 문장 `p` 셋으로 채운다. Key 다섯을 `UX_KEY_ATTR` 로 단다. 클래스는 이웃 절(`page.tsx` 의 현재 판 절)과 같은 것을 쓴다 | read |
| `apps/web/components/open-step/terms-messages.ts` | 수정 | 네 칸을 사전(`open-step-terms.json`)에서 읽고 없는 로캘은 ko 로 돌린다. `OPEN_STEP_TERMS_MESSAGES_KO` 는 사전의 `ko` 값이다 | read |
| `apps/web/i18n/legal/open-step-terms.json` | 신규 | 로캘 키 아래 네 칸(`heading`·`clauseOpenStart`·`clauseRefundWindow`·`clauseTocPreview`)을 둔다. 지금은 `ko` 만 있다. `i18n/legal/` 디렉터리는 실재하고 이 파일을 나열하거나 모양을 검사하는 코드는 확인한 범위에 없다(`scripts/i18n/check-locale.mjs` 에는 약관을 번역 대상에서 뺀다는 주석만 있다) | read |
| `apps/web/components/open-step/ux-key.ts` | 수정 | Batch 1. `uxKey` 본문을 `ux.open_to_unlock.<NN>.<element>` 문자열로 채운다(판정 요약 1번) | read |
| `apps/web/lib/__tests__/legalPageRefundSection.test.ts` | 신규 | V2 비인수 통합 테스트. 기존 `legal.test.ts` 와 같은 디렉터리에 둔다 | read |

**손대지 말 것**: task 2절 「건드리면 회귀 나는 것」을 이어받는다.

- `apps/web/i18n/legal/KR.ko.json` 과 나머지 판 JSON 전부: 기존 환불 조항 불변의 증거다. V2 의 정적 확인이 이 파일들이 diff 에 없음을 본다.
- `apps/web/lib/legal.ts`: `LegalDocument`·`legalDocs`·`findLegal`·`EDITIONS`. 국가·언어별 약관 선택(`docs/adr/0004-legal-by-country-and-language.md`)을 건드리지 않는다.
- payment-launch TASK-5 의 약관 테스트 `apps/web/lib/__tests__/legal.test.ts`("실결제 기준 개정" 묶음)와 `previousVersions.test.ts`·`notice.test.ts`·`noticeBanner.test.ts`: 기대값 변경 없이 통과해야 한다.
- 인수 테스트 `test/acceptance/open-to-unlock/terms-section.test.tsx` 와 `integration_test/acceptance/open-to-unlock/**`: 테스트가 명세다. 고치지 않는다.
- `apps/web/components/open-step/ux-key.ts` 의 `screenOf`·`OpenStepScreen`·`OpenStepElement`: 다른 task 가 채울 곳이다. 화면 03 Key 는 이 모듈에 더하지 않고 절 컴포넌트 안 문자열 상수로 둔다.
- `apps/web/components/open-step/messages.ts` 와 `apps/web/i18n/<locale>/ui.json`: TASK-3 영역(`openStep.*`)이다.
- 결과·궁합 페이지, `apps/web/app/actions.ts`, `apps/web/app/api/**`, `apps/web/server/**`: 열어보기 코드다(task 2절 명시적 제외, V4).

**UI 명세 대조** (brief 5.3·5.5 대 이 계획. 어긋난 곳은 판정 요약에 올렸다)

| 항목 | 명세 원문 | 이 계획 | 판정 |
|---|---|---|---|
| 상태 | 5.3 `na:` loading·empty·error·offline. `default` 하나 | 서버에서 한 번 그리는 정적 절. 상태 분기 없음 | 일치 |
| 절 컨테이너 | `ux.open_to_unlock.03.open_terms` | `section`. `data-ux-key` 는 `UX_KEY_ATTR` 로 단다 | 일치 |
| 절 제목 | 5.5 표 `약관 절 제목`(`유료 리포트 열어보기와 환불`). Key `open_terms_heading` | `h2`. 텍스트는 사전의 `heading`. 번호 없음 | 문자열 일치. 번호 없음은 판정 요약 5번 |
| 문장 1 | 5.5 표 `약관 문장 1`. Key `clause_open_start` | `p`. 사전 `clauseOpenStart` | 글자 그대로 |
| 문장 2 | 5.5 표 `약관 문장 2` 전문. Key `clause_refund_window` | `p`. 사전 `clauseRefundWindow` | 글자 그대로 |
| 문장 3 | 5.5 표 `약관 문장 3`. Key `clause_toc_preview` | `p`. 사전 `clauseTocPreview` | 글자 그대로 |
| 순서·문단 | 5.3 default: 절 제목 아래 세 문장이 각각 한 문단 | `section` 안에 `h2` 다음 `p` 셋(문단 묶음 `div` 하나 안) | 일치 |
| 배치 | 5.3 default: 기존 본문에 절이 더해진다. task: 기존 환불 조항 바로 뒤 | 현재 판 마지막 절 뒤 이전 판 접힘 앞 | 해석 한 건(판정 요약 4번) |
| 문구 정본 | 5.3 default 는 문장 요약이고 5.5 표가 글자 그대로의 정본이다 | 5.5 표 문구를 쓴다 | TC-027 과 같은 판단 |
| 스타일 | 명세에 없음 | 이웃 절의 클래스(`font-display text-xl font-bold text-[var(--color-gold-soft)]` 제목, `text-[14px] leading-relaxed text-[var(--color-text)]/85` 문단, `mt-3 space-y-2.5` 문단 묶음)를 그대로 쓴다. 새 값을 지어내지 않는다 | 명세 없는 곳은 기존 코드 재사용 |
| 적용 문서 | 5.3 제목 `약관·환불 정책 페이지` 이고 default 는 `기존 약관·환불 정책 본문` | 환불 정책 문서(`refund`)만 | 미결 사안 표 첫 행 |

**문구 사전 내용** (`apps/web/i18n/legal/open-step-terms.json`. 값은 brief 5.5 표의 `약관 절 제목`과 `약관 문장 1·2·3` 셀을 글자 그대로 옮긴다. 이 문서를 쓸 때 `ux-registry.ts` 의 `UXDR_0002` 상수와 대조했다)

```json
{
  "ko": {
    "heading": "유료 리포트 열어보기와 환불",
    "clauseOpenStart": "유료 리포트는 열어보기를 누르는 때 디지털 콘텐츠 제공이 시작되며, 그 뒤에는 청약철회(환불)를 할 수 없습니다.",
    "clauseRefundWindow": "열어보기를 누르지 않은 리포트는 결제 확인 시각부터 168시간(7일) 이내에 문의하시면 결제 금액 전액을 환불해 드립니다. 기간은 문의를 접수한 시각을 기준으로 판단하며, 문의한 뒤 환불 처리 전에 열어보기를 누르면 환불되지 않습니다.",
    "clauseTocPreview": "열어보기를 누르기 전에는 리포트의 목차(섹션 제목)를 미리 보여 드립니다."
  }
}
```

`ko` 객체에는 이 네 키만 둔다. `terms-section.test.tsx` 가 `toEqual` 로 네 칸만 있는 객체와 견주므로 키를 더하면 실패한다.

## 3. Commit 로드맵

작업을 batch로 쪼갠다. 각 batch는 독립 리뷰·롤백 가능해야 한다.

영향 파일이 다섯 개를 넘어 한 batch 로 낼 수 없다. 나눈 기준은 책임이다. UX Key 문자열 함수(Batch 1)와 약관 절 화면(Batch 2)이다. 절 컴포넌트와 그 화면 배치(페이지 연결)는 한 batch 에 둔다. Batch 1 은 판정 요약 1번의 범위 확장이라 받아들이지 않으면 이 batch 만 빼면 된다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 열어보기 UX Key 문자열 함수를 채운다 | `apps/web/components/open-step/ux-key.ts` | `corepack pnpm typecheck`. `corepack pnpm exec vitest run test/acceptance/open-to-unlock/terms-section.test.tsx` 가 첫 단언(화면 01·02 요소 전부의 `uxKey` 대조)을 넘어 약관 문구 대조에서 멈춘다. 문구는 Batch 2 몫이라 이 시점에는 빈 문자열이다 |
| 2 | 환불 정책 페이지에 열어보기와 환불 절을 더한다 | `apps/web/i18n/legal/open-step-terms.json`, `apps/web/components/open-step/terms-messages.ts`, `apps/web/components/open-step/OpenStepTermsSection.tsx`, `apps/web/app/[locale]/legal/[slug]/page.tsx`, `apps/web/lib/__tests__/legalPageRefundSection.test.ts` | `corepack pnpm exec vitest run test/acceptance/open-to-unlock/terms-section.test.tsx` 통과(V1). 새 테스트 파일 `apps/web/lib/__tests__/legalPageRefundSection.test.ts` 와 기존 약관 테스트를 묶어 `corepack pnpm exec vitest run apps/web/lib/__tests__/legalPageRefundSection.test.ts apps/web/lib/__tests__/legal.test.ts apps/web/lib/__tests__/previousVersions.test.ts apps/web/lib/__tests__/notice.test.ts apps/web/lib/__tests__/noticeBanner.test.ts` 통과(V2). `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock`(V5) |

Batch 2 의 판정은 두 가지다. 새로 쓰는 조건부 렌더 게이트(`doc.slug === "refund"` 일 때만 절을 그린다)는 결함 종류 「화면 동작 판정」이라 새 테스트 파일이 포함 파일에 있다. 사전에서 로캘을 찾고 없으면 ko 로 돌리는 폴백(결함 종류 「null 빈값」)은 TASK-0b 의 인수 테스트(`getOpenStepTermsMessages('ko')`·`('xx')`)가 확인하므로 새 파일을 만들지 않는다. 줄 수 추정은 사전 8줄, 문구 모듈 30줄 안팎, 절 컴포넌트 45줄 안팎, 페이지 10줄 안팎, 테스트 85줄 안팎이라 200줄 안쪽이다. 테스트가 90줄을 넘으면 도우미를 줄인다. 판정이 든 batch 에서 테스트를 떼어 내지 않는다.

## 4. 검증 매핑

task 파일의 검증 기준이 어느 batch에서 만족되는지. 마지막 열에는 task 파일의 V 문구를 **사용자 의도 그대로** 옮긴다 — 표면 주장으로 바꿔 적으면(예: "썸네일이 카드의 80%를 차지한다"를 "정렬을 바꿨다"로) 승인자가 대조할 원문이 문서에서 사라진다.

게이트 칸에는 `~/.ai-config/references/verification-gates.md` 의 다섯 값(unit·widget·integration·static·device)만 쓴다. 수동·리뷰어 확인·DevTools 로 본다는 게이트가 아니다. 한 V를 게이트 여럿이 받으면 게이트마다 행을 나눠 적는다(정상이다).

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2 | widget | `corepack pnpm exec vitest run test/acceptance/open-to-unlock/terms-section.test.tsx`. TC-open-to-unlock-027 이 `expectUxKeysMatchRegistry()`(Batch 1 몫)와 `expectTermsMessagesMatchUxdr()`(Batch 2 몫)로 Key 와 문구를 먼저 대조한 뒤 `OpenStepTermsSection` 을 `OPEN_STEP_TERMS_MESSAGES_KO` 로 렌더해 `section` 안 `h2`·`p` 셋의 태그와 텍스트와 문서 순서를 단언한다. 전체 묶음 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 는 다른 task 몫 TC 가 아직 실패하므로 이 task 의 판정으로 쓰지 않는다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-027 이 통과한다. `OPEN_STEP_TERMS_MESSAGES_KO` 네 칸이 UXDR-0002 문구와 글자 그대로 같고 `getOpenStepTermsMessages('ko')`·`('xx')` 가 그 값이며, 렌더한 절이 `section` 안 `h2` 와 `p` 셋을 그 순서로 담는다 <!-- style-exempt: task V 원문 인용 --> |
| V2 | 2 | integration | `apps/web/lib/__tests__/legalPageRefundSection.test.ts`. `vi.mock("next/headers")` 로 `headers()` 만 빈 `Headers` 로 바꾼다(대체한 협력자 하나). 페이지 기본 export 를 `locale` ko 로 불러 `renderToStaticMarkup` 한다. 케이스는 셋이다. 첫째 `refund` 는 현재 판 절 제목 목록(원문을 테스트에 고정)과 모든 문단이 원문 그대로 같은 순서로 나온다. 둘째 `refund` 는 `data-ux-key="ux.open_to_unlock.03.open_terms"` 가 한 번 나오고 현재 판 마지막 문단 뒤와 `<details`(이전 판 접힘) 앞에 있으며 제목과 문장 셋이 이 순서다. 셋째 `terms`·`privacy` 에는 `ux.open_to_unlock.03` 도 절 제목도 없다. 둘째가 양성 대조이고 셋째가 음성 쌍이다. 같은 묶음에 기존 `legal.test.ts`·`previousVersions.test.ts`·`notice.test.ts`·`noticeBanner.test.ts` 를 넣어 기대값 변경 없이 통과함을 본다 | 비인수 테스트가 약관 페이지 기본 export 를 환불 정책 slug·`ko` 로 렌더한 HTML 에서 기존 환불 조항 텍스트가 바뀌지 않았고 `ux.open_to_unlock.03.open_terms` 절이 그 조항보다 문서 순서상 뒤에 있음을, 다른 slug 에는 그 절이 없음을 확인하고 통과한다. payment-launch TASK-5 의 기존 약관 테스트가 기대값 변경 없이 통과한다 <!-- style-exempt: task V 원문 인용 --> |
| V2 | 2 | static | `git diff --name-only origin/epic/open-to-unlock` 출력에 `apps/web/i18n/legal/KR.ko.json` 같은 기존 판 JSON 과 `apps/web/lib/__tests__/legal.test.ts` 가 없다. 기존 환불 조항 문장과 payment-launch TASK-5 테스트 기대값을 이 task 가 손대지 않았다는 확인이다 | 비인수 테스트가 약관 페이지 기본 export 를 환불 정책 slug·`ko` 로 렌더한 HTML 에서 기존 환불 조항 텍스트가 바뀌지 않았고 `ux.open_to_unlock.03.open_terms` 절이 그 조항보다 문서 순서상 뒤에 있음을, 다른 slug 에는 그 절이 없음을 확인하고 통과한다. payment-launch TASK-5 의 기존 약관 테스트가 기대값 변경 없이 통과한다 <!-- style-exempt: task V 원문 인용 --> |
| V3 | 2 | device | 사람이 PR 마다 한다. `corepack pnpm dev` 로 개발 서버를 띄우고 `http://localhost:3000/legal/refund` 를 브라우저로 열어 절 제목과 세 문장이 기존 조항 뒤에 보이는 화면을 캡처해 PR 에 붙인다. PR 본문에 운영 도메인의 같은 경로 `https://crossfate.app/legal/refund` 를 적는다. 기록 경로 `.planning/epics/open-to-unlock/measurements/YYYY-MM-DD-terms-refund-section.md`. 운영 배포본 서명(TC-open-to-unlock-028)은 열어보기 단계 운영 배포 뒤 사람이 한다 | device_manual TC-open-to-unlock-028 이 열 페이지 URL(운영 도메인의 `ko` 환불 정책 slug 경로)을 PR 본문에 적고, 로컬 `next dev` 에서 같은 경로를 열어 절 제목과 세 문장이 보이는 화면 캡처를 PR 에 붙인다. 운영 배포본 서명은 열어보기 단계 운영 배포 뒤 사람이 한다(테스트 계획 N절 6) <!-- style-exempt: task V 원문 인용 --> |
| V4 | 1, 2 | static | `git diff --name-only origin/epic/open-to-unlock` 출력(이 task 가 더한 변경분)에 `apps/web/app/[locale]/result/`·`apps/web/app/[locale]/match/`·`apps/web/app/actions.ts`·`apps/web/app/api/`·`apps/web/server/` 아래 경로가 없다. 기준을 `main` 에서 에픽 브랜치로 바꾼 까닭은 판정 요약 2번에 있다. PR 본문 끝의 머지 커밋 sha 는 머지 뒤 사람이 적는다 | `git diff --name-only main` 에 `apps/web/app/[locale]/result/**`·`apps/web/app/[locale]/match/**`·`apps/web/app/actions.ts`·`apps/web/app/api/**`·`apps/web/server/**` 가 없다. 이 task 의 머지 커밋이 ADR-0003 2절 배포 순서 2 의 "약관 절만 담은 배포" 로 쓸 수 있다는 확인이고, 머지 커밋 sha 를 PR 본문 끝에 적어 TASK-8 체크리스트가 가리킬 수 있게 한다 <!-- style-exempt: task V 원문 인용 --> |
| V5 | 2 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock`. 래퍼가 `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 를 이 순서로 돌린다. 마지막 줄 `GATE_VERIFY_RESULT=green` | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령) |

## 5. 리스크·트레이드오프

- 리스크: 약관 절이 열어보기 단계보다 먼저 선다. 운영에 없는 기능을 적는 기간이 생긴다.
  - 대응: ADR-0003 이 받아들인 순서다. 이 task 에는 기간을 줄일 수단이 없다. TASK-8 체크리스트(배포 순서 2 와 4·5 를 같은 날)가 맡는다. PR 본문에 알린다.
- 리스크: 같은 페이지의 기존 문장("결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다")과 새 절의 뜻이 부딪힌다.
  - 대응: 이 task 는 기존 문장을 고치지 않는다(범위 제외). 미결 사안 표 첫 행으로 올렸다. 기존 문장 일부를 `legal.test.ts` 가 고정하므로 CR 이 나오면 그 테스트 기대값도 함께 정한다.
- 리스크: 다른 판이 `live` 가 되면 `getOpenStepTermsMessages` 가 ko 로 물러서 한국 법 문장이 그 나라 약관 페이지에 뜬다.
  - 대응: 지금은 `KR.ko` 만 `live` 라 일어나지 않는다. 새 판을 켜는 변경이 그 나라 법으로 약관 절을 새로 써서 `open-step-terms.json` 에 로캘 키를 더한다(번역으로 옮기지 않는다. ADR-0004). 이 task 는 로캘 키를 더하지 않는다.
- 리스크: 사전에서 읽는 로캘 문자열이 `constructor` 같은 객체 기본 속성 이름이면 함수가 돌아온다.
  - 대응: 사전에서 읽기 전에 자기 속성인지(`Object.hasOwn`) 보고 아니면 ko 값을 돌려준다. 입력은 `pageLocale` 이 걸러 낸 로캘이라 실제로는 닿지 않는 경로다. `getOpenStepTermsMessages('xx')` 인수 테스트가 폴백을 확인한다.
- 리스크: V2 테스트의 `next/headers` 모킹 키가 맞지 않으면 `headers()` 가 요청 범위 밖에서 던진다.
  - 대응: 테스트가 `apps/web` 안에 있어 `vi.mock("next/headers")` 가 페이지가 부르는 모듈과 같은 파일로 풀린다. 안 걸리면 TASK-0b 의 `page-env.ts` 가 쓰는 실제 경로 키 `@/node_modules/next/headers.js` 로 바꾼다. 같은 파일을 가리킨다.
- 리스크: `uxKey` 를 채우면 스텁 컴포넌트가 `data-ux-key` 에 빈 문자열 대신 값을 낸다.
  - 대응: fan-in(2026-10-12 기준). 앱 안 호출처는 `ReportArea.tsx`·`OpenStepReport.tsx`·`OpenedReport.tsx` 셋이고 모두 스텁이다. `apps/web/app` 아래 어느 파일도 이 셋을 import 하지 않는다(Grep 확인). 테스트 쪽은 `ux-registry.ts` 한 곳이 `uxKey` 를 부르고 인수 테스트 여러 파일이 `expectUxKeysMatchRegistry` 를 부른다. 앱 안 호출처가 5 이하라 batch 분할은 필요 없다. 다른 task 가 같은 함수를 채워도 본문이 한 줄이라 충돌이 가볍다.
- 리스크: `terms-messages.ts` 와 `OpenStepTermsSection.tsx` 의 export 를 인수 테스트가 import 한다.
  - 대응: fan-in(2026-10-12 기준). 앱 코드 호출처는 이번에 더하는 `page.tsx` 하나다. 테스트 호출처는 `terms-section.test.tsx` 와 `ux-registry.ts`(인수 테스트 전체가 가져가는 지원 모듈) 둘이다. export 이름과 시그니처는 바꾸지 않는다. graphify skip 사유: worktree 에 `graphify-out/graph.json` 이 없고 MCP 연결이 끊겼다(`graphify explain` 이 graph file not found). 호출처는 단일 디렉터리 Grep 으로 확인했다.
- 리스크: 환불 정책 JSON 의 "정책의 변경" 절(적용일과 바뀐 내용 문장)이 새 절을 언급하지 않는다. 약관을 바꿀 때 알리는 규칙(적용일 7일 전 공지. 이용자에게 불리하면 30일 전)이 이 절에 걸리는지는 이 task 가 정하지 않는다.
  - 대응: 약관 적용일 공지 규칙은 task 2절이 payment-launch TASK-5 몫으로 제외했다. PR 본문에 한 줄로 알려 사람이 판단하게 한다.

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
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 첫 단언은 충족이고 V1 전체는 not-yet 이다. widget test/acceptance/open-to-unlock/terms-section.test.tsx 가 `expectUxKeysMatchRegistry()` 를 통과하고 다음 줄 `expectTermsMessagesMatchUxdr()`(약관 문구 Batch 2 몫)에서 멈춘다. V4 충족 · static `git diff --name-only origin/epic/open-to-unlock` 이 `ux-key.ts` 와 이 문서 둘뿐이다. 참고로 `gate_verify.sh --base origin/epic/open-to-unlock` 은 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build)였다. V2·V3·V5 판정은 Batch 2 몫이다 | skip: `uxKey` 의 이름·시그니처·export 가 그대로이고 본문 한 줄만 바뀌어 4a 대상이 아니다. graphify MCP 도 끊겨 있다. 참고용 fan-in 은 단일 디렉터리 Grep 으로 앱 호출처 3곳(`ReportArea.tsx` `OpenStepReport.tsx` `OpenedReport.tsx` 모두 스텁)이고 `apps/web/app` 아래에서 `open-step/ux-key` 를 import 하는 파일은 0건이다 | 판별자는 `ux-key.ts` 의 `return "";` 개수다. 고친 본문은 0개이고 `uxKey` 본문만 Edit 로 되돌리면 1개다. 되돌린 상태에서 terms-section.test.tsx 가 36줄 `expectUxKeysMatchRegistry()` 에서 `expected '' to be 'ux.open_to_unlock.01.report_area'` 로 실패했다. 복구 뒤 `return "";` 0개이고 `git diff --stat` 은 1 file 3 insertions 3 deletions(본문 한 줄과 머리 주석 두 줄)이다. 같은 테스트는 37줄 약관 문구 대조에서 멈춘다 | - 테스트: 미작성 — 이 batch 는 문자열 템플릿 한 줄과 머리 주석만 바꾼다. 결함 종류 다섯 어느 것도 새로 쓰거나 고치지 않는다. V1 첫 단언은 이미 인수 테스트(`terms-section.test.tsx` 와 `support/ux-registry.ts` 의 `expectUxKeysMatchRegistry`)가 소유한다<br>- 테스트 이름: 추가·수정한 테스트 0개라 대조할 제목 없음<br>- 케이스 판단: 시나리오 0개 = 케이스 0개 (추가한 케이스 없음)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · widget test/acceptance/open-to-unlock/terms-section.test.tsx 1건 통과. TC-open-to-unlock-027 이 `expectUxKeysMatchRegistry()`·`expectTermsMessagesMatchUxdr()`·`section` 안 `h2`+`p` 셋 순서 단언을 모두 넘었다. 전체 묶음 명령은 다른 task 몫 TC 가 실패하는 상태라 계획 4절대로 돌리지 않았다<br>V2 충족 · integration apps/web/lib/__tests__/legalPageRefundSection.test.ts 4건과 기존 legal·previousVersions·notice·noticeBanner 4파일 68건을 합쳐 72건 통과. 기존 약관 테스트 기대값은 고치지 않았다. static `git diff --name-only origin/epic/open-to-unlock` 출력에 `KR.ko.json` 과 `legal.test.ts` 가 없다<br>V3 not-yet · 대기 — device .planning/epics/open-to-unlock/measurements/YYYY-MM-DD-terms-refund-section.md (무인 워커라 dev 서버를 띄우지 않았다. URL 두 개와 화면 캡처는 사람이 PR 에 붙인다)<br>V4 충족 · static `git diff --name-only origin/epic/open-to-unlock` 출력은 impl 문서와 `page.tsx` 와 `OpenStepTermsSection.tsx` 와 `terms-messages.ts` 와 `ux-key.ts`(Batch 1)뿐이다. 아직 추적하지 않는 새 파일 둘(`open-step-terms.json`·`legalPageRefundSection.test.ts`)도 금지 경로 밖이다<br>V5 충족 · static `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 의 마지막 줄 `GATE_VERIFY_RESULT=green checks=5`(install·test·typecheck·lint·build) | 호출은 했으나 caller 수는 판정 불가다. `graphify explain "getOpenStepTermsMessages" --graph .planning/graphify-out/graph.json` 이 호출 엣지 0건을 냈다. 호출처가 있는 대조군 `findLegal`(page.tsx 가 부른다)도 0건이라 그래프가 TS 호출 엣지를 만들지 않는 것으로 본다. 이 batch 는 export 이름·시그니처·props 를 바꾸지 않아 4a 대상은 아니다. 참고용 fan-in 은 단일 디렉터리 Grep 으로 앱 코드 호출처 1곳(`apps/web/app/[locale]/legal/[slug]/page.tsx`)이고 나머지는 이번에 더한 테스트 한 파일이다 | (a) `page.tsx` 의 `doc.slug === REFUND_SLUG &&` 조건을 Edit 로 없앴다. 판별자는 `REFUND_SLUG` 줄 수가 2에서 1로 줄어드는 것이다. 이 상태에서 케이스 3 두 건(이용약관·개인정보처리방침)이 `not to contain 'ux.open_to_unlock.03'` 단언으로 실패했다. 케이스 1·2 는 통과했다. (b) 절을 `sections.map` 앞으로 옮겼다. 케이스 2 가 `현재 판 마지막 조항: expected 4389 to be less than 454` 로 실패했다. 나머지 셋은 통과했다. 두 번 모두 Edit 로 되돌렸다. 복구 뒤 `doc.slug === REFUND_SLUG` 1개와 `REFUND_SLUG` 2개를 확인했고 `git diff -- apps/web/app` 은 import 두 줄과 상수와 렌더 한 줄뿐이다 | - 테스트: apps/web/lib/__tests__/legalPageRefundSection.test.ts ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 3 (셋째는 `it.each` 가 slug 둘로 펼쳐 실행은 4건이다). 사전에서 로캘을 찾고 없으면 ko 로 돌리는 폴백(null 빈값)은 인수 테스트 `terms-section.test.tsx` 의 `getOpenStepTermsMessages('xx')` 단언이 소유하므로 새 케이스를 만들지 않았다<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응. 대체한 협력자는 `next/headers` 의 `headers()` 하나뿐이라 상한 3 미만이다<br>- 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

착수 지점: 742b716

**구현 메모(워커용 뼈대).** 코드 그대로가 아니라 모양을 맞추기 위한 것이다. 주석은 한국어로 쓴다.

- Batch 1 `ux-key.ts`: `uxKey` 본문만 `` return `ux.open_to_unlock.${screen}.${element}`; `` 로 바꾸고 머리 주석에서 "`uxKey` 는 빈 문자열을" 부분만 고친다. `screenOf` 와 파일 맨 위 `eslint-disable`(아직 쓰지 않는 인자 `product`)은 그대로 둔다. `UX_KEY_ATTR` 는 이미 실제 값이다.
- Batch 2 `terms-messages.ts`: 사전 JSON 을 `import termsDictionary from "@/i18n/legal/open-step-terms.json"` 로 읽는다. `OpenStepTermsMessages` 인터페이스는 그대로 둔다. `OPEN_STEP_TERMS_MESSAGES_KO` 는 `termsDictionary.ko` 다. `getOpenStepTermsMessages(locale)` 은 `Object.hasOwn(DICTIONARY, locale) ? DICTIONARY[locale] : undefined` 를 `?? OPEN_STEP_TERMS_MESSAGES_KO` 로 받는다(`DICTIONARY` 는 같은 객체를 `Readonly<Record<string, OpenStepTermsMessages>>` 로 좁힌 값이다). 스텁의 `eslint-disable` 줄은 인자를 쓰게 되면 지운다.
- Batch 2 `OpenStepTermsSection.tsx`: `import { UX_KEY_ATTR } from "./ux-key"`. 화면 03 Key 다섯을 파일 안 상수(`TERMS_UX_KEY`)로 두고 `const keyAttr = (key: string) => ({ [UX_KEY_ATTR]: key })` 를 `{...keyAttr(...)}` 로 펼쳐 단다. 구조는 `section` 안에 `h2` 하나와 `div.mt-3.space-y-2.5` 안의 `p` 셋이다. 스텁의 `eslint-disable` 줄은 지운다.
- Batch 2 `page.tsx`: `OpenStepTermsSection` 과 `getOpenStepTermsMessages` 를 import 한다. `doc.sections.map(...)` 바로 뒤 같은 `div` 안에 `{doc.slug === REFUND_SLUG && <OpenStepTermsSection messages={getOpenStepTermsMessages(locale)} />}` 를 둔다. `REFUND_SLUG = "refund"` 는 파일 안 상수이고 주석이 `guarded-routes.ts` 머리 주석을 가리킨다.

**V2 테스트 뼈대** (`apps/web/lib/__tests__/legalPageRefundSection.test.ts`. 테스트 이름은 한국어 문장이다. 시나리오 셋이 케이스 셋이고 결함 종류는 모두 화면 동작 판정이다).

- 머리: `// @vitest-environment node`, `vi.mock("next/headers", () => ({ headers: async () => new Headers() }))`, `import LegalPage from "../../app/[locale]/legal/[slug]/page"`(`homeDynamic.test.ts` 가 같은 상대 경로로 `app/` 를 가리킨다), `renderToStaticMarkup`, `legalDocs`, `getOpenStepTermsMessages`.
- 도우미 둘: `render(slug)` 는 `renderToStaticMarkup(await LegalPage({ params: Promise.resolve({ locale: "ko", slug }) }))` 다. `escapeHtml` 은 React 가 바꾸는 `&`·`<`·`>`·`"`·`'` 만 바꾼다. `renderToStaticMarkup` 은 `{i+1}. {heading}` 사이에 주석 표시를 넣지 않으므로 `7. 정책의 변경` 같은 텍스트로 찾을 수 있다.
- 케이스 1 `환불 정책 화면은 기존 환불 조항을 원문 그대로 같은 순서로 그린다`: `legalDocs("ko")` 의 `refund` 절 제목 목록이 테스트에 고정한 목록(리포트가 열리는 때, 청약철회가 제한되는 경우, 청약철회 제한과 관계없이 환불받는 경우, 결과에 대한 불만, 환불 방법, 결제를 시작하기 전에 연 리포트, 정책의 변경)과 같다. 각 절의 `N. 제목` 과 문단이 앞 위치 이후에서 차례로 찾아진다. 고정 문장 하나로 "결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다." 도 포함한다.
- 케이스 2 `환불 정책 화면의 열어보기와 환불 절은 현재 판 마지막 조항 뒤 이전 판 접힘 앞에 한 번 나온다`: `html.split('data-ux-key="ux.open_to_unlock.03.open_terms"')` 길이가 2 이고 그 위치가 마지막 절 마지막 문단 위치보다 뒤이며 `"<details"` 위치보다 앞이다. 사전 `heading` 과 세 문장이 절 안에서 이 순서로 나온다.
- 케이스 3 `이용약관·개인정보처리방침 화면에는 열어보기와 환불 절이 없다`(`it.each(["terms", "privacy"])`): `ux.open_to_unlock.03` 과 사전 `heading` 이 HTML 에 없다.

**V3 메모.** 무인 워커는 dev 서버를 띄우지 못한다. 워커는 PR 본문 초안에 URL 두 개(운영 `https://crossfate.app/legal/refund`, 로컬 `http://localhost:3000/legal/refund`)와 "캡처는 사람이 붙인다"를 적는다. 한국어는 주소에 로캘 접두어가 없다. 접속 나라 헤더가 없는 로컬에서는 `KR.ko` 판이 나온다.

**커밋 메시지 제안.** Batch 1 은 `feat: 열어보기 UX Key 문자열 함수를 채움`, Batch 2 는 `feat: 환불 정책 페이지에 열어보기와 환불 절을 더함` 이다. 끝에 시스템이 정한 공저자 줄을 붙인다.

**2026-10-12 재계획 반영.** task N절은 TASK-3 이 `i18n/<locale>/ui.json` 을 쓰고 이 task 는 다른 사전 파일을 쓴다고 적었다. 이 계획의 `i18n/legal/open-step-terms.json` 도 그 분리를 지킨다.

**게이트 매핑 검사.** `python3 ~/.ai-config/scripts/verify_gate_mapping.py open-to-unlock TASK-7` 의 마지막 줄은 `GATE_MAPPING=skipped tasks=0 fail=0 warn=0 skipped_format=1 scope=assignment-only` 였다(2026-10-12). 이유는 task 의 V 줄이 `- [ ] V1 [widget]: …` 꼴이라 스크립트의 V 항목 정규식(`V{n}` 바로 뒤에 `:`)이 V 를 읽지 못한 것이다. task 파일은 시점 박제라 고칠 수 없다. 판정하지 않은 결과라 통과로 세지 않고 손으로 확인했다. V1~V5 가 모두 4절 표에 있고 게이트 칸 값이 widget·integration·static·device 뿐이며 device 행(V3)에 `measurements/` 기록 경로가 있다. 임시 task 사본으로 스크립트를 다시 돌리는 길은 이 환경의 권한으로 막혔다.
