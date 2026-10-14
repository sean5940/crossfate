<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-14
last-reviewed: 2026-10-14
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

# Impl: TASK-7 환불 정책·이용약관 기존 조항의 결제 기준 문장 넷을 열어보기 기준으로 갈고 새 절 문장 2 를 날 단위 기간으로 바꿔 약관만 따로 낼 수 있게 한다

## 판정 요약

이 문서는 2026-10-13 재계획 판이다. 첫 판(PR #58, 새 절만 더함) 구현 문서를 통째로 바꿔 썼다. cut base 는 `a05dd6f`(에픽 루트)이고 task 문서의 「main」 은 이 sha 로 읽는다.

- 만드는 것: 환불 정책(`/legal/refund`)과 이용약관(`/legal/terms`) 한국어 페이지의 기존 조항 문장 넷(환불 정책 2개, 이용약관 2개)을 UXDR-0004 문장으로 바꾸고 새 절(`OpenStepTermsSection`)의 문장 1·2 를 UXDR-0002 문구(날 단위 기간)로 맞춘다. 문장 자리는 사전 문단의 자리 표시 넷(`{refundClauseOpenTiming}` 꼴)을 페이지가 `OpenStepClauseSentence` 로 풀어 채운다. 파일은 수정 7개와 신규 2개이고 모두 약관 파일 안이다. batch 는 다섯이다. 코드 batch 가 넷이고 마지막은 파일을 안 바꾸는 확인 단계다. 결과·궁합 페이지, 서버, 결제·계약 화면은 건드리지 않는다. 계획 단계에서 읽은 예상은 이렇다. V1·V2·V4·V7 은 충족하고 V3 은 `previous` 블록 때문에 red 로 남으며 V6 은 P2' 를 만들기 전에 막힌다. V5 는 사람이 캡처를 붙인다.
- 지금 판정할 것:
  1. **새 절 문장 1 도 갈아야 한다(task 2절 「문장 1·3 은 그대로다」 와 다름).** 지금 `clauseOpenStart` 에는 「단순 변심으로는」 이 없다. UXDR-0002 문장 1 은 「그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없습니다」 이고 TC-027(V1)이 이 구절을 요구한다(`test/acceptance/open-to-unlock/terms-section.test.tsx` 62행). V1·UXDR-0002 를 따른다. 문장 3 과 절 제목은 이미 같아서 그대로 둔다. 원문 위치: `tasks/TASK-7.md` 2절 새 절 항목과 4절 V1, brief 5.7 약관 문장 1.
  2. **문장 자리를 사전 문단의 자리 표시로 푼다(task 2절이 구현에 맡긴 선택).** `KR.ko.json` 의 네 문단에서 옛 문장을 `{refundClauseOpenTiming}`·`{refundClauseWithdrawalLimit}`·`{termsClauseContentKind}`·`{termsClauseWithdrawalLimit}` 로 바꾸고 페이지가 이 자리 표시를 `OpenStepClauseSentence` 로 그린다. 문장 값은 새 사전 `apps/web/i18n/legal/open-step-legal.json` 한 곳에만 둔다. `lib/legal.ts` 의 `fmt` 가 모르는 이름을 그대로 통과시키므로(`packages/narrate/src/format.ts` 17행) 약관 파일 밖인 `lib/legal.ts` 는 안 고친다. 안 택한 길 둘. (a) 화면에서 옛 문장 문자열을 찾아 바꾸기: 사전에 옛 문장이 남아 AC-open-to-unlock-041 검색에 계속 걸린다. (b) 사전에 새 문장을 한 번 더 적고 화면이 부분 문자열로 찾기: 문장 값이 두 곳이라 어긋나면 Key 요소가 조용히 사라진다. 사전 파일 자리는 권고(`open-step-terms.json` 과 같은 갈래)를 따랐다. TASK-0a 의 PR 대응표(impl 문서)는 읽기 금지 파일이라 확인하지 못했다. 이 PR 의 방법은 PR 본문에 적는다(task 2절 요구).
  3. **기존 시험의 기대값을 고친다(V4 글자 「네 문장·새 절 문장 2 밖의 기대값 변경 없이」 보다 넓다).** (가) `legalPageRefundSection.test.ts`: 고치는 자리 하나(환불 정책 「리포트가 열리는 때」)의 옛 문장을 `toContain` 하던 줄을 없애고 문단 대조를 자리 표시를 푼 조각 단위로 바꾼다. (나) 같은 파일의 이용약관 행: `not.toContain("ux.open_to_unlock.03")` 는 이용약관에 `terms_clause_*` Key 가 서면 깨진다. 「새 절과 환불 정책용 Key 가 없다」 로 좁힌다(TC-063 과 같은 뜻). (다) `legal.test.ts` 자리 표시 검사: 현재 판 문단에 한해 문장 자리 이름 넷을 허용한다. 대안으로 `{clause:이름}` 꼴을 쓰면 (다)를 안 고쳐도 되지만 검사를 피하는 꼴이라 택하지 않았다. 바뀐 줄마다 UXDR-0002·0004 근거 줄을 PR 본문에 적는다. 원문 위치: `tasks/TASK-7.md` 2절 마지막 항목과 4절 V4.
  4. **커밋 모양 두 가지가 task 글자와 다르다.** (가) 구현 문서(`.planning/…/impl/TASK-7.md`)는 코드 batch 와 섞지 않고 문서만 담은 커밋으로 따로 둔다. 이 파일은 약관 파일 밖이라 V6 (가) 의 「커밋마다 약관 파일 안에만」 글자와 어긋난다. V6 (나) 의 경로 한정 log 는 이 커밋을 고르지 않아 배포 가지에는 안 들어간다(TASK-0b 구현 문서가 같은 해석을 썼다). (나) 문장 컴포넌트 몸체(batch 2)와 페이지 배치(batch 3)를 둘로 나눴다. 한 batch 로 합치면 파일이 7개가 된다(5개 한도 초과). 약관 배포 가지가 커밋을 경로 한정 log 로 고르므로 시험은 그 코드와 같은 커밋에 있어야 해서 시험을 먼저 떼어 낼 수도 없다. 첫 batch 는 화면에 보인다(새 절 문구). 원문 위치: `tasks/TASK-7.md` 4절 V6 (가), `skills/impl-plan/SKILL.md` 절차 4의 3번 항목.
  5. **뿌리 R 후보를 `31a9f70` 으로 둔다.** 출처는 저장소의 원격 main 머리(`origin/main`, 2026-10-12 PR #61 머지)이고 운영 배포 기록이 아니다. `deploy-checklist.md` 의 배포 sha 칸이 모두 비어 있어 워커가 운영 커밋을 읽을 길이 없다. 이 값은 에픽 루트 `a05dd6f` 의 조상이 아니다(공통 조상 `0a48d94`, 그 뒤 R 쪽이 `apps/web/lib/legal.ts`·`legal.test.ts` 를 바꿨다). 운영 sha 는 사람이 확인해야 한다.
  6. **V6 (나) 는 P2' 를 만들기 전에 막힌다(계획 단계에서 같은 log 를 미리 돌렸다).** R 위에서 경로 한정 log 가 고르는 약관 커밋 4개 중 3개가 약관 밖 파일을 함께 바꿨다. `e8c6ff2`(`messages.ts`·`open-step-state.ts`·`ux-key.ts`), `d3bc5bd`(`impl/TASK-0a.md`·`OpenStepReport.tsx`·`OpenedReport.tsx`·`ReportArea.tsx`), `5bdf20d`(`impl/TASK-7.md`)다. task 3절 상류 확인 요청 8 의 경우다. 워커는 P2' 를 만들지 않고 이 목록을 PR 본문에 적어 blocked 로 둔다. 이미 머지된 커밋이라 이 PR 의 코드로는 풀 수 없다. 전체 조회 결과는 Notes 의 「V6 사전 조회」 에 있다.
  7. **V3(TC-062·063)은 구현 뒤에도 red 로 남을 것으로 읽었다.** `PreviousVersions` 접힘 안(`previous`: `KR.ko.json` 136·137·660·666행)에 옛 다섯 문장이 있고 두 TC 는 페이지 전체를 읽는다(상류 확인 요청 1 (가)). (나)의 Hold 문장은 TASK-0b 의 `HOLD_SENTENCES` 가 이미 받는다. 이 PR 은 `previous` 를 안 고친다(task 2절 명시적 제외). 「현재 판은 깨끗하고 red 는 `previous` 때문」 임을 batch 4 시험이 접힘 밖 마크업에서 보인다.
  8. **표기 둘은 디자이너 확인이 필요하다.** (a) 환불 정책 「청약철회가 제한되는 경우」 첫 문단은 UXDR-0004 문장 끝 마침표 뒤에 법 조항 괄호가 붙어 `…제한됩니다.(전자상거래법 제17조 제2항 제5호).` 로 보인다. 원문은 `…제한됩니다(전자상거래법 제17조 제2항 제5호).` 였다. task 가 괄호를 글자 그대로 두라고 했고 UXDR 문장 값에도 마침표가 있어 둘 다 지켰다. 이음매의 마침표를 어떻게 할지는 정하지 않았다. (b) 새 절의 자리: brief 5.3 default 의 읽기 순서는 「기존 두 조항 → 새 절 → 그 밖의 기존 조항」 이고 ADR-0003 6절·TC-060 은 「기존 조항 뒤」 다. 이 task 는 첫 판 자리(모든 기존 조항 뒤, 이전 판 접힘 앞)를 안 바꾼다. 5.3 도 「정확한 자리는 약관 개정과 함께 정한다」 고 적었다.
  9. **이 PR 이 하지 않는 것.** `previous` 본문, 약관 적용일·`updatedAt`·개정 공지 문구(payment-launch TASK-5 몫), 다른 국가·언어 초안 판 열한 개, 인수 시험. 초안 판 가운데 `SG.en` 56·282행에는 「결제가 끝나는 대로 열린다」 에 해당하는 영문 문장이 있다. 다른 판도 비슷한 표현이 Grep 에 잡혔지만(`MY.en` 9건, `ID.id` 10건, `AE.ar` 10건 등) 같은 뜻인지는 읽지 않았다. TASK-0a 대응표(`context/TASK-0a.md` 4.2)는 `KR.ko.json` 만 짚었고 이 판들은 `status: draft` 라 화면에 안 나간다. 켤 때 고치는 몫은 미결 사안 표에 올렸다.
- 남은 위험:
  - V3 는 red 로 끝나고 V6 은 blocked 로 끝날 가능성이 높다. 둘 다 상류 답(확인 요청 1·8)을 기다린다. 코드 쪽 결함이 아니라는 근거를 6절에 남긴다.
  - V5 는 `device` 만 받는다. 무인 워커는 dev 서버를 띄우지 못해 캡처 칸이 `찍기 전` 으로 남는다. PR 본문의 URL·캡처가 없으면 확인하지 않은 것이다.
  - 약관 변경은 열어보기 코드보다 먼저 운영에 선다. 그 사이 새 절과 고친 조항은 아직 없는 열어보기 단계를 적는다(ADR-0003 2절이 받아들인 순서, TASK-8 몫).
  - 열린 PR #68(`fix/open-to-unlock-terms-wording`)이 `KR.ko.json`·`legal.test.ts`·`legalPageRefundSection.test.ts` 를 같이 건드리고 문구가 UXDR-0004 와 다르다(예: 「결제가 끝나면 열 수 있습니다」, 변경 내용 문단의 「168시간(7일)」). 이 계획은 그 PR 에 기대지 않는다. 머지 순서와 충돌은 사람이 정한다.
  - 이 PR 의 `legal.test.ts` 변경은 R(`31a9f70`)이 같은 파일을 바꿨기 때문에 사람이 P2 를 만들 때 충돌할 수 있다.
  - 약관을 바꿀 때 적용일 7일 전(불리하면 30일 전) 공지하는 규칙은 이 task 가 정하지 않았다(task 2절이 payment-launch TASK-5 몫으로 제외). 운영 배포 전에 사람이 판단한다.
  - `verify_gate_mapping.py` 를 이 세션에서 돌리지 못했다(Bash 권한 거절). 4절을 손으로 확인했고 자세한 내용은 Notes 의 「게이트 매핑 검사」 에 있다.
  - graphify skip 사유: worktree 에 `graphify-out/graph.json` 이 없다(`graphify explain` 이 graph file not found, MCP 연결도 끊겨 있다). fan-in 은 Grep 으로 5절에 적었다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-062·063 이 `previous` 접힘 안의 옛 다섯 문장을 어떻게 다루는지(상류 확인 요청 1 (가)) | QA·PO | 판정 범위를 지금 판(접힘 밖)으로 좁힌 TC 판을 내거나 `previous` 처리 방침을 정해 알린다. 그 전에는 V3 가 red 로 남아 blocked 로 둔다 |
| 약관 커밋만 얹는 절차가 서지 않는다. R 위 약관 커밋 `e8c6ff2`·`d3bc5bd`·`5bdf20d` 가 약관 밖 파일을 함께 바꿨다(상류 확인 요청 8, V6 (나)) | ADR-0003 2절·TASK-8 체크리스트 (2) 를 맡은 사람 | 약관 파일만 담은 커밋으로 다시 쪼개거나 얹는 단위를 바꾸는 등 배포 가지를 세우는 방법을 정한다. 정해지면 V6 (나)~(라) 를 다시 돈다 |
| 뿌리 R 의 실제 값(후보 `31a9f70` 은 원격 main 머리일 뿐 운영 배포 기록이 아니다) | 운영 배포 기록을 읽을 수 있는 사람 | 지금 운영에 선 main 커밋 sha 와 출처를 알려 PR 본문 V6 (라) 에 적고 (나)를 그 값으로 다시 돈다 |
| 환불 정책 「청약철회가 제한되는 경우」 첫 문단의 이음매 표기(`제한됩니다.(전자상거래법 …).`) | 디자이너(UXDR-0004)·법률 판단 | 문장 끝 마침표와 법 조항 괄호의 위치를 정한다. 문장 값을 바꾸면 UXDR-0004 표와 TC-061 상수도 함께 고친다 |
| 새 절의 자리(기존 두 조항 바로 뒤 대 모든 기존 조항 뒤) | 디자이너(brief 5.3 default)·payment-launch TASK-5 | 읽기 순서와 TC-060 이 기대하는 자리를 맞춘다. 정해지기 전에는 첫 판 자리를 그대로 둔다 |
| 초안 판 열한 개의 결제 기준 문장(`SG.en` 에서 확인, 나머지는 안 읽음) | PO·각 판 현지 법률 검토 | 판을 `live` 로 켜는 변경 안에서 그 나라 법으로 열어보기 기준 문장을 새로 쓰는 task 를 둔다(`docs/legal-launch-checklist.md` 에 적는 후속은 이 PR 밖) |

## 1. 가정·전제

구현 시작 전 명시화한 가정. 사용자가 동의한 뒤에만 다음 단계 진입.

- A1: 쓰는 곳은 약관 파일 9개와 이 구현 문서 하나다. 약관 파일은 `apps/web/app/[locale]/legal/**`, `apps/web/i18n/legal/**`, `apps/web/components/open-step/{refund-policy-page.tsx,legal-clause-messages.ts,OpenStepClauseSentence.tsx,terms-messages.ts,OpenStepTermsSection.tsx}`, 그리고 이 파일들을 시험하는 비인수 테스트다(task 2절 「PR 꼴」). `legal.test.ts` 는 `lib/legal.ts`(약관 파일 밖)와 `i18n/legal/**` 모양을 함께 시험한다. 후자를 시험하는 파일로 읽어 허용 범위에 넣었다. 인수 시험(`test/acceptance/**`·`integration_test/acceptance/**`)은 TASK-0b 소유라 고치지 않는다.
- A2: 명령은 이것뿐이다. 게이트 전체는 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base a05dd6f`(마지막 줄 `GATE_VERIFY_RESULT=green|red`)다. 래퍼가 install·`corepack pnpm test --exclude '**/acceptance/**'`·typecheck·lint·build 를 이 순서로 돌려서 V7 의 CIC-0001 다섯 명령과 같다. 인수 시험은 `corepack pnpm test test/acceptance integration_test/acceptance` 그대로 부르고 파일 하나만 볼 때는 `corepack pnpm exec vitest run <파일>` 을 쓴다. 파이프·리다이렉트·서브셸로 감싸지 않는다. V7 의 `rg` 는 워커가 못 부르므로 `Grep` 도구를 같은 패턴으로 세 경로에 부른다.
- A3: 래퍼의 test 게이트는 `--exclude '**/acceptance/**'` 로 돌아 인수 시험의 red(062·063)가 래퍼를 red 로 만들지 않는다. 새 시험 `apps/web/lib/__tests__/legalPageClauseSentences.test.ts` 는 `acceptance` 경로 밖이라 래퍼에 든다.
- A4: 페이지 시험은 `// @vitest-environment node` 와 `renderToStaticMarkup` 과 정규식으로 읽는다. jsdom 은 `apps/web` 타입 검사에 `@types/jsdom` 이 없어 쓰지 않는다(첫 판 구현 문서 A6, git 기록). 페이지는 `vi.mock("next/headers", …)` 로 `headers()` 만 빈 `Headers` 로 바꾼다(같은 디렉터리 `legalPageRefundSection.test.ts` 와 같은 방식).
- A5: 약관 배포 가지에 얹힐 파일은 약관 파일 밖 모듈을 가져오지 않는다. `OpenStepClauseSentence.tsx` 는 `./ux-key`·`./messages` 를 가져오지 않고 Key 문자열(`ux.open_to_unlock.03.<element>`)과 속성 이름 `data-ux-key` 를 파일 안에 둔다(스텁 머리 주석의 약속). 새 시험 파일도 인수 시험 지원 모듈(`integration_test/acceptance/**`)을 가져오지 않는다. R 에는 그 파일이 없어서 P2' 에서 시험이 깨진다.
- A6: 문장 값이 든 자리는 사전 한 곳이다. `getOpenStepLegalClauseMessages(locale)` 는 `open-step-legal.json` 에서 로캘을 찾고 없으면 ko 를 낸다(`terms-messages.ts` 와 같은 꼴이고 `Object.hasOwn` 으로 자기 속성만 본다). 이 사전에는 `ko` 만 둔다. 다른 로캘 약관 페이지는 `live` 판이 없어 404 라 닿지 않는다.
- A7: `refundWindowPhrase` 를 쓰는 화면 자리는 지금 없다. `KR.ko.json` 에는 「168시간」 이 없어서(Grep 확인) 새 절 문장 2 는 문장 전체를 `open-step-terms.json` 에 글자 그대로 둔다. 값은 TC-061 이 요구해 사전에 채우고 새 시험이 새 절 문장 2 가 이 구절을 담는지 본다.
- A8: 새 화면·뷰가 없다. 기존 라우트의 문구와 문장 자리만 바뀐다. 컨테이너 대안 표는 필요 없다. 결함 수정 task 가 아니라 근본 원인 표도 뺀다. Gate 1(모호성)은 영향 모듈이 파일 단위로 정해져 있고 V1~V7 이 명령과 단언으로 적혀 있어 통과다. 후보 단일성: 사전 위치 외에는 후보가 하나뿐이다.
- A9: 법 조항 괄호 꼬리는 `(전자상거래법 제17조 제2항 제5호).` 를 글자 그대로 사전에 남긴다(판정 요약 8번).

## 2. 영향 파일

**추정이 아니라 검증된 경로**. 파일이 실재하는지 확인한 뒤 표에 적는다.

`출처` 칸에는 그 파일을 영향 파일로 처음 찾게 한 경로를 적는다. 여럿이면 쉼표로 잇는다.
`trace`(L1 이 입력 사본에 넣은 trace 주입·`sdlc trace impact` 결과)·`seed`(T-Box 개념 멤버를 따라간 개념 시드)·`qmd`(qmd 검색)·`read`(파일을 직접 읽어 찾음) 네 값만 쓴다.
출처가 `trace`·`seed` 뿐인 파일 수가 효과 지표 「고유 기여」의 원천이다(ADR-0011 2.10).

`신규` 파일은 부모 디렉터리만 확인했다. 나머지는 Read 로 열어 실재와 내용을 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/legal/open-step-terms.json` | 수정 | `clauseOpenStart` 에 「단순 변심으로는」 을 더하고 `clauseRefundWindow` 의 「결제 확인 시각부터 168시간(7일) 이내에」 를 UXDR-0002 날 단위 구절로 바꾼다. 제목과 문장 3 은 그대로 | read |
| `apps/web/i18n/legal/open-step-legal.json` | 신규 | 문장 사전. `ko` 아래 다섯 칸(`refundClauseOpenTiming`·`refundClauseWithdrawalLimit`·`termsClauseContentKind`·`termsClauseWithdrawalLimit`·`refundWindowPhrase`)을 brief 5.9 「고친 문장」 칸 글자 그대로 둔다 | read |
| `apps/web/components/open-step/legal-clause-messages.ts` | 수정 | 스텁의 빈 상수를 사전 `ko` 값으로 채우고 `getOpenStepLegalClauseMessages` 가 사전을 읽어 없는 로캘은 ko 로 내게 한다. `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 는 그대로. 첫 줄 `eslint-disable` 과 「지금은 스텁이다」 주석을 지운다 | read |
| `apps/web/components/open-step/OpenStepClauseSentence.tsx` | 수정 | 스텁(빈 조각)을 element 에 맞는 칸 하나를 `data-ux-key` 와 함께 `span`(기본)·`p` 로 그리게 채운다. `p` 의 클래스는 이웃 문단과 같다(`text-[14px] leading-relaxed text-[var(--color-text)]/85`) | read |
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | 수정 | 문단 문자열을 자리 표시 넷에서 갈라 자리 표시는 `OpenStepClauseSentence` 로 그린다. 문단이 자리 표시 하나뿐이면 `as="p"` 로 그리고 다른 글자가 같이 있으면 기존 `p` 안에 `span` 으로 넣는다. 자리 표시가 없는 문단의 마크업은 그대로 | read |
| `apps/web/i18n/legal/KR.ko.json` | 수정 | 현재 판 네 문단(이용약관 35·38행, 환불 정책 601·607행)의 옛 문장을 자리 표시로 바꾼다. 나머지 줄과 `previous` 는 손대지 않는다 | read, qmd |
| `apps/web/lib/__tests__/legal.test.ts` | 수정 | 자리 표시 검사에서 현재 판 문단에 한해 문장 자리 이름 넷을 허용한다(판정 요약 3번 (다)) | read |
| `apps/web/lib/__tests__/legalPageRefundSection.test.ts` | 수정 | 옛 문장 `toContain` 줄을 없애고 문단 대조를 자리 표시를 푼 조각 단위로 바꾼다. 이용약관 행의 단언을 좁힌다(판정 요약 3번 (가)(나)) | read |
| `apps/web/lib/__tests__/legalPageClauseSentences.test.ts` | 신규 | V4 비인수 시험. 환불 정책·이용약관·개인정보처리방침을 `ko` 로 렌더해 조항 제목·문단 수·순서·고친 문단 텍스트와 Key 를 대조하고 batch 4 에서 접힘 밖 판정을 더한다 | read |
| `apps/web/components/open-step/terms-messages.ts` | 읽기 전용 | 로캘 대체 꼴의 본보기. 사전을 읽어 `OPEN_STEP_TERMS_MESSAGES_KO` 를 내므로 JSON 값만 바뀌면 코드는 그대로다 | read |
| `apps/web/components/open-step/OpenStepTermsSection.tsx` | 읽기 전용 | 새 절 컴포넌트. 문구가 사전에서 오므로 안 고친다. `./ux-key` 를 가져오는데 이 파일이 약관 파일 밖이라는 점은 5절에 적었다 | read |
| `apps/web/components/open-step/refund-policy-page.tsx` | 읽기 전용 | 시험 진입점 `refundPolicyPageElement`·`termsPageElement`. 페이지 기본 export 를 그대로 부르므로 안 고친다 | read |
| `apps/web/components/PreviousVersions.tsx`<br>`apps/web/lib/legal.ts` | 읽기 전용 | `previous` 접힘 표시와 `legalDocs` 의 `fmt` 채우기(`{prices}`·`{email}` 만 채우고 모르는 이름은 통과). 약관 파일 밖이라 안 고친다 | read |
| `test/acceptance/open-to-unlock/{terms-section,legal-clause-sentence,refund-policy-page,terms-page}.test.tsx`<br>`integration_test/acceptance/open-to-unlock/support/{ux-copy,ux-registry,legal-checks,phrases}.ts` | 읽기 전용 | TC-027·060·061·062·063 의 단언과 `HOLD_SENTENCES`·`UXDR_0002`·`UXDR_0004` 원문. 값 대조와 판정 방식을 여기서 읽었다 | read |

**손대지 말 것**: task 2절의 「명시적 제외」 와 「건드리면 회귀 나는 것」 을 이어받는다.

- 조항 제목, 같은 조항의 다른 문장(이용약관 35행의 「같은 내용은 결과 주소에서 언제든 다시 볼 수 있습니다」, 38행의 「결제 전에 미리보기로 …」, 환불 정책 607행 끝의 법 조항 괄호), 그 밖의 조항. 이용약관 37행(「결제가 끝나면 계약 내용 화면이 나옵니다」)과 환불 정책 630행(「거래번호는 결제가 끝나면 나오는 계약 내용 화면에 있습니다」)은 제공 시작·청약철회 제한의 때를 적지 않는 Hold 문장이라 그대로 둔다.
- `KR.ko.json` 의 `previous` 블록 전부(136·137·660·666행 포함)와 다른 열한 개 판 JSON, `updatedAt`·적용일 문장.
- 첫 판 TC-open-to-unlock-027 의 절 구조(`section`·`h2`·`p` 셋), 다른 slug 페이지의 렌더, 국가·언어별 약관 선택(`docs/adr/0004-legal-by-country-and-language.md`), `PreviousVersions` 의 표시.
- 결과·궁합 페이지, opengraph, 서버 액션, `apps/web/app/api/**`, `apps/web/server/**`, 결제·계약 내용 화면(TASK-9), 새 약관 링크, 배포 체크리스트(TASK-8).
- `lib/legal.ts`·`PreviousVersions.tsx`·`terms-messages.ts`·`OpenStepTermsSection.tsx`·`refund-policy-page.tsx` 본문과 모든 인수 시험.

**UI 명세 대조** (brief 5.3 · 5.7 · 5.9 대 이 계획. 어긋난 곳은 판정 요약에 올렸다)

| 항목 | 명세 원문 | 이 계획 | 판정 |
|---|---|---|---|
| 상태 | 5.3 `na:` loading·empty·error·offline. `default`(환불 정책)와 `terms`(이용약관) | 서버에서 한 번 그리는 정적 페이지. 상태 분기 없음 | 일치 |
| Key 아홉 | 5.3 표 `open_terms`·`open_terms_heading`·`clause_open_start`·`clause_refund_window`·`clause_toc_preview`·`refund_clause_open_timing`·`refund_clause_withdrawal_limit`·`terms_clause_content_kind`·`terms_clause_withdrawal_limit` | 앞 다섯은 첫 판 그대로. 뒤 넷을 `OpenStepClauseSentence` 가 `data-ux-key="ux.open_to_unlock.03.<element>"` 로 단다 | 일치 |
| 고친 문장 넷 | 5.9 표 「고친 문장」 칸 | 사전 `open-step-legal.json` 에 글자 그대로. 환불 정책 「리포트가 열리는 때」 는 두 문장이 한 칸 값이다 | 일치 |
| 문장 자리 | 5.3 `terms`: 같은 조항의 다른 문장과 그 밖의 조항은 바꾸지 않는다 | 문단 안 자리 표시 한 곳만 바꾼다. 나머지 글자와 문단 수·순서는 그대로 | 일치 |
| 환불 정책 법 조항 괄호 | 5.9 표 행 2: 「고친 문장」 은 괄호 없이 마침표로 끝남. task: 괄호는 글자 그대로 | 값 뒤에 괄호 꼬리를 붙임 | 이음매 마침표 한 건(판정 요약 8번 (a)) |
| 새 절 자리 | 5.3 default: 두 기존 조항 → 새 절 → 그 밖의 기존 조항 | 첫 판 자리(모든 기존 조항 뒤, 이전 판 접힘 앞) | 해석 한 건(판정 요약 8번 (b)) |
| 새 절 문장 | 5.7 표 약관 문장 1·2·3(정본). 5.3 default 의 번호 목록은 요약 | 5.7 표 글자 그대로. 번호 없는 제목은 첫 판 판정 | 문장 1 은 갈아야 함(판정 요약 1번) |
| 문단 구성 | 5.3 default: 새 절은 세 문장을 각각 한 문단으로 | `OpenStepTermsSection` 의 `p` 셋 그대로 | 일치 |
| 스타일 | 명세에 없음 | 이웃 문단 클래스를 그대로 쓴다. 새 값을 지어내지 않는다 | 명세 없는 곳은 기존 코드 재사용 |

## 3. Commit 로드맵

작업을 batch로 쪼갠다. 각 batch는 독립 리뷰·롤백 가능해야 한다.

**공통 검증(모든 batch)**
1. 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base a05dd6f` 의 마지막 줄이 `GATE_VERIFY_RESULT=green` 이다. 출력에 `--- format WARN` 줄이 있으면 이번 변경 밖 파일이 포맷으로 바뀐 것이니 그 파일을 커밋에서 뺀다. 이 task 는 워커 하나가 batch 를 차례로 돌려서 `next build` 가 겹치지 않는다.
2. 커밋마다 `git show --name-only --format= <커밋>` 이 아래 「포함 파일」 안에만 있는지 본다(V6 (가)). 구현 문서 커밋은 따로 두고 코드 batch 와 섞지 않는다.
3. 인수 TC 는 batch 표에 적힌 파일을 `corepack pnpm exec vitest run <파일>` 로 돌려 실패 줄까지 6절에 옮긴다. 전체 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 는 batch 3 뒤와 batch 5 에서 돌린다.
4. 6절에는 batch 마다 한 행을 채운다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 새 절 문장 1·2 를 UXDR-0002 문구로 고침 (예상 4줄 1파일) | `apps/web/i18n/legal/open-step-terms.json` | 선행 없음. 래퍼. `test/acceptance/open-to-unlock/terms-section.test.tsx` → TC-027 통과(이 batch 전에는 문장 1·2 대조에서 실패). `test/acceptance/open-to-unlock/refund-policy-page.test.tsx` → TC-060 통과 TC-062 실패(기존 조항을 아직 안 고침). 문구 값만 바뀌어 결함 종류 다섯 중 새로 쓰는 것이 없고 값 정본 대조는 TC-027·060 이 맡는다 |
| 2 | 문장 사전과 `OpenStepClauseSentence` 몸체 (예상 90줄 3파일) | `apps/web/i18n/legal/open-step-legal.json`(신규) `apps/web/components/open-step/legal-clause-messages.ts` `apps/web/components/open-step/OpenStepClauseSentence.tsx` | 선행 batch 1. 래퍼. `test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx` → TC-061 통과. 페이지는 아직 이 컴포넌트를 안 부르므로 화면은 안 바뀐다(`premium-screens.test.ts` 가 래퍼에서 통과). 로캘 대체('xx' 가 ko)는 TC-061 이 단언해서 새 시험 파일은 만들지 않는다 |
| 3 | 약관 페이지에 문장 자리를 연결하고 기존 조항 문장 넷을 교체 (예상 170줄 5파일) | `apps/web/app/[locale]/legal/[slug]/page.tsx` `apps/web/i18n/legal/KR.ko.json` `apps/web/lib/__tests__/legal.test.ts` `apps/web/lib/__tests__/legalPageRefundSection.test.ts` `apps/web/lib/__tests__/legalPageClauseSentences.test.ts`(신규) | 선행 batch 2. 래퍼. `refund-policy-page.test.tsx` → TC-060 통과 TC-062 실패 그리고 `terms-page.test.tsx` → TC-063 실패. 전체 명령에서 TC-027·060·061 통과 TC-062·063 만 실패해야 하며 실패 줄을 6절에 옮긴다. `git diff a05dd6f -- apps/web/i18n/legal/KR.ko.json` 의 변경이 네 문단 줄뿐이고 `previous` 줄이 0 이다. 새 시험이 화면 동작 판정(자리 표시 풀이)을 받는다. 줄 수가 200을 넘으면 새 시험의 대조 케이스 하나를 batch 4 로 넘긴다 |
| 4 | 이전 판 접힘 밖 현재 판의 결제 기준 문장 부재를 시험함 (예상 60줄 1파일) | `apps/web/lib/__tests__/legalPageClauseSentences.test.ts`(수정) | 선행 batch 3. 래퍼. 새 `it` 이 두 페이지의 `<details` 앞 마크업에서 옛 다섯 문장 0건·`/168\s*시간/` 0건·때를 적은 조각이 모두 「열어보기」 를 담거나 Hold 문장임을 단언한다. 옛 문장 하나를 현재 판 마크업에 붙인 대조군이 실패하는 것을 같은 `it` 안에서 먼저 보인다. 이 batch 는 시험만 바꿔서 경로 한정 log 가 고르지 않는다(P2 에 안 실린다) |
| 5 | 확인 단계 (파일 변경 0) | 없음 | 선행 batch 1~4. V5 재료(검색어별 건수)·V6 (가)(나) 조회·V7 `Grep` 세 경로·래퍼 최종·전체 인수 명령을 돌려 6절과 PR 본문 재료를 채운다. 코드와 시험은 바꾸지 않는다. 이 단계에서 결함이 나오면 해당 batch 에 고쳐 넣지 말고 새 batch 로 낸다 |

batch 3 의 판정은 문단 문자열에서 자리 표시를 갈라 컴포넌트로 바꾸는 것이다(결함 종류 「화면 동작 판정」). 같은 batch 의 새 시험 파일이 그 판정을 받는다. 자리 표시가 없는 문단은 마크업이 그대로임을 개인정보처리방침 렌더로 본다. 로캘 대체(결함 종류 「null 빈값」)는 인수 시험 TC-061 이 소유한다.

## 4. 검증 매핑

마지막 열은 `tasks/TASK-7.md` 4절의 V 문구 전문이다. 표 안 파이프는 `\|` 로 적었다. 연결어미 뒤 쉼표가 든 줄에는 task 원문 인용이라는 `style-exempt` 표시를 달았다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1·2 | widget | `terms-section.test.tsx`(TC-027)는 batch 1 에서 `legal-clause-sentence.test.tsx`(TC-061)는 batch 2 에서 `corepack pnpm exec vitest run <파일>` 로 확인한다. TC-027 은 `OPEN_STEP_TERMS_MESSAGES_KO` 네 칸과 `getOpenStepTermsMessages('ko'\|'xx')` 를 UXDR-0002 와 대조하고 `OpenStepTermsSection` 렌더의 `h2`·`p` 셋 텍스트·순서와 168시간 부재를 단언한다. TC-061 은 다섯 칸과 `getOpenStepLegalClauseMessages('ko'\|'xx')` 대조 그리고 네 element × (기본 `span`, `as="p"`) 여덟 렌더의 Key 하나·칸 값 하나·옛 문장 부재를 단언한다. batch 3 뒤 전체 명령으로 한 번 더 본다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-027·061 이 통과한다. `OPEN_STEP_TERMS_MESSAGES_KO.clauseRefundWindow` 가 UXDR-0002 새 문장 2 와 같고 "다음 날을 1일로 세어 7일째" 와 "23:59:59" 를 담으며 절에 "168시간" 이 없다. `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 다섯 칸과 `getOpenStepLegalClauseMessages('ko'\|'xx')` 가 UXDR-0004 표와 같고 `OpenStepClauseSentence` 여덟 렌더가 Key 하나와 그 칸 값 하나를 `span`·`p` 로 그린다. <!-- style-exempt: task V 원문 인용 --> |
| V2 | 1 | widget | `refund-policy-page.test.tsx` 의 TC-060 을 batch 1 과 batch 3 뒤에 돌린다. `refundPolicyPageElement('ko')` 렌더에서 문장 1·2·3 이 페이지 텍스트에 한 번씩 나오고 `/168\s*시간/` 이 0건이며 `open_terms` 앞에 `open_terms` 밖 텍스트가 있음을 단언한다. 이 TC 는 상수 대조(`expectTermsMessagesMatchUxdr`)를 먼저 해서 batch 1 이 문구를 맞춰야 통과한다 | 같은 명령에서 TC-open-to-unlock-060 이 통과한다. `refundPolicyPageElement('ko')` 전체 텍스트에 약관 문장 1·2·3 이 하나씩 있고 `/168\s*시간/` 이 없으며 `open_terms` 앞에 기존 조항 텍스트가 있다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 3·4 | widget | `refund-policy-page.test.tsx`(TC-062)와 `terms-page.test.tsx`(TC-063). 구현은 task 1·2절 범위를 끝내고 두 TC 의 첫 실패 단언을 6절에 옮긴다. 기대: 상수 대조·대조군·Key 요소 수·자리·조항 제목·타 Key 부재까지 통과하고 `retiredSentencesIn(page)`(「페이지 전체에 남은 결제 기준 옛 문장」)에서 멈춘다. 그렇다면 batch 4 시험이 접힘 밖 현재 판의 옛 문장 0건·때 문장 판정 통과를 보이는 것을 근거로 「`previous` 때문에만 red」 로 PR 본문에 적고 blocked 로 둔다. 다른 단언에서 멈추면 구현 결함이라 고친다. 상류 확인 요청 1 의 답이 있으면 그 답의 TC 판으로 본다 | 같은 명령에서 TC-open-to-unlock-062·063 이 통과한다. 두 페이지 전체에 결제 기준 다섯 문장이 0건이고, `refund_clause_open_timing`·`refund_clause_withdrawal_limit` 는 환불 정책에만, `terms_clause_content_kind`·`terms_clause_withdrawal_limit` 는 이용약관에만 하나씩 있으며 각 Key 앞 마지막 조항 제목이 「리포트가 열리는 때」·「청약철회가 제한되는 경우」·「유료 콘텐츠」 다. 상류 확인 요청 1 의 답이 판정 범위를 바꾸면 그 답의 TC 판으로 본다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 3·4 | integration | 새 시험 `apps/web/lib/__tests__/legalPageClauseSentences.test.ts` 와 고친 `legalPageRefundSection.test.ts`·`legal.test.ts` 와 안 고친 `previousVersions.test.ts` 가 래퍼에 든다. 시험은 약관 페이지 기본 export 를 `refund`·`terms`·`privacy` 로 `ko` 렌더한다. (1) 조항 제목 목록과 조항별 문단 수가 이 PR 전 값을 글자로 고정한 배열(`git show a05dd6f:apps/web/i18n/legal/KR.ko.json` 에서 옮긴다)과 같다. (2) 고친 네 문단의 렌더 텍스트가 UXDR-0004 문장과 남기는 글자(이용약관 둘은 뒤 문장들, 환불 정책 둘째는 괄호 꼬리)를 이은 값과 같다. (3) 나머지 문단은 사전 문단과 같은 순서로 그대로 나온다. (4) 개인정보처리방침 렌더에 `ux.open_to_unlock` 이 없고 문단이 사전과 같다. (5) 자리 표시 이름 넷이 렌더 결과에 글자로 남지 않고 Key 네 개가 각 한 번씩 선다. (6) 새 절 문장 2 가 `refundWindowPhrase` 를 담는다. `previousVersions.test.ts` 는 안 고치고 통과한다 | 비인수 테스트가 약관 페이지 기본 export 를 `refund`·`terms`·그 밖의 slug 하나로 `ko` 렌더해, 고친 네 문장 밖의 기존 문단 텍스트와 조항 제목이 이 PR 전 main 렌더와 글자 그대로 같고(문단 수·순서 포함) 다른 slug 의 HTML 이 바뀌지 않았음을 확인하고 통과한다. payment-launch 약관 페이지 테스트가 네 문장·새 절 문장 2 밖의 기대값 변경 없이 통과한다(`git diff main -- '*.test.*'` 의 기대값 변경 줄마다 UXDR-0002·0004 근거 줄을 PR 본문에 적는다). <!-- style-exempt: task V 원문 인용 --> |
| V4 | 5 | static | `git diff a05dd6f -- '*.test.*'` 의 기대값 변경 줄 목록을 만들고 줄마다 UXDR-0002·0004 근거 줄을 PR 본문 재료(Notes)에 옮긴다. `git diff a05dd6f -- apps/web/i18n/legal/KR.ko.json` 의 변경이 네 문단 줄뿐이고 `previous`·다른 slug 줄이 0 임을 6절에 적는다(다른 slug 의 HTML 이 안 바뀐 정적 근거) | 비인수 테스트가 약관 페이지 기본 export 를 `refund`·`terms`·그 밖의 slug 하나로 `ko` 렌더해, 고친 네 문장 밖의 기존 문단 텍스트와 조항 제목이 이 PR 전 main 렌더와 글자 그대로 같고(문단 수·순서 포함) 다른 slug 의 HTML 이 바뀌지 않았음을 확인하고 통과한다. payment-launch 약관 페이지 테스트가 네 문장·새 절 문장 2 밖의 기대값 변경 없이 통과한다(`git diff main -- '*.test.*'` 의 기대값 변경 줄마다 UXDR-0002·0004 근거 줄을 PR 본문에 적는다). <!-- style-exempt: task V 원문 인용 --> |
| V5 | 5 | device | 사람이 한다. 워커는 PR 본문에 두 URL(운영 `https://crossfate.app/legal/refund`·`https://crossfate.app/legal/terms` 그리고 로컬 `http://localhost:3000/legal/refund`·`http://localhost:3000/legal/terms`. 한국어는 주소에 로캘 접두어가 없다)과 브라우저 찾기 검색어 목록(옛 다섯 문장, 「결제가 끝나」, 「결제와 동시에」, 「168」)만 적고 캡처 칸을 `찍기 전` 으로 둔다. 사람이 `corepack pnpm dev` 로 띄워 두 경로에서 새 절과 고친 조항이 보이는 화면을 캡처하고 찾기 건수를 센다. 기록은 PR 본문 확인 표(사람 확인 칸 `미확인`)다. task V5 가 기록 자리를 PR 본문으로 정했다. 운영 배포본 서명(TC-open-to-unlock-028·064)은 배포 순서 2 뒤 사람이 한다 | device_manual TC-open-to-unlock-028·064 가 열 두 URL(운영 도메인 `ko` 의 `/legal/refund`·`/legal/terms`)과 브라우저 찾기 검색어(다섯 문장, "결제가 끝나", "결제와 동시에", "168")를 PR 본문에 적고, 로컬 `next dev` 에서 두 경로를 열어 새 절·고친 조항이 보이는 화면 캡처와 검색어별 건수를 PR 에 붙인다. 운영 배포본 서명은 배포 순서 2 뒤 사람이 한다(테스트 계획 N절 6). <!-- style-exempt: task V 원문 인용 --> |
| V5 | 5 | static | 검색어별 건수를 렌더 텍스트 쪽에서 센다. 사전 `KR.ko.json` 에 `Grep`(`-o` 와 줄 번호 포함)을 부르고 줄 번호로 지금 판과 `previous` 로 나눠 두 페이지(이용약관 문서·환불 정책 문서)별 건수를 6절에 적는다. 새 절 사전 `open-step-terms.json` 은 168 이 0건임을 함께 적는다. 브라우저 찾기는 접힘 안 글자도 세므로 `previous` 건수를 따로 밝힌다 | device_manual TC-open-to-unlock-028·064 가 열 두 URL(운영 도메인 `ko` 의 `/legal/refund`·`/legal/terms`)과 브라우저 찾기 검색어(다섯 문장, "결제가 끝나", "결제와 동시에", "168")를 PR 본문에 적고, 로컬 `next dev` 에서 두 경로를 열어 새 절·고친 조항이 보이는 화면 캡처와 검색어별 건수를 PR 에 붙인다. 운영 배포본 서명은 배포 순서 2 뒤 사람이 한다(테스트 계획 N절 6). <!-- style-exempt: task V 원문 인용 --> |
| V6 | 5 | static | (가) `git diff --name-only a05dd6f HEAD` 와 `git log --format=%H a05dd6f..HEAD` 로 커밋 목록을 얻어 커밋마다 `git show --name-only --format= <커밋>` 을 본다. 기대: 코드 batch 1~4 는 약관 파일 안에만 있고 구현 문서 커밋만 `.planning` 경로를 가진다(판정 요약 4번). (나) R 후보 `31a9f70` 으로 경로 한정 log 를 돌린다. Notes 의 「V6 사전 조회」 가 계획 단계에서 이미 같은 결과를 냈다(약관 밖 파일을 함께 바꾼 커밋 3개). 워커는 이 조회를 HEAD 기준으로 한 번 더 돌려 같은 3개가 나오고 이 PR 의 batch 1~3 은 약관 파일 안에만 있음을 6절에 적는다. 약관 밖을 함께 바꾼 커밋이 나오면 P2' 를 만들지 않고 그 커밋과 파일을 PR 본문에 적어 blocked 로 둔다(task 3절 상류 확인 요청 8). `git cherry-pick`·`git checkout <sha>` 는 허용 명령에 없어 이 경로에서는 필요하지 않다. (다)(라)는 P2' 를 만들 수 있게 된 뒤의 몫이라 「미실행(P2' 못 만듦)」 으로 기록한다. PR 본문 첫 줄에 「squash 하지 말고 merge commit 으로 머지」 를 넣는 일은 오케스트레이터가 한다 | 약관 배포 가지(ADR-0003 2절, 7절 P2 줄)로 이 PR 을 낼 수 있는지 본다. (가) `git diff --name-only main...HEAD` 와 `git log --format=%H main..HEAD` 의 커밋마다 `git show --name-only --format= <커밋>` 이 2절 「PR 꼴」 의 약관 파일 안에만 있고, PR 본문 첫 줄에 "squash 하지 말고 merge commit 으로 머지" 가 있다. (나) 뿌리 R 은 지금 운영에 선 main 커밋이다. TASK-8 체크리스트 (2) 가 정한 운영 배포 기록에서 읽고, 워커가 읽을 수 없으면 사람에게 받아 출처와 함께 적는다. 첫 판 TASK-7 머지 커밋이나 그 밖의 옛 커밋을 뿌리로 쓰지 않는다(ADR-0003 4절 G). R 에서 딴 시험 가지에 `git log --reverse --no-merges --format=%H R..HEAD -- 'apps/web/app/[locale]/legal' apps/web/i18n/legal apps/web/components/open-step/refund-policy-page.tsx apps/web/components/open-step/legal-clause-messages.ts apps/web/components/open-step/OpenStepClauseSentence.tsx apps/web/components/open-step/terms-messages.ts apps/web/components/open-step/OpenStepTermsSection.tsx` 가 낸 커밋(R 에 없는 TASK-0a 약관 스텁 커밋과 이 PR 커밋, R 에 첫 판이 없으면 첫 판 약관 커밋)을 그 순서로 `git cherry-pick -x` 해 P2' 를 만든다. 낸 커밋마다 `git show --name-only --format=` 이 약관 파일 안에만 있다. 밖을 함께 바꾼 커밋이 나오면 P2' 를 만들지 않고 그 커밋과 파일을 PR 본문에 적어 blocked 로 둔다. (다) `git merge-base --is-ancestor R P2'` 가 종료 코드 0 이고, `git diff --name-only R P2'` 가 약관 파일 안에만 있으며, `git diff R P2' -- apps/web/i18n/legal` 에서 바뀐 값이 약관 절 문구(`open-step-terms.json`)·`openStepLegal.*` 키와 UXDR-0004 로 고친 기존 약관 본문 값뿐이다. P2' 를 체크아웃한 깨끗한 작업트리에서 CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. (라) R sha 와 그 출처, P2' sha, 얹은 커밋 목록과 순서, (다) 의 확인과 다섯 명령 결과를 PR 본문 끝에 적는다. P2' 는 밀어 올리지 않고 main 에 머지하지 않는다. 운영 배포의 P2 는 사람이 배포 직전에 운영 커밋을 다시 읽어 TASK-8 체크리스트 (2) 대로 새로 만든다(배포 전 확인 (1) 은 그때 한다). <!-- style-exempt: task V 원문 인용 --> |
| V7 | 1·2·3·4·5 | static | batch 마다 래퍼를 돌린다(install·test·typecheck·lint·build 다섯이 모두 ok. 마지막 줄 `GATE_VERIFY_RESULT=green`). batch 5 에서 `Grep` 도구로 패턴 `결제가 끝나\|결제와 동시에\|168\s*시간` 을 `apps/web/i18n/legal`·`apps/web/components/open-step`·`apps/web/app/[locale]/legal` 세 경로에 각각 불러(`output_mode: content` 와 줄 번호 포함) 줄마다 처리를 6절에 적는다. 처리 칸은 「고침」·「`previous` 블록이라 상류 확인 요청 1 대기」·「때를 적지 않는 Hold 문장」 과 하나 더 「판정용 상수 정의」 다(`legal-clause-messages.ts` 의 옛 문장 상수는 시험이 읽는 데이터라 남는다). Notes 의 「V7 사전표」 가 계획 단계의 기대 처리다 | `rg -n "결제가 끝나\|결제와 동시에\|168\s*시간" apps/web/i18n/legal apps/web/components/open-step apps/web/app/[locale]/legal` 출력의 줄마다 처리(고침, `previous` 블록이라 상류 확인 요청 1 대기, 때를 적지 않는 Hold 문장)가 PR 본문에 있다. `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). <!-- style-exempt: task V 원문 인용 --> |

## 5. 리스크·트레이드오프

- 리스크: V3 가 `previous` 접힘 때문에 red 로 남는다.
  - 대응: task 3절이 정한 길이다. 구현은 1·2절 범위를 끝내고 batch 4 시험으로 「현재 판은 깨끗하다」 를 보인 뒤 실패 줄과 까닭을 PR 본문에 적는다. 인수 시험을 약하게 바꾸지 않고 `previous` 도 고치지 않는다(지난 계약 조건 기록이 바뀐다).
- 리스크: 약관 배포 가지(P2)를 세울 수 없다. 이미 머지된 첫 판 약관 커밋이 약관 밖 파일을 함께 바꿨다.
  - 대응: 이 PR 의 커밋은 batch 1~3 이 약관 파일 안에만 있게 만든다. 막힌 원인은 이미 머지된 커밋이라 PR 본문에 목록을 적고 상류 답을 기다린다. 한 가지 더 알려 둔다. `OpenStepTermsSection.tsx` 가 `./ux-key`(약관 파일 밖)를 가져온다. 약관 배포 가지를 약관 파일만으로 닫으려면 이 의존도 끊어야 하지만 이 PR 의 범위 밖이라 안 고친다.
- 리스크: 자리 표시를 쓰는 문단은 사전만 봐서는 문장이 안 보인다. 법률 검토자가 `KR.ko.json` 만 읽으면 네 문장을 놓친다.
  - 대응: 자리 표시 이름이 사전 칸 이름과 같아서 `open-step-legal.json` 에서 바로 찾는다. 이름이 사전에 없거나 오타면 Key 요소가 사라지고 batch 3 시험(5)이 잡는다. `previous` 는 완성된 문장 그대로라 영향이 없다.
- 리스크: `legal.test.ts` 의 자리 표시 검사를 넓히면 오타 낸 자리 표시를 못 잡을 수 있다.
  - 대응: 허용 이름을 네 개로 고정하고 현재 판 문단에만 허용한다. `previous` 는 여전히 `{email}`·`{prices}` 만 허용한다. 렌더 결과에 자리 표시 글자가 남지 않는다는 단언을 새 시험에 둔다.
- 리스크: 환불 정책 첫 문단 이음매(`…제한됩니다.(전자상거래법 …).`)가 어색하게 읽힌다.
  - 대응: 글자 그대로 둔 결과를 PR 본문에 보인다. 미결 사안 표 4행이 표기 결정을 기다린다. 값을 바꾸는 쪽으로 정해지면 사전 한 칸과 TC-061 상수를 함께 고친다.
- 리스크: 약관이 열어보기 코드보다 먼저 운영에 서면 새 절과 고친 조항이 아직 없는 기능을 적는다.
  - 대응: ADR-0003 이 받아들인 순서이고 TASK-8 이 배포 순서 2 와 4·5 를 같은 날 내는 운영 몫을 가진다. 이 task 에는 기간을 줄일 수단이 없어 PR 본문에 알린다.
- 리스크: 초안 판 열한 개가 켜질 때 결제 기준 문장이 그대로 서 있다.
  - 대응: 판을 켜는 변경이 그 나라 법으로 문장을 새로 쓴다(`lib/legal.ts` 머리 주석, ADR-0004). 미결 사안 표 6행으로 올렸다. 이 PR 은 `getOpenStepLegalClauseMessages` 에 `ko` 만 둔다.
- 리스크: PR #68 과 `KR.ko.json`·`legal.test.ts` 가 겹친다.
  - 대응: 머지 순서는 사람이 정한다. 이 계획은 UXDR-0004 문장을 정본으로 삼는다.
- 리스크: R 쪽 `legal.test.ts` 가 달라 P2 를 만들 때 충돌한다.
  - 대응: 충돌은 사람이 푼다. 변경한 줄이 자리 표시 검사 한 곳이라 범위가 좁다.
- fan-in(2026-10-14, `Grep` 으로 센 직접 import 파일). `getOpenStepLegalClauseMessages`·`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO`: 인수 지원 `ux-copy.ts`, `legal-clause-sentence.test.tsx`, 이번에 더하는 `page.tsx` 로 5 이하다. `OpenStepClauseSentence`: `legal-clause-sentence.test.tsx` 와 `page.tsx` 둘이다. `getOpenStepTermsMessages`·`OPEN_STEP_TERMS_MESSAGES_KO`: `page.tsx`·`terms-section.test.tsx`·`ux-registry.ts`·`legalPageRefundSection.test.ts` 로 값만 바뀌고 시그니처는 그대로다. `LegalPage` 기본 export: `refund-policy-page.tsx`(인수 시험 둘과 `premium-screens.test.ts` 가 씀)와 `legalPageRefundSection.test.ts` 다. 모두 5 이하라 호환성 분할은 필요 없다. 대조군(호출되는 것을 아는 심볼): `LegalPage` 를 `premium-screens.test.ts` 가 부르는 것을 같은 Grep 이 잡았다.
- graphify skip 사유: worktree 에 `graphify-out/graph.json` 이 없고(`graphify explain OpenStepClauseSentence` 가 `graph file not found`) MCP 연결이 끊겨 있다. 위 fan-in 은 Grep 결과다.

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
| 1 | V1(batch 1 몫) 충족 · widget `test/acceptance/open-to-unlock/terms-section.test.tsx` TC-open-to-unlock-027 통과 1/1(`clauseOpenStart` 에 「단순 변심으로는」 1건 · `clauseRefundWindow` 에 「다음 날을 1일로 세어 7일째」·「23:59:59」 · 「168」 0건). V1 의 TC-061 은 batch 2 몫이라 이번에 안 돌림<br>V2 충족 · widget `test/acceptance/open-to-unlock/refund-policy-page.test.tsx` TC-open-to-unlock-060 통과. 같은 파일의 TC-062 는 batch 3 몫이라 실패가 남는다(`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 다섯 칸이 빈 문자열이라 UXDR-0004 대조에서 멈춤. batch 표가 예상한 모양)<br>V7 충족 · static 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=5a1bd3a`(install·test·typecheck·lint·build 다섯 ok. `--- format WARN` 줄 없음)<br>V3·V4·V5·V6 은 batch 3~5 몫이라 이 batch 에서 안 돌림 | skip: export 시그니처·이름·props 변경이 없고 JSON 문장 값 둘만 바뀐다(4a 대상 아님). `.planning` 아래 `graph.json` 없음(Glob 0건)이고 graphify MCP 도 끊겨 있다. 값을 읽는 쪽은 5절 fan-in(Grep) 참고 | 회차 1: 옛 값 두 줄 복원(판별자: `open-step-terms.json` 에서 「단순 변심으로는」 0건 · 「168시간」 1건) → TC-027 실패(`expectTermsMessagesMatchUxdr` 의 `OPEN_STEP_TERMS_MESSAGES_KO` toEqual 이 `clauseOpenStart`·`clauseRefundWindow` 두 칸에서 어긋남)<br>회차 2: 문장 2 는 고치고 문장 1 만 복원(판별자: 「단순 변심으로는」 0건 · 「168」 0건) → TC-027 같은 단언에서 `clauseOpenStart` 한 칸 차이로 실패<br>복원 뒤 판별자: 「단순 변심으로는」 1건 · 「168」 0건 → TC-027 통과 · 래퍼 green | 테스트: 미작성 — 사전 JSON 문장 값 둘만 바꾸고 결함 종류 다섯 중 새로 쓰는 것이 없다. 값 정본 대조는 기존 인수 시험 TC-027·060 이 맡아 새 시험 파일을 만들지 않았다<br>실행한 시험: `terms-section.test.tsx` TC-027 통과 · `refund-policy-page.test.tsx` TC-060 통과 · TC-062 실패(예상. batch 3 몫)<br>테스트 이름: 새로 쓴 제목 0개, 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개, 새 케이스 없음<br>주석 문체: 직역·의인화·자리 0건 (이 batch 가 추가한 주석·테스트 이름 없음. 문장 값은 UXDR-0002 원문) |
| 2 | V1(batch 2 몫) 충족 · widget `test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx` TC-open-to-unlock-061 통과 1/1(구현 전 같은 파일은 다섯 칸이 빈 문자열이라 `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` toEqual 에서 실패했다. 구현 뒤 다섯 칸 UXDR-0004 대조, `getOpenStepLegalClauseMessages('ko'\|'xx')` 대조, 네 element × (`span`, `as="p"`) 여덟 렌더의 Key 하나·칸 값 하나·옛 문장 부재 모두 통과). 같은 V1 의 batch 1 몫 TC-027 은 회귀 없이 통과<br>V7 충족 · static 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=c962f3f tree=31e7e7cf60852051c947ebdf977e151f809b10bc`(install·test·typecheck·lint·build 다섯 ok. `--- format WARN` 줄 없음). 페이지가 아직 이 컴포넌트를 부르지 않아 화면은 안 바뀌고 `premium-screens.test.ts` 는 래퍼 test 에서 통과<br>V2~V6 은 batch 1(V2 TC-060)·3~5 몫이라 이 batch 에서 안 돌림 | 4a 대상 아님: export 시그니처(`getOpenStepLegalClauseMessages(locale)`)·이름·props(`OpenStepClauseSentenceProps`)·상수 멤버 변경이 없고 스텁 몸체를 채우기만 했다. 그래도 조회함: `graphify explain <심볼> --graph .planning/graphify-out/graph.json`(기본 경로 `graphify-out/graph.json` 은 없어서 `--graph` 필요). `OpenStepClauseSentence` jsx_uses 1건(TC-061, `page.tsx` 는 batch 3 에서 더함). `getOpenStepLegalClauseMessages` caller 0건이지만 대조군 `LegalPage`(테스트가 부르는 것을 아는 심볼)도 caller 0건이라 그래프가 함수 호출 엣지를 못 잡는다 → 호출 수는 판정 불가. 그래프는 줄 번호가 현재 파일과 달라 구판이다. Grep fan-in 은 정의 2파일 + TC-061 + `ux-copy.ts` 로 4파일(5절 fan-in 과 같다) | 회차 1: `open-step-legal.json` 의 `refundClauseOpenTiming` 「열어보기를 누르는 때 디지털 콘텐츠 제공이」 → 「결제가 끝나면 디지털 콘텐츠 제공이」(판별자: 「결제가 끝나면 디지털 콘텐츠 제공이」 0건 → 1건) → TC-061 실패(`OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` toEqual 이 `refundClauseOpenTiming` 한 칸에서 어긋남)<br>회차 2: `refundWindowPhrase` 를 「결제가 확인된 시각부터 168시간(7일) 이내에」 로(판별자: 「168시간」 0건 → 1건) → 같은 toEqual 이 `refundWindowPhrase` 한 칸에서 실패<br>회차 3: `getOpenStepLegalClauseMessages` 의 로캘 대체를 지우고 `DICTIONARY[locale]` 을 그대로 반환(판별자: `legal-clause-messages.ts` 의 `Object.hasOwn` 1건 → 0건. 되돌린 상태 Grep 은 glob 조합 오류로 매칭 0을 낸 탓에 판별력이 없어 복원 뒤 `Object.hasOwn` 1건으로 확인) → TC-061 실패(`getOpenStepLegalClauseMessages('xx')` 가 undefined, `ux-copy.ts` 100행)<br>회차 4: `OpenStepClauseSentence.tsx` 의 `terms_clause_content_kind` 칸 짝을 `termsClauseWithdrawalLimit` 로(판별자: `terms_clause_content_kind: "termsClauseWithdrawalLimit"` 1건) → TC-061 실패(`terms_clause_content_kind` 기본 렌더 문장 단언, 73행)<br>회차 5: `as === "p"` 분기를 `as === "div"` 로(판별자: `as === "p"` 0건) → TC-061 실패(`refund_clause_open_timing as=p` 요소 종류 expected 'SPAN' to be 'P', 72행)<br>복원 뒤 판별자: 「결제가 끝나면 디지털 콘텐츠 제공이」·「168시간」 0건, `as === "p"` 와 `terms_clause_content_kind: "termsClauseContentKind"` 합 2건, `Object.hasOwn` 1건 → TC-061 통과 · 래퍼 green | 테스트: 미작성 — 이 batch 의 판정은 로캘 대체(null·빈값)와 element 별 칸 짝·`span`/`p` 선택(화면 동작)이고 모두 기존 인수 시험 TC-061 이 V1 로 이미 단언한다. 새 시험 파일은 같은 케이스를 반복해 변이를 더 물지 못한다(회차 1~5 가 모두 TC-061 만으로 red 가 되었다)<br>실행한 시험: `legal-clause-sentence.test.tsx` TC-061 통과 · `terms-section.test.tsx` TC-027 통과(회귀 확인)<br>테스트 이름: 새로 쓴 제목 0개, 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개, 새 케이스 없음<br>주석 문체: 직역·의인화·자리 0건 (이 batch 가 쓴 주석 3군데 `legal-clause-messages.ts` 머리, `OpenStepClauseSentence.tsx` 머리·상수 둘을 점검했다. 연결어미 뒤 쉼표 한 곳을 문장 둘로 갈랐다) |
| 3 | V1(재확인) 충족 · widget `test/acceptance/open-to-unlock/terms-section.test.tsx` TC-open-to-unlock-027 통과 · `test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx` TC-open-to-unlock-061 통과<br>V2 충족 · widget `test/acceptance/open-to-unlock/refund-policy-page.test.tsx` TC-open-to-unlock-060 통과<br>V3 not-yet · widget TC-open-to-unlock-062(`refund-policy-page.test.tsx`)와 TC-open-to-unlock-063(`terms-page.test.tsx`) 실패. 계획이 예상한 red 이고 상류 확인 요청 1 을 기다린다(판정 요약 7번). 첫 실패 단언 원문<br>- TC-062 `refund-policy-page.test.tsx:131` `페이지 전체에 남은 결제 기준 옛 문장: expected [ '리포트는 결제가 끝나는 즉시 열립니다', …(2) ] to deeply equal []` 수신한 세 건은 「리포트는 결제가 끝나는 즉시 열립니다」 「결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다」 「결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다」<br>- TC-063 `terms-page.test.tsx:96` `페이지 전체에 남은 결제 기준 옛 문장: expected [ …(2) ] to deeply equal []` 수신한 두 건은 「리포트는 결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다」 「리포트는 결제와 동시에 제공이 시작되므로 단순 변심에 의한 청약철회가 제한됩니다」<br>- 가름: `previous` 때문이고 구현 결함이 아니다. 두 TC 는 `retiredSentencesIn(page)` 에서 처음 멈췄다. 그 앞 단언(UXDR-0004 상수와 Hold 문장 대조 / 옛 문장을 덧붙인 대조군 / Key 요소 수 / 고친 문장 텍스트 / open_terms 앞·밖 / 조항 제목 / 타 Key 부재)은 통과했다. 옛 문장 다섯은 `KR.ko.json` 136·137행(이용약관 previous)과 660·666행(환불 정책 previous)에만 남고 지금 판(8~102행·598~648행)에는 Grep 0건이다. 다음 줄 `timingSentenceFailures` 단언에는 닿지 못했다. 접힘 밖 판정은 batch 4 시험이 보인다<br>V4(batch 3 몫) 충족 · integration `apps/web/lib/__tests__/legalPageClauseSentences.test.ts` 11건 · 고친 `legalPageRefundSection.test.ts` 4건 · 고친 `legal.test.ts` 52건 · 안 고친 `previousVersions.test.ts` 모두 래퍼 test 에서 통과. V4 의 기대값 변경 줄 목록(static)은 batch 5 몫<br>- 기대값 변경 줄과 근거: `legalPageRefundSection.test.ts` 54행 옛 문장 `toContain` 삭제 = UXDR-0004 표 행 1(리포트가 열리는 때의 옛 문장은 고치는 문장). 55~58행 문단 대조를 자리 표시를 푼 조각 단위로 = UXDR-0004 2절(문장은 `OpenStepClauseSentence` 가 맡고 문단의 나머지 글자는 그대로). 73~81행 이용약관 행을 따로 떼어 `ux.open_to_unlock.03` 부재 대신 `terms_clause_content_kind`·`terms_clause_withdrawal_limit` Key 둘만 선다고 단언 = UXDR-0004 2절·UX-open-to-unlock-03 terms(이용약관에는 새 절을 겹치지 않고 「유료 콘텐츠」 두 문장만 고친다). 개인정보처리방침 행의 단언은 그대로. `legal.test.ts` 62~65행 지금 판 문단에 한해 자리 표시 이름 넷 허용 = UXDR-0004 2절(고친 문장을 사전 문단에서 풀기 위한 표시). 이전 판은 `{email}`·`{prices}` 만 허용(단언 그대로). 새 절 문장 1·2 는 시험이 사전에서 읽어 기대값 파일 변경 없음. 바뀐 줄에 걸린 제목 셋도 고쳤다<br>- `KR.ko.json`: `git diff -U0 -- apps/web/i18n/legal/KR.ko.json` 이 4 hunk(35·38·601·607행, 4줄 추가 4줄 삭제)이고 `previous` 블록·`updatedAt`·다른 줄은 0줄이다<br>V7 충족 · static 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=7687af2 tree=a8c5c19cd7de873fdaef88ceee09a58a9e651ddf tests=unset`(install·test·typecheck·lint·build 다섯 ok. `--- format WARN` 줄 없음)<br>전체 인수 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 는 29건 실패다. 출력이 길어 도구가 중간을 잘라서 widget 파일 13개(`vitest run test.tsx`)와 통합 파일(`vitest run integration_test/acceptance`)을 따로 돌려 합쳤다(13+16=29). TASK-7 몫은 TC-027·060·061 통과 / TC-062·063 실패(위). 다른 task 몫 실패 27건은 약관 페이지와 무관하다: widget 005·006·008·013·047·049·050·051·052·053·059 / 통합 001·002·011·012·016·017·021·022·023·035·044·045·046·048·054·055. 그 밖에 통과한 TC 는 004·010·014·018·019·020·036·037·038·040·041·043 과 TC 번호 없는 env·support·backfill·refund-after-open·consent-record 파일들이다<br>V5·V6 은 batch 5 몫이라 이 batch 에서 안 돌림 | 4a 대상 아님: export 시그니처·이름·props 변경 없음(`LegalPage` 기본 export 의 시그니처는 그대로이고 새 `renderParagraph`·`CLAUSE_ELEMENT`·`CLAUSE_PLACEHOLDER` 는 파일 안 심볼). 그래도 조회함: `graphify explain LegalPage --graph .planning/graphify-out/graph.json` → 연결 3개(instance_of 둘 · contains 하나)이고 호출 caller 0건. `LegalPage` 는 테스트가 부르는 심볼인데도 0건이라 그래프가 함수 호출 엣지를 못 잡는다 → 호출 수는 판정 불가(그래프에는 L32 로 적혀 구판). Grep fan-in: `LegalPage` 모듈을 가져오는 파일은 `refund-policy-page.tsx`·`premium-screens.test.ts`·`legalPageRefundSection.test.ts`·새 `legalPageClauseSentences.test.ts` 4개로 5 이하(`guarded-routes.ts` 는 주석 언급뿐) | 변이는 `page.tsx` 를 Edit 로 잠깐 바꾸고 새 시험 파일만 `corepack pnpm exec vitest run` 으로 돌린 뒤 복구했다<br>회차 1: 문단 그리기를 옛 `<p>` 한 줄로 되돌림(판별자: `renderParagraph(p, clauseMessages)` Grep 1건 → 0건) → 3건 실패(「고친 네 문단」 `expected [ '{refundClauseOpenTiming}' ] to deeply equal [ Array(1) ]` · 환불 정책과 이용약관의 「자리 표시를 모두 풀어」 `expected [] to deeply equal [ [ 'p', …(2) ], … ]`)<br>회차 2: `termsClauseContentKind` 를 `terms_clause_withdrawal_limit` 에 짝지음(판별자: `termsClauseContentKind: "terms_clause_content_kind"` 1건 → 0건) → 2건 실패(「고친 네 문단」 이용약관 둘째 문단 문장 어긋남 · 이용약관 「자리 표시를 모두 풀어」 Key 짝 어긋남)<br>회차 3: 문장 하나뿐인 문단 분기 조건을 `pieces.length === 3` → `=== 4`(판별자: 1건 → 0건) → 환불 정책 「자리 표시를 모두 풀어」 1건 실패(`'p'` 기대 대 `'span'` 수신)<br>회차 4: 문장 옆 글자 조각을 버림(`: piece,` → `: null,` 판별자: `messages={messages} /> : piece,` 1건 → 0건) → 「고친 네 문단」 1건 실패(기대 `…제한됩니다.(전자상거래법 제17조 제2항 제5호).` 수신 `…제한됩니다.`)<br>회차 5: 문단 순서를 뒤집음(판별자: `.reverse()` 0건 → 1건) → 5건 실패. 개인정보처리방침의 「고친 문단 밖의 문단」 은 이 변이에서만 실패하고 조항 제목·문단 수 시험은 통과 → 순서는 이 케이스가 소유<br>회차 6: 모든 조항 끝에 문단 하나를 덧붙임(판별자: `덧붙인 문단` 0건 → 1건) → 조항 제목·문단 수 3건과 「고친 네 문단」 실패 / 「고친 문단 밖의 문단」 3건은 통과 → 개수는 조항 제목·문단 수 케이스가 소유<br>회차 7: 열어보기 절 조건을 `doc.slug === "no-such-slug"` 로(판별자: `doc.slug === REFUND_SLUG` 1건 → 0건) → 「열어보기 절 문장 2」 1건 실패(`expected '' to contain '결제가 확인된 날의 다음 날을 …'`)<br>복원 뒤 판별자: `renderParagraph(p, clauseMessages)`·`termsClauseContentKind: "terms_clause_content_kind"`·`pieces.length === 3`·`messages={messages} /> : piece,` 각 1건 / `.reverse()`·`덧붙인 문단`·`no-such-slug` 각 0건 → 새 시험 11건 통과 · 래퍼 green | 테스트: `apps/web/lib/__tests__/legalPageClauseSentences.test.ts`(신규) ← V4 — 케이스 5개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 0·화면 동작 4(단위 변환은 새 절 문장 2 의 기간 구절이 시간 단위에서 날 단위로 바뀐 것)<br>고친 기존 시험: `legalPageRefundSection.test.ts`·`legal.test.ts`(위 V4 칸의 기대값 변경 줄)<br>테스트 이름: 제목 새 5개와 고친 기존 3개 대조. 「고친 네 문단은 UXDR-0004 문장에 문단에 남긴 글자를 이어 그린다」 → 「고친 네 문단은 UXDR-0004 문장 뒤에 원래 있던 나머지 글자를 이어 그린다」(연결이 어색함). 「화면은 고친 문장을 Key 하나씩으로 그리고 자리 표시 이름을 글자로 남기지 않는다」 → 「화면은 자리 표시를 모두 풀어 고친 문장을 자기 Key 로 그린다」(결과 둘이 한 제목에 있음). 「환불 정책 화면은 … 고친 문장 자리에는 사전의 문장을 넣는다」 → 「… 고친 문장은 사전에서 풀어 넣는다」(`자리` 를 추상 명사로 씀)<br>케이스 판단: 시나리오 5개 = 케이스 5개(`it.each` 는 입력만 다르고 결과가 같아 한 시나리오), 모두 V4·결함 종류 대응. 케이스마다 회차 2~7 에서 그 케이스만 잡는 변이가 있어 지울 수 없음을 확인했다. 구현 뼈대의 「환불 정책 렌더에 Key 한 번씩 단언을 `legalPageRefundSection.test.ts` 에 더한다」 한 줄은 새 시험의 Key 케이스와 같은 단언이라 옛 파일에는 더하지 않았다<br>협력자 1개(`next/headers`)라 상한 3 미만이고 `모킹:` 줄은 없다<br>주석 문체: 직역·의인화·자리 0건 (`page.tsx` 주석 셋 · `legal.test.ts` 주석 셋 · `legalPageRefundSection.test.ts` 주석 둘 · 새 시험 주석 여섯을 점검했다. `자리 표시` 는 이 task 가 정한 용어라 남겼다. 새 시험의 `termsWithdrawalLimit` 줄은 UXDR-0004 원문의 연결어미 뒤 쉼표라 `style-exempt` 를 달았다)<br>새 시험 파일은 비공백 120줄이라 200줄을 넘지 않아 batch 4 로 넘긴 케이스는 없다 |
| 4 | V3(batch 4 몫) not-yet · integration `apps/web/lib/__tests__/legalPageClauseSentences.test.ts` 새 `it`(`it.each` 로 이용약관·환불 정책 둘, 파일 13건 모두 통과). `<details` 앞 마크업에서 옛 다섯 문장 0건 · `/168\s*시간/` 0건 · 때를 적은 조각이 모두 「열어보기」 를 담거나 Hold 문장임. 같은 `it` 의 대조군(「결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다」 와 「결제가 확인된 시각부터 168시간(7일) 이내에」 를 붙인 마크업)이 먼저 `옛 문장:`·`168시간:`·`열어보기 기준 아님:` 세 판정을 받는다<br>- 이 시험은 접힘 안 `previous` 에 옛 문장이 남은 채로 통과한다(`KR.ko.json` 136·137·660·666행 Grep 5건, 지금 판 범위 0건). 그래서 TC-062·063 의 red 는 `previous` 때문이고 지금 판 때문이 아니라는 근거다<br>- 인수 TC 두 개는 이 batch 에서도 batch 3 과 같은 줄에서 실패한다. TC-062 `refund-policy-page.test.tsx:131` `페이지 전체에 남은 결제 기준 옛 문장: expected [ '리포트는 결제가 끝나는 즉시 열립니다', …(2) ] to deeply equal []` 수신 세 건. TC-063 `terms-page.test.tsx:96` 같은 단언에 수신 두 건. 두 TC 는 그 뒤 `timingSentenceFailures` 줄(132행·98행)에 닿지 못해서 접힘 밖 때 문장 판정은 새 `it` 이 대신 본다. satisfied 는 not-yet(상류 확인 요청 1 대기)<br>V4(batch 4 몫) 충족 · integration 같은 새 시험 파일이 래퍼 test 에서 통과<br>V7 충족 · static 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=8351e19 tree=f10e9e8e3df95accfafb977dfe2035b37b8cc59b tests=unset`(install·test·typecheck·lint·build 다섯 ok. `--- format WARN` 줄 없음)<br>V1·V2 는 batch 1~3 몫, V5·V6 은 batch 5 몫이라 이 batch 에서 안 돌림 | 4a 대상 아님: 시험 파일 하나만 바꾸고 export 시그니처·이름·props·상수 변경이 없다. graphify skip 사유: 공용 심볼 변경이 없다 | 시험 파일은 그대로 두고 데이터 파일을 Edit 로 잠깐 바꿔 새 시험 파일만 `corepack pnpm exec vitest run` 으로 돌린 뒤 복구했다<br>회차 1: `KR.ko.json` 35행 `{termsClauseContentKind}` → 옛 문장 「리포트는 결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다.」(판별자: 이 문장 `"…입니다. 같` 1건 → 2건, previous 136행 포함) → 새 `it` 이용약관 1건 실패(`옛 문장: 리포트는 결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다`, 대조군은 통과). batch 3 시험 2건도 같이 실패<br>회차 2: 같은 35행 끝에 「문의는 결제 후 168시간 안에 받습니다.」 추가(판별자: `168\s*시간` 0건 → 1건) → 새 `it` 이용약관 1건 실패(`168시간: 문의는 결제 후 168시간 안에 받습니다.`). batch 3 시험 1건도 같이 실패<br>회차 3: `KR.ko.json` 607행 끝에 「구매 후에는 단순 변심에 의한 청약철회가 제한됩니다.」 추가(판별자: 이 문장 0건 → 1건) → 새 `it` 환불 정책 1건 실패(`열어보기 기준 아님: 구매 후에는 …`). batch 3 시험 1건도 같이 실패<br>회차 4: `open-step-terms.json` 4행 `clauseOpenStart` 의 「열어보기를 누르는 때」 → 「구매하는 때」(판별자: `열어보기를 누르는 때 디지털 콘텐츠 제공이` 1건 → 0건, `구매하는 때` 0건 → 1건) → 새 `it` 환불 정책 1건만 실패(`열어보기 기준 아님: 유료 리포트는 구매하는 때 디지털 콘텐츠 제공이 시작되며, …`). 기존 12건은 모두 통과했다. 열어보기 절 문장 1 을 지키는 시험이 이 파일에는 이 `it` 뿐이라는 증거다<br>복원 뒤 판별자: 회차 1·2·3 의 문장 0건(`KR.ko.json` 옛 문장 Grep 은 136·137·660·666행 5건만), 회차 4 `열어보기를 누르는 때 디지털 콘텐츠 제공이` 1건 · `구매하는 때` 0건 → 새 시험 파일 13건 통과 · 래퍼 green · `git diff --stat` 은 이 batch 의 시험 파일과 구현 문서 둘뿐 | 테스트: `apps/web/lib/__tests__/legalPageClauseSentences.test.ts`(수정) ← V3·V4 — 케이스 1개(`it.each` 입력 둘) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1(렌더한 페이지 문구의 판정이라 다섯 종류 중 화면 동작에 가장 가깝다)<br>실행한 시험: 새 시험 파일 13건 통과 · 인수 TC-062·063 는 batch 3 과 같은 줄에서 실패(위)<br>테스트 이름: 제목 2개 대조(describe 「약관 페이지의 이전 판 접힘 앞 본문」, it 「%s 화면은 접힘 앞 본문에 결제 기준 옛 문장과 168시간과 열어보기 없는 때 문장이 모두 0건이다」), 걸린 것 없음<br>케이스 판단: 시나리오 1개 = 케이스 1개(입력만 다르고 결과가 같은 두 페이지는 한 시나리오). 결과는 「접힘 앞 본문에 결제 기준 결함 0건」 하나이고 옛 문장·168시간·열어보기 없는 때 문장은 그 결함의 세 종류라 나누지 않았다. 대조군은 같은 `it` 의 전제라 케이스로 세지 않는다. 회차 4 가 이 케이스만 잡으므로 지울 수 없다<br>협력자 1개(`next/headers`, 파일 머리의 기존 모킹)라 상한 3 미만이고 `모킹:` 줄은 없다<br>판정 패턴 셋·Hold 문장 셋은 `integration_test/acceptance/open-to-unlock/support/{phrases,legal-checks}.ts` 에서 옮겨 적고 출처 주석을 달았다(A5). 인수 지원 모듈은 가져오지 않았다. `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 는 약관 파일 안 모듈에서 가져왔다. 결제 기준 표현 패턴(`/결제가 끝나/` 등)은 인수 판정과 같게 하려고 함께 옮겼다<br>주석 문체: 직역·의인화·자리 0건 (새 주석 일곱 군데와 제목 둘을 점검했다. 「판정이 잡는다」 꼴을 「판정에 걸린다」 로, 「단언이 밝힌다」 꼴을 「단언에서 확인한다」 로 고쳤다) |
| 5 | V4(batch 5 몫) 충족 · static `git diff a05dd6f HEAD -- '*.test.*'`·`git diff a05dd6f HEAD -- apps/web/i18n/legal/KR.ko.json`·`git diff --stat a05dd6f HEAD -- test/acceptance integration_test/acceptance`. 기대값 변경 줄과 UXDR-0002·0004 근거는 Notes 「batch 5 확인 결과」 1번 표. `KR.ko.json` 은 4 hunk(35·38·601·607행, 4줄 추가 4줄 삭제)이고 `previous`(104~202·339~589·651~702행)·`updatedAt`·개인정보처리방침(208~590행) 줄이 0이다. 인수 시험 diff 는 0줄<br>V5 static 충족 · `Grep`(`-o`·`-n`)으로 `KR.ko.json` 에서 검색어 8개를 센 결과가 Notes 2번 표. 지금 판에는 옛 다섯 문장·「결제와 동시에」·「168」이 0건이고 「결제가 끝나」 는 Hold 둘(37·630행)뿐이다. `previous` 에는 옛 다섯 문장이 모두 남아 있다(136·137·660·666행). `open-step-terms.json`·`open-step-legal.json` 은 검색어 8개 모두 0건<br>V5 device not-yet · 대기 — device (PR 본문에 적을 두 URL·검색어 목록·캡처 칸 `찍기 전`·사람 확인 칸 `미확인`. 무인 워커라 dev 서버를 띄워 캡처하지 못했다)<br>V6 not-yet(blocked) · static (가) 충족: 커밋 다섯 가운데 구현 문서 커밋 `5a1bd3a` 만 `.planning` 경로이고 `c962f3f`·`7687af2`·`8351e19`·`34c82c5` 는 약관 파일 안에만 있다. (나) 조회 완료: R 후보 `31a9f70` 위 경로 한정 log 가 7커밋을 내고 그 가운데 `e8c6ff2`·`d3bc5bd`·`5bdf20d` 3개가 약관 밖 파일을 함께 바꿨다(계획 단계 조회와 같은 3개). 이 PR 의 `c962f3f`·`7687af2`·`8351e19` 는 약관 파일 안에만 있다. P2' 를 만들지 않았고 (다)(라) 는 미실행(P2' 못 만듦). 상류 확인 요청 8 대기<br>V7 충족 · static 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=34c82c5 tree=9d7917c74eb80487dfc81331aec2e2d17a96a018 tests=unset`(install·test·typecheck·lint·build 다섯 ok. `--- format WARN` 줄 없음)과 `Grep` 세 경로 줄별 처리표(Notes 5번 표). 지금 판에 남은 때 표현은 Hold 둘(37·630행)과 판정용 상수(`legal-clause-messages.ts`)뿐이고 나머지는 `previous` 블록이다<br>V3 재확인 not-yet · widget `test/acceptance/open-to-unlock/refund-policy-page.test.tsx` TC-062(131행)와 `test/acceptance/open-to-unlock/terms-page.test.tsx` TC-063(96행)이 batch 3·4 와 같은 줄에서 실패한다. 첫 실패 단언 원문은 Notes 6번. `previous` 때문이고 상류 확인 요청 1 을 기다린다<br>V1·V2 재확인 충족 · 전체 인수 명령과 이 task 의 TC 파일 넷을 다시 돌려 TC-027·060·061 통과를 확인했다 | skip: 이 batch 는 코드·시험·사전 파일을 바꾸지 않고 구현 문서 한 개만 고친다(4a 대상 아님) | 해당 없음 — 코드·시험·사전 변경이 0이라 되돌려 볼 판정이 없다. 대신 `Grep` 의 판별력을 대조로 확인했다: 대괄호가 든 경로 `apps/web/app/[locale]/legal` 에 `OpenStepClauseSentence` 를 부르면 `page.tsx` 5건이 나와 경로를 읽는다(그 경로의 V7 0건은 읽고 센 결과). `open-step-*.json` glob 은 `열어보기` 로 두 파일을 모두 읽었다(`open-step-legal.json` 4줄·`open-step-terms.json` 4줄). `KR.ko.json` 은 같은 검색어가 `previous` 줄에서는 걸려서 0건이 아님을 보인다 | 테스트: 미작성 — 이 batch 는 코드·시험을 바꾸지 않는 확인 단계라 결함 종류 다섯 중 새로 쓰는 것이 없다<br>실행한 시험: 래퍼 test(`--exclude '**/acceptance/**'`) 통과 · `terms-section.test.tsx` TC-027 통과 · `legal-clause-sentence.test.tsx` TC-061 통과 · `refund-policy-page.test.tsx` TC-060 통과 TC-062 실패 · `terms-page.test.tsx` TC-063 실패<br>전체 인수 명령 `corepack pnpm test test/acceptance integration_test/acceptance`: 실패 29건(출력의 `[n/29]` 표기). 건수가 batch 3 행의 기록(13+16=29, TASK-7 몫 2건과 다른 task 몫 27건)과 같다. 출력이 중간에서 잘려 이 task 의 TC 파일 넷을 따로 다시 돌렸다<br>테스트 이름: 새로 쓴 제목 0개, 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개, 새 케이스 없음<br>주석 문체: 직역·의인화·자리 0건 (이 batch 가 추가한 주석·테스트 이름 없음) |

## N. Notes

착수 지점: a05dd6f

**PR 본문 재료(오케스트레이터가 PR 을 만들 때 쓴다).** 워커는 6절에 아래 항목의 값을 모아 둔다.

1. 첫 줄: 「squash 하지 말고 merge commit 으로 머지」 (V6 (가)).
2. 문장 자리를 고른 방법: 사전 문단의 자리 표시 넷을 페이지가 `OpenStepClauseSentence` 로 풀었다(판정 요약 2번). 사전 위치와 안 택한 길 둘을 한 줄씩.
3. V5: 두 URL(운영과 로컬), 검색어 목록, 캡처 칸 `찍기 전`, 검색어별 건수 표(두 페이지별로 지금 판과 `previous` 따로).
4. V7: 세 경로 `Grep` 결과 줄별 처리표(아래 사전표를 실제 줄 번호로 갱신).
5. V4: 시험 기대값 변경 줄과 UXDR-0002·0004 근거 줄(아래).
6. V3: TC-062·063 의 실패 줄과 까닭, batch 4 시험 결과, 「`previous` 때문에만 red」 판정 근거.
7. V6: R 후보와 출처, 조회 결과(아래), blocked 사유, P2' 미작성.
8. 판정 요약 「지금 판정할 것」 과 미결 사안 표 전문(요약 금지, `skills/impl-plan/SKILL.md` 0번 항목).
9. 한 줄 알림 둘: PR #68 과 겹침, 약관 적용일 공지 규칙은 이 PR 이 정하지 않음.

**V4 기대값 변경 근거(계획 단계 초안).**

| 파일·줄 | 바뀌는 기대값 | 근거 |
|---|---|---|
| `legalPageRefundSection.test.ts` 54행 | 옛 문장 「결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다.」 `toContain` 을 없앤다 | UXDR-0004 표 행 1: 이 문장은 고치는 자리(「리포트가 열리는 때」)의 옛 문장이다 |
| 같은 파일 55~58행 | 문단 대조를 자리 표시를 푼 조각 단위로 한다 | UXDR-0004 2절: 문장 자리는 `OpenStepClauseSentence` 가 맡고 같은 문단의 나머지 글자는 그대로다 |
| 같은 파일 73~81행 | 이용약관 행은 `ux.open_to_unlock.03` 부재를 「새 절·환불 정책용 Key 부재」 로 좁히고 `terms_clause_*` Key 둘 존재를 더한다. 개인정보처리방침 행은 그대로 | UXDR-0004 2절·UX-open-to-unlock-03 `terms`: 이용약관에는 새 절을 겹쳐 두지 않고 「유료 콘텐츠」 두 문장만 고친다 |
| `legal.test.ts` 62~65행 | 현재 판 문단 한정으로 자리 표시 이름 넷 허용 | UXDR-0004 2절: 고친 문장 자리를 사전 문단에서 풀기 위한 표시 |
| 새 절 문장 1·2 값 | 시험은 사전에서 읽어 기대값이 따라가므로 파일 변경 없음 | UXDR-0002 약관 문장 1·2 |

**V7 사전표(base `a05dd6f` 에서 읽은 줄. 구현 뒤 줄 번호와 건수를 갱신한다).**

| 경로·줄 | 내용 | 기대 처리 |
|---|---|---|
| `KR.ko.json` 35 | 이용약관 「유료 콘텐츠」 「…결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다」 | 고침(batch 3, `{termsClauseContentKind}`) |
| `KR.ko.json` 37 | 이용약관 「결제가 끝나면 계약 내용 화면이 나옵니다」 | Hold(계약 내용 화면이 나오는 때. 제공 시작·청약철회 제한의 때가 아님) |
| `KR.ko.json` 38 | 이용약관 「…결제와 동시에 제공이 시작되므로 …청약철회가 제한됩니다」 | 고침(batch 3, `{termsClauseWithdrawalLimit}`) |
| `KR.ko.json` 136·137 | 이용약관 `previous` | `previous` 블록, 상류 확인 요청 1 대기 |
| `KR.ko.json` 601 | 환불 정책 「리포트가 열리는 때」 두 문장 | 고침(batch 3, `{refundClauseOpenTiming}`) |
| `KR.ko.json` 607 | 환불 정책 「청약철회가 제한되는 경우」 첫 문장 | 고침(batch 3, `{refundClauseWithdrawalLimit}` 와 괄호 꼬리) |
| `KR.ko.json` 630 | 환불 정책 「환불 방법」 「거래번호는 결제가 끝나면 나오는 계약 내용 화면에 있습니다」 | Hold(계약 내용 화면이 나오는 때) |
| `KR.ko.json` 660·666 | 환불 정책 `previous` | `previous` 블록, 상류 확인 요청 1 대기 |
| `open-step-terms.json` 5 | 새 절 문장 2 「168시간(7일)」 | 고침(batch 1) |
| `legal-clause-messages.ts` 30~38 | 옛 다섯 문장 상수와 설명 주석 | 판정용 상수 정의(시험이 읽는 데이터라 남는다) |
| `apps/web/app/[locale]/legal` | 0건 | 해당 없음 |

**V6 사전 조회(계획 단계에서 `a05dd6f` 위 clean 상태로 돌린 결과, 2026-10-14).**

- `git log -1 --format='%h %ad %s' --date=short origin/main` → `31a9f70 2026-10-12 Merge pull request #61 from sean5940/chore/ftc-listed`. R 후보다. 출처는 원격 main 머리이고 운영 배포 기록이 아니다.
- `git merge-base --is-ancestor 31a9f70 a05dd6f` → 종료 코드 1(조상 아님). `git merge-base 31a9f70 a05dd6f` → `0a48d94`. `git diff --name-only 0a48d94 31a9f70` → `.planning/epics/payment-launch/` 세 파일, `apps/web/lib/__tests__/legal.test.ts`, `apps/web/lib/legal.ts`.
- `git show 31a9f70:apps/web/i18n/legal/open-step-terms.json` → `fatal: path … exists on disk, but not in '31a9f70'`. R 에 첫 판 약관 파일이 없다.
- `git log --reverse --no-merges --format='%h %ad %s' --date=short 31a9f70..a05dd6f -- 'apps/web/app/[locale]/legal' apps/web/i18n/legal apps/web/components/open-step/refund-policy-page.tsx apps/web/components/open-step/legal-clause-messages.ts apps/web/components/open-step/OpenStepClauseSentence.tsx apps/web/components/open-step/terms-messages.ts apps/web/components/open-step/OpenStepTermsSection.tsx` → 네 커밋.
- 커밋별 `git show --name-only --format='%h %s' <sha>`:

| 커밋 | 제목 | 약관 파일 | 약관 밖 파일 |
|---|---|---|---|
| `e8c6ff2` | 열어보기 UX Key·상태 전이·문구 스텁을 더함 | `terms-messages.ts` | `messages.ts`, `open-step-state.ts`, `ux-key.ts` |
| `d3bc5bd` | 열어보기 컴포넌트 tsx 스텁 네 개를 더함 | `OpenStepTermsSection.tsx` | `.planning/epics/open-to-unlock/impl/TASK-0a.md`, `OpenStepReport.tsx`, `OpenedReport.tsx`, `ReportArea.tsx` |
| `5bdf20d` | 환불 정책 페이지에 열어보기와 환불 절을 더함 | `page.tsx`, `OpenStepTermsSection.tsx`, `terms-messages.ts`, `open-step-terms.json`, `legalPageRefundSection.test.ts` | `.planning/epics/open-to-unlock/impl/TASK-7.md` |
| `a1c88c5` | 약관 시험 진입점과 약관 문장 스텁을 더함 | `OpenStepClauseSentence.tsx`, `legal-clause-messages.ts`, `refund-policy-page.tsx` | 없음 |

- 결론: 앞의 세 커밋이 약관 밖 파일을 함께 바꿨다. task 3절 상류 확인 요청 8 에 해당해 P2' 를 만들지 않는다. `git cherry-pick` 권한 문제는 생기지 않는다.

**구현 뼈대(워커용).** 코드 그대로가 아니라 모양을 맞추기 위한 것이다. 주석은 한국어로 쓴다.

- Batch 1: `open-step-terms.json` 의 `clauseOpenStart` 에서 「그 뒤에는 」 다음에 「단순 변심으로는 」 을 넣는다. `clauseRefundWindow` 는 brief 5.7 표 약관 문장 2 전문(또는 `ux-registry.ts` 의 `UXDR_0002.termsClauseRefundWindow`)으로 바꾼다. 문장 3 과 제목은 건드리지 않는다.
- Batch 2 `open-step-legal.json`: `{ "ko": { 다섯 칸 } }`. 값은 brief 5.9 「고친 문장」 칸을 글자 그대로 옮기고 `integration_test/acceptance/open-to-unlock/support/ux-copy.ts` 의 `UXDR_0004` 로 대조한다. 직접 다시 치지 말고 복사한다.
- Batch 2 `legal-clause-messages.ts`: `import legalDictionary from "@/i18n/legal/open-step-legal.json"`. `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 는 사전의 `ko`. `getOpenStepLegalClauseMessages` 는 `terms-messages.ts` 와 같은 꼴이다. 머리의 `eslint-disable` 과 스텁 설명은 지운다.
- Batch 2 `OpenStepClauseSentence.tsx`: element 를 사전 칸 이름과 짝짓는 상수 표(네 개)와 Key 문자열을 파일 안에 둔다. `as === "p"` 면 이웃 문단 클래스를 단 `p` 에 `data-ux-key` 를 달고 아니면 `span` 에 단다. 훅 없는 표시 컴포넌트로 둔다. 머리의 `eslint-disable` 을 지운다.
- Batch 3 `page.tsx`: 자리 표시 이름 넷과 element 의 짝 상수, 문단을 자리 표시에서 가르는 함수 하나를 파일 안(내보내지 않음)에 둔다. `getOpenStepLegalClauseMessages(locale)` 로 사전을 한 번 읽는다. 자리 표시가 없는 문단은 지금 코드의 `<p key={p} className=…>{p}</p>` 를 그대로 쓴다. 문단이 자리 표시 하나뿐이면 `<OpenStepClauseSentence as="p" />` 로 그린다. 다른 글자가 같이 있으면 `<p className=…>` 안에 글자와 `<OpenStepClauseSentence />`(span)을 순서대로 놓는다. 글자 사이 공백은 사전 문자열 그대로 남긴다.
- Batch 3 `KR.ko.json` 네 줄(base 기준 줄 번호): 35행 `"{termsClauseContentKind} 같은 내용은 결과 주소에서 언제든 다시 볼 수 있습니다."`, 38행 `"{termsClauseWithdrawalLimit} 결제 전에 미리보기로 내용을 확인해 주세요. 자세한 기준은 취소·환불 정책에 있습니다."`, 601행 `"{refundClauseOpenTiming}"`, 607행 `"{refundClauseWithdrawalLimit}(전자상거래법 제17조 제2항 제5호)."`. 네 줄 말고는 한 글자도 바꾸지 않는다.
- Batch 3 `legal.test.ts` 자리 표시 검사: 현재 판 문단과 `previous` 문단을 가르는 루프 둘로 나누어 현재 판에만 이름 넷을 더 허용한다.
- Batch 3 `legalPageRefundSection.test.ts`: 자리 표시를 푼 조각을 만드는 도우미 하나를 두고 `expectInOrder` 의 문단 목록에 쓴다. 이용약관 행과 개인정보처리방침 행의 `it.each` 를 둘로 나눈다. 환불 정책 렌더에 `refund_clause_open_timing`·`refund_clause_withdrawal_limit` Key 가 한 번씩 서는 단언을 더한다.
- Batch 3 새 시험: `// @vitest-environment node`, `vi.mock("next/headers", …)`, 렌더 도우미, `<details` 앞에서 자른 마크업을 `<section>`·`<h2>`·`<p>` 정규식으로 읽는 도우미(태그 제거 뒤 `&amp;` 등 다섯 글자 복원). 이 PR 전 조항 제목 배열과 문단 수 배열은 `git show a05dd6f:apps/web/i18n/legal/KR.ko.json` 에서 옮긴다. 옮긴 값과 지금 사전이 어긋나면 시험이 실패하므로 오타를 스스로 잡는다.
- Batch 4 새 `it`: `<details` 앞 마크업에서 `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO`(약관 파일 안 모듈) 부재, `/168\s*시간/` 부재, 때 문장 판정을 본다. 판정 패턴 셋(`/제공이 시작/`·`/청약철회[^.]*제한/`·`/청약철회[^.]*할 수 없/`)과 Hold 문장 셋은 인수 시험 지원 모듈을 가져오지 않고 시험 안에 옮겨 적는다(A5). 옮긴 자리에 출처 주석을 둔다. Hold 문장은 환불 정책에서 「청약철회가 제한되는 경우」(조항 제목), 「결제 화면에서 결제 전에 청약철회가 제한된다는 사실을 알리고 리포트 미리보기를 보여 드립니다.」, 「청약철회 제한과 관계없이 환불받는 경우」(조항 제목) 셋이며 `integration_test/acceptance/open-to-unlock/support/legal-checks.ts` 의 `HOLD_SENTENCES` 와 같다.

**커밋 메시지 제안.** Batch 1 `feat: 약관 절 문장 1·2 를 열어보기 기준 문구로 고침`, Batch 2 `feat: 약관 기존 조항 문장 사전과 문장 컴포넌트를 채움`, Batch 3 `feat: 환불 정책·이용약관 기존 조항 문장 넷을 열어보기 기준으로 고침`, Batch 4 `test: 이전 판 접힘 밖 현재 판의 결제 기준 문장 부재를 시험함`. 끝에 시스템이 정한 공저자 줄을 붙인다.

**게이트 매핑 검사.** `python3 ~/.ai-config/scripts/verify_gate_mapping.py open-to-unlock TASK-7` 는 이 세션의 Bash 권한 거절로 돌리지 못했다. 첫 판 문서(git 기록)는 같은 스크립트가 task 의 V 줄 꼴(`- [ ] V1 [widget]: …`)을 읽지 못해 `GATE_MAPPING=skipped` 로 끝났다고 적었다. 판정을 안 한 결과라 통과로 세지 않고 손으로 확인했다. V1~V7 이 4절 표에 모두 있고 게이트 칸 값이 widget·integration·static·device 뿐이다. V5 는 `device` 행을 두고 PR 본문 확인 표를 기록 자리로 적었다(task V5 가 정한 자리). `device` 만 받는 부분은 「남은 위험」 에 올렸다. 오케스트레이터가 가능하면 한 번 돌려 본다.

### batch 5 확인 결과

기준은 cut base `a05dd6f` 와 HEAD `34c82c5` 이고 2026-10-14 에 돌렸다. 이 batch 가 고친 파일은 이 구현 문서 한 개뿐이다. 위 「V7 사전표」 는 계획 단계 기록이라 그대로 두었다. 실제 줄 번호로 다시 센 표는 5번에 있다. 확인 중 새 결함은 나오지 않았다. 미충족은 V3(TC-062·063)와 V6 (나)~(라) 둘이다. 둘 다 판정 요약 6·7번이 예측한 상류 대기 항목이다.

**1. V4 (static) 시험 기대값 변경 줄과 UXDR-0002·0004 근거**

`git diff a05dd6f HEAD -- '*.test.*'` 가 시험 파일 3개를 낸다(수정 2·신규 1). `previousVersions.test.ts` 는 목록에 없다. `git diff --stat a05dd6f HEAD -- test/acceptance integration_test/acceptance` 는 출력이 없어서 인수 시험 diff 는 0줄이다.

| 파일·줄 (HEAD 줄, 괄호는 base 줄) | 바뀐 것 | 근거 |
|---|---|---|
| `legalPageRefundSection.test.ts` 4·38~45 (신규 줄) | `paragraphPieces` 도우미와 import 한 줄. 문단의 자리 표시 넷을 `getOpenStepLegalClauseMessages("ko")` 값으로 풀어 글자 조각으로 나눈다 | UXDR-0004 2절: 고친 문장은 `OpenStepClauseSentence` 가 맡고 문단의 나머지 글자는 그대로다 |
| 같은 파일 (54) 삭제 | `expect(html).toContain("결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다.")` 를 없앰 | UXDR-0004 표 행 1: 이 문장은 「리포트가 열리는 때」 에서 고치는 옛 문장이다 |
| 같은 파일 60·64~67 (50·55~58) | 제목을 「…같은 순서로 그리고 고친 문장은 사전에서 풀어 넣는다」 로 바꾸고 문단 목록을 `s.paragraphs` 에서 `s.paragraphs.flatMap(paragraphPieces)` 로 바꿈 | UXDR-0004 2절 (위와 같음) |
| 같은 파일 82~88 (73~81) | 이용약관·개인정보처리방침 `it.each` 를 둘로 나눔. 이용약관은 `ux.open_to_unlock.03` 부재 대신 Key `terms_clause_content_kind`·`terms_clause_withdrawal_limit` 둘만 선다는 단언과 새 절 제목 부재 단언 | UXDR-0004 2절·UX-open-to-unlock-03 `terms`: 이용약관에는 새 절을 겹치지 않고 「유료 콘텐츠」 두 문장만 고친다 |
| 같은 파일 90~95 | 개인정보처리방침 단언 두 줄 | 기대값 변경 없음(base 와 같은 단언이고 분리만 함) |
| `legal.test.ts` 47~59 (신규 줄) | 상수 `FILLED_HOLES`(email·prices)와 `CLAUSE_HOLES`(자리 표시 이름 넷) | UXDR-0004 2절: 고친 문장을 사전 문단에서 풀기 위한 표시 |
| 같은 파일 72~85 (58~64) | 자리 표시 검사 루프를 지금 판과 이전 판으로 나눔. 지금 판은 `FILLED_HOLES` 와 `CLAUSE_HOLES` 를 허용하고 이전 판은 `FILLED_HOLES`(email·prices)만 허용 | UXDR-0004 2절. 이전 판 허용 이름은 base 와 같아서 이전 판 기대값은 안 바뀐다 |
| `legalPageClauseSentences.test.ts` 16~24 (신규 파일) | `SENTENCE` 넷: 환불 정책 둘과 이용약관 둘의 고친 문장 | UXDR-0004 표 「고친 문장」 칸 글자 그대로. TC-061 이 사전과 UXDR-0004 의 일치를 통과로 보인다 |
| 같은 파일 27~43 | `BEFORE`: 이 PR 전 조항 제목과 조항별 문단 수 | UXDR 값이 아니라 `git show a05dd6f:apps/web/i18n/legal/KR.ko.json` 에서 옮긴 기준선이다. task V4 (1) 의 「이 PR 전과 같다」 를 글자로 고정한다 |
| 같은 파일 138 | 새 절 문장 2 의 구절 「결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지」 | UXDR-0002 약관 문장 2 (날 단위 기간). TC-027 이 사전과 UXDR-0002 의 일치를 통과로 보인다 |
| 같은 파일 146~158·192~ | `TIMING_PATTERNS`·`PAYMENT_PATTERNS`·`HOLD_SENTENCES` 와 batch 4 의 접힘 앞 본문 판정(옛 문장·168시간·열어보기 없는 때 문장 0건) | UXDR-0004 2절: 제공 시작·청약철회 제한의 때는 열어보기 기준이어야 한다. 값은 인수 지원 `phrases.ts`·`legal-checks.ts` 에서 옮겼다(AC-open-to-unlock-041) |

`git diff a05dd6f HEAD -- apps/web/i18n/legal/KR.ko.json` 은 4 hunk 이고 4줄 추가 4줄 삭제다. 바뀐 줄은 전부 지금 판이다. 줄 수가 같아서 base 와 HEAD 의 줄 번호가 같다.

| 줄 | 문서·절 | 바뀐 것 |
|---|---|---|
| 35 | 이용약관(지금 판 8~102) 「유료 콘텐츠」 둘째 문단 | 앞 문장 「리포트는 결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다.」 를 `{termsClauseContentKind}` 로. 뒤 문장 「같은 내용은 결과 주소에서 언제든 다시 볼 수 있습니다.」 그대로 |
| 38 | 이용약관(지금 판) 「유료 콘텐츠」 여섯째 문단 | 앞 문장 「리포트는 결제와 동시에 제공이 시작되므로 단순 변심에 의한 청약철회가 제한됩니다.」 를 `{termsClauseWithdrawalLimit}` 로. 뒤 두 문장 그대로 |
| 601 | 환불 정책(지금 판 597~649) 「리포트가 열리는 때」 | 두 문장을 `{refundClauseOpenTiming}` 하나로 |
| 607 | 환불 정책(지금 판) 「청약철회가 제한되는 경우」 첫 문단 | 앞 문장을 `{refundClauseWithdrawalLimit}` 로. 법 조항 괄호 꼬리 `(전자상거래법 제17조 제2항 제5호).` 그대로 |

`previous`(이용약관 104~202·개인정보처리방침 339~589·환불 정책 651~702)·`updatedAt`(6·212·595행)·개인정보처리방침(208~590)·`notice`(203~206)의 변경 줄은 0이다.

**2. V5 (static) 검색어별 건수**

문서와 판을 가른 줄 범위다. `Grep` 으로 `"slug"`·`"previous"` 줄을 얻고 `"sections": [` 줄과 그 블록을 닫는 대괄호 줄로 지금 판의 끝을 확인했다.

| 문서 | 문서 범위 | 지금 판(`sections`) | `previous` |
|---|---|---|---|
| 이용약관 `terms` | 2~207 | 8~102 | 104~202 (`notice` 203~206) |
| 개인정보처리방침 `privacy` | 208~590 | 214~337 | 339~589 |
| 환불 정책 `refund` | 591~703 | 597~649 | 651~702 |

`KR.ko.json` 에서 `Grep`(`-o`·`-n`)으로 검색어마다 센 건수다. 괄호는 걸린 줄 번호다. 개인정보처리방침 범위에는 걸린 줄이 없다.

| 검색어 | 이용약관 지금 판 | 이용약관 `previous` | 환불 정책 지금 판 | 환불 정책 `previous` |
|---|---|---|---|---|
| 「리포트는 결제가 끝나는 즉시 열립니다」 | 0 | 0 | 0 | 1 (660) |
| 「결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다」 | 0 | 0 | 0 | 1 (660) |
| 「결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다」 | 0 | 0 | 0 | 1 (666) |
| 「리포트는 결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다」 | 0 | 1 (136) | 0 | 0 |
| 「리포트는 결제와 동시에 제공이 시작되므로 단순 변심에 의한 청약철회가 제한됩니다」 | 0 | 1 (137) | 0 | 0 |
| 「결제가 끝나」 | 1 (37) | 1 (136) | 1 (630) | 3 (660 두 건과 666) |
| 「결제와 동시에」 | 0 | 1 (137) | 0 | 0 |
| 「168」 | 0 | 0 | 0 | 0 |

- 지금 판에 남은 「결제가 끝나」 둘은 때를 적지 않는 Hold 문장이다. 37행은 계약 내용 화면이 나오는 때를 말하고 630행은 거래번호가 있는 계약 내용 화면이 나오는 때를 말한다.
- `open-step-terms.json`·`open-step-legal.json` 은 검색어 8개(옛 다섯 문장·「결제가 끝나」·「결제와 동시에」·「168」)가 모두 0건이다. 같은 glob 에 「열어보기」 를 부르면 두 파일 모두 4줄씩 걸려서 파일을 읽고 센 0건이다. `apps/web/i18n/legal` 전체 디렉터리의 「168」 도 0건이다(다른 열한 개 판 포함).
- 브라우저 찾기는 접힘 안 글자도 세므로 사람이 보는 값은 지금 판과 `previous` 를 더한 값이다. 이용약관 페이지 기대는 옛 문장 4번째 1·5번째 1·「결제가 끝나」 2·「결제와 동시에」 1·「168」 0이다. 환불 정책 페이지 기대는 옛 문장 1·2·3번째 각 1·「결제가 끝나」 4·「결제와 동시에」 0·「168」 0이다. 이 건수는 사전만 센 값이고 레이아웃·사업자 표시 같은 다른 화면 요소의 글자는 세지 않았다. 그 부분은 사람이 브라우저에서 확인한다.

PR 본문에 옮길 V5 device 확인 표다. 캡처 칸은 `찍기 전`, 사람 확인 칸은 `미확인`으로 둔다.

| 페이지 | 운영 URL | 로컬 URL | 캡처 | 사람 확인 |
|---|---|---|---|---|
| 환불 정책 | `https://crossfate.app/legal/refund` | `http://localhost:3000/legal/refund` | 찍기 전 | 미확인 |
| 이용약관 | `https://crossfate.app/legal/terms` | `http://localhost:3000/legal/terms` | 찍기 전 | 미확인 |

한국어는 주소에 로캘 접두어가 없다. 브라우저 찾기 검색어는 옛 다섯 문장·「결제가 끝나」·「결제와 동시에」·「168」이다. 운영 배포본 서명(TC-open-to-unlock-028·064)은 배포 순서 2 뒤 사람이 한다.

**3. V6 (가) 커밋별 파일**

`git log --format='%h %s' a05dd6f..HEAD` 가 커밋 다섯을 낸다. 아래는 `git show --name-only --format= <커밋>` 결과다.

| 커밋 | 제목 | 파일 | 판정 |
|---|---|---|---|
| `5a1bd3a` | docs: open-to-unlock TASK-7 재계획 판 구현 문서로 바꿈 | `.planning/epics/open-to-unlock/impl/TASK-7.md` | `.planning` 경로. 구현 문서 커밋이라 판정 요약 4번 (가) 대로 예외 |
| `c962f3f` | feat: 약관 절 문장 1·2 를 열어보기 기준 문구로 고침 | `apps/web/i18n/legal/open-step-terms.json` | 약관 파일 안 |
| `7687af2` | feat: 약관 기존 조항 문장 사전과 문장 컴포넌트를 채움 | `apps/web/components/open-step/OpenStepClauseSentence.tsx`·`apps/web/components/open-step/legal-clause-messages.ts`·`apps/web/i18n/legal/open-step-legal.json` | 약관 파일 안 |
| `8351e19` | feat: 환불 정책·이용약관 기존 조항 문장 넷을 열어보기 기준으로 고침 | `apps/web/app/[locale]/legal/[slug]/page.tsx`·`apps/web/i18n/legal/KR.ko.json`·`apps/web/lib/__tests__/legal.test.ts`·`apps/web/lib/__tests__/legalPageClauseSentences.test.ts`·`apps/web/lib/__tests__/legalPageRefundSection.test.ts` | 약관 파일 안(시험 셋은 가정 A1 의 비인수 시험) |
| `34c82c5` | test: 이전 판 접힘 밖 현재 판의 결제 기준 문장 부재를 시험함 | `apps/web/lib/__tests__/legalPageClauseSentences.test.ts` | 약관 파일 안 |

`git diff --name-only a05dd6f HEAD` 는 열 개다: `.planning/epics/open-to-unlock/impl/TASK-7.md`·`apps/web/app/[locale]/legal/[slug]/page.tsx`·`apps/web/components/open-step/OpenStepClauseSentence.tsx`·`apps/web/components/open-step/legal-clause-messages.ts`·`apps/web/i18n/legal/KR.ko.json`·`apps/web/i18n/legal/open-step-legal.json`·`apps/web/i18n/legal/open-step-terms.json`·`apps/web/lib/__tests__/legal.test.ts`·`apps/web/lib/__tests__/legalPageClauseSentences.test.ts`·`apps/web/lib/__tests__/legalPageRefundSection.test.ts`. 구현 문서 외 아홉 개가 약관 파일 안이다.

batch 5 가 구현 문서를 또 고쳤다. 지금 working tree 의 구현 문서 변경(batch 4·5 행과 이 소절)은 커밋 전이다. 오케스트레이터가 코드 커밋과 섞지 않고 문서만 담은 커밋으로 낸다(판정 요약 4번 (가)).

**4. V6 (나) R 후보 위 경로 한정 log**

R 후보는 `31a9f70`(`git log -1` 결과 `31a9f70 2026-10-12 Merge pull request #61 from sean5940/chore/ftc-listed`)이고 원격 main 머리일 뿐 운영 배포 기록이 아니다. 지시받은 경로 한정 `git log --reverse --no-merges --format='%h %s' 31a9f70..HEAD -- <약관 경로 일곱>` 이 커밋 7개를 냈다.

| 순서 | 커밋 | 제목 | 약관 밖 파일 |
|---|---|---|---|
| 1 | `e8c6ff2` | feat: 열어보기 UX Key·상태 전이·문구 스텁을 더함 | `apps/web/components/open-step/`의 `messages.ts`·`open-step-state.ts`·`ux-key.ts` (3개) |
| 2 | `d3bc5bd` | feat: 열어보기 컴포넌트 tsx 스텁 네 개를 더함 | `.planning/epics/open-to-unlock/impl/TASK-0a.md`·`apps/web/components/open-step/`의 `OpenStepReport.tsx`·`OpenedReport.tsx`·`ReportArea.tsx` (4개) |
| 3 | `5bdf20d` | feat: 환불 정책 페이지에 열어보기와 환불 절을 더함 | `.planning/epics/open-to-unlock/impl/TASK-7.md` (1개) |
| 4 | `a1c88c5` | feat: 약관 시험 진입점과 약관 문장 스텁을 더함 | 없음 |
| 5 | `c962f3f` | feat: 약관 절 문장 1·2 를 열어보기 기준 문구로 고침 | 없음 |
| 6 | `7687af2` | feat: 약관 기존 조항 문장 사전과 문장 컴포넌트를 채움 | 없음 |
| 7 | `8351e19` | feat: 환불 정책·이용약관 기존 조항 문장 넷을 열어보기 기준으로 고침 | 없음 |

- 약관 밖 파일을 함께 바꾼 커밋은 `e8c6ff2`·`d3bc5bd`·`5bdf20d` 셋이다. 계획 단계 「V6 사전 조회」 와 같은 셋이다. 이 PR 의 batch 1~3(`c962f3f`·`7687af2`·`8351e19`)은 약관 파일 안에만 있다.
- 그래서 `git cherry-pick` 을 하지 않았고 P2' 를 만들지 않았다(task 3절 상류 확인 요청 8).
- 구현 문서 커밋 `5a1bd3a` 와 batch 4 커밋 `34c82c5`(시험 파일 하나만 고침)는 경로 한정 log 가 고르지 않는다. 약관 배포 가지에는 batch 4 의 접힘 앞 본문 시험이 실리지 않는다.
- (다) `git merge-base --is-ancestor R P2'`·R 대비 diff·CIC-0001 다섯 명령은 미실행(P2' 못 만듦)이다. (라) R sha·P2' sha·얹은 커밋 목록과 순서도 P2' 가 없어 R 후보와 위 표까지만 적는다. 뿌리 R 의 실제 값은 미결 사안 표 3행이 기다린다.

**5. V7 줄별 처리표 (사전표 갱신, `Grep` 패턴 `결제가 끝나|결제와 동시에|168\s*시간`)**

세 경로에 각각 `output_mode: content`(줄 번호 포함)로 불렀다.

| 경로·줄 | 내용 | 처리 | 계획 사전표 대비 |
|---|---|---|---|
| `apps/web/i18n/legal/KR.ko.json:37` | 이용약관 지금 판 「결제가 끝나면 계약 내용 화면이 나옵니다…」 | 때를 적지 않는 Hold 문장(계약 내용 화면이 나오는 때) | 같음 |
| `KR.ko.json:136` | 이용약관 `previous` 「리포트는 결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다…」 | `previous` 블록이라 상류 확인 요청 1 대기 | 같음 |
| `KR.ko.json:137` | 이용약관 `previous` 「리포트는 결제와 동시에 제공이 시작되므로…」 | `previous` 블록이라 상류 확인 요청 1 대기 | 같음 |
| `KR.ko.json:630` | 환불 정책 지금 판 「거래번호는 결제가 끝나면 나오는 계약 내용 화면에 있습니다」 | 때를 적지 않는 Hold 문장(계약 내용 화면이 나오는 때) | 같음 |
| `KR.ko.json:660` | 환불 정책 `previous` 「리포트는 결제가 끝나는 즉시 열립니다. 결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다.」 (한 줄에 둘) | `previous` 블록이라 상류 확인 요청 1 대기 | 같음 |
| `KR.ko.json:666` | 환불 정책 `previous` 「결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호).」 | `previous` 블록이라 상류 확인 요청 1 대기 | 같음 |
| `KR.ko.json:35·38·601·607` 과 `open-step-terms.json:5` | 이번 PR 이 고친 줄 | 고침: 지금은 패턴에 안 걸린다(batch 1 은 문장 2, batch 3 은 자리 표시 넷) | 사전표의 「고침」 행. Grep 에서 사라진 것이 확인 방법이다 |
| `apps/web/components/open-step/legal-clause-messages.ts:29` | 옛 문장 상수 위의 설명 주석 | 판정용 상수 정의(주석) | 사전표는 30~38 로 적었고 실제는 29~37 이다 |
| `legal-clause-messages.ts:33~37` | `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 옛 다섯 문장 | 판정용 상수 정의(시험이 읽는 데이터라 남는다) | 같음(줄 번호만 1 앞) |
| `apps/web/app/[locale]/legal` | 0건 (같은 경로에 `OpenStepClauseSentence` 를 부르면 `page.tsx` 5건이 나와 경로를 읽는다) | 해당 없음 | 같음 |

- `apps/web/components/open-step` 의 다른 파일(`OpenStepTermsSection.tsx`·`terms-messages.ts`·`OpenStepClauseSentence.tsx` 등)은 걸린 줄이 0이다.
- 다른 열한 개 판 JSON(`AE.ar`·`EG.ar`·`HK.zh-hant`·`ID.id`·`JP.ja`·`MY.en`·`PH.en`·`SG.en`·`TH.th`·`TW.zh-hant`·`VN.vi`)은 이 한국어 패턴에 걸린 줄이 0이고 「168」 도 0이다. 판 상태는 `apps/web/lib/legal.ts` 165~176행에서 `KR.ko` 만 `live` 이고 나머지 열한 개는 모두 `draft` 다. 그래서 이 PR 밖이다(미결 사안 표 6행).
- 보조 검색이다(V7 패턴이 아니다). 영문 대응 표현 `as soon as payment|once payment is|upon payment|payment is complete` 는 `SG.en.json` 5줄과 `MY.en.json` 6줄에 걸린다. 둘 다 `draft` 라 화면에 나가지 않는다. `SG.en.json` 56·277·282행은 「결제가 끝나는 대로 열린다」 에 해당하는 문장이고 142·283행은 같은 뜻이 아니다. `MY.en.json` 은 줄을 읽지 않았다. 켜는 변경에서 그 나라 법으로 새로 쓰는 몫이라 이 PR 은 안 고친다.
- V7 의 `previous` 6줄은 모두 이 PR 이 건드리지 않는 접힘 안 이전 판이다. 이 PR 의 지금 판에서 때를 적은 표현은 남지 않았다.

**6. 최종 게이트**

래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base a05dd6f` 는 install·test·typecheck·lint·build 다섯이 모두 `--- gate ok` 였다. `--- format WARN` 줄과 `GATE_REPEAT_STOP` 줄은 없다. 마지막 줄 원문이다.

`GATE_VERIFY_RESULT=green checks=5 sha=34c82c5 tree=9d7917c74eb80487dfc81331aec2e2d17a96a018 tests=unset`

전체 인수 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 는 종료 코드 1 이고 실패는 29건이다(출력의 `[n/29]` 표기). 출력이 중간에서 잘려 이 task 의 TC 파일 넷을 `corepack pnpm exec vitest run test/acceptance/open-to-unlock/terms-section.test.tsx test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx test/acceptance/open-to-unlock/refund-policy-page.test.tsx test/acceptance/open-to-unlock/terms-page.test.tsx` 로 다시 돌렸다. 파일은 4개 중 2개가 통과했고 시험은 5건 중 3건이 통과했다.

| TC | 파일 | 결과 |
|---|---|---|
| TC-open-to-unlock-027 | `terms-section.test.tsx` | 통과 |
| TC-open-to-unlock-061 | `legal-clause-sentence.test.tsx` | 통과 |
| TC-open-to-unlock-060 | `refund-policy-page.test.tsx` | 통과 |
| TC-open-to-unlock-062 | `refund-policy-page.test.tsx:131` | 실패 |
| TC-open-to-unlock-063 | `terms-page.test.tsx:96` | 실패 |

첫 실패 단언 원문이다.

- TC-062 `refund-policy-page.test.tsx:131` `페이지 전체에 남은 결제 기준 옛 문장: expected [ '리포트는 결제가 끝나는 즉시 열립니다', …(2) ] to deeply equal []`. 수신한 세 건은 「리포트는 결제가 끝나는 즉시 열립니다」 「결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다」 「결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다」 이다. <!-- style-exempt: 시험 출력 원문 -->
- TC-063 `terms-page.test.tsx:96` `페이지 전체에 남은 결제 기준 옛 문장: expected [ …(2) ] to deeply equal []`. 수신한 두 건은 「리포트는 결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다」 「리포트는 결제와 동시에 제공이 시작되므로 단순 변심에 의한 청약철회가 제한됩니다」 이다. <!-- style-exempt: 시험 출력 원문 -->
- 까닭: 수신한 다섯 문장이 2번 표의 `previous` 줄(660·666·136·137행)과 하나씩 맞고 같은 문장은 지금 판 범위에서 0건이다. 두 TC 는 batch 3·4 와 같은 줄에서 멈추고 그 뒤 `timingSentenceFailures` 줄에는 닿지 못한다. 접힘 앞 본문의 판정은 batch 4 시험이 통과로 보인다. 그래서 「`previous` 때문에만 red」 이고 상류 확인 요청 1 의 답을 기다린다.

이 task 밖 TC 실패 27건은 안 고쳤다. 출력에서 번호가 보인 것은 통합 035·021·022·054·044·023·055·012·017·048·045 와 widget 052·008·013·049 및 `checkout-screen.test.tsx` 한 건이다. 모두 batch 3 행이 적은 목록 안에 있다. 출력이 잘려 나머지 번호는 이번 실행에서 하나씩 확인하지 못했다. 실패 건수 29건은 batch 3 행의 기록(widget 13 + 통합 16)과 같다. base `a05dd6f` 에서 같은 TC 가 실패했는지는 base 를 체크아웃하는 명령이 허용 목록에 없어 직접 확인하지 못했다. 근거는 둘이다.

- `git diff --name-only a05dd6f HEAD` 의 열 개 파일은 모두 약관 파일과 이 구현 문서다. 실패 메시지가 가리키는 모듈(결제 화면 문구·계약 내용 화면 문구·열어보기 안내 문구·환불 기간 판정·궁합 유료 항목 이름표)은 이 PR 이 건드린 파일 목록에 없다.
- 실패 메시지가 이 PR 밖 스텁의 빈 값이나 미구현 판정을 가리킨다: `OPEN_STEP_CHECKOUT_MESSAGES_KO` 다섯 칸이 빈 문자열이고 `OPEN_STEP_CONTRACT_MESSAGES_KO.deliveryMethod` 와 `OPEN_STEP_MESSAGES_KO.anyoneOpensNotice` 도 빈 문자열이며 환불 기간 판정은 `rejected` 를 내고 궁합 유료 항목 이름표 `strength` 칸도 비어 있다.

**7. 남긴 가정**

- B5-1: 「V7 사전표」 는 계획 단계 기록이라 고치지 않았다. 갱신한 표는 이 소절 5번에 있다. Notes 본문 수정 금지 쪽으로 읽었다.
- B5-2: 판정 요약 7번의 「`previous` 때문에만 red」 는 위 6번의 일대일 대응으로 확인했다. 다만 `timingSentenceFailures` 줄(TC-062 132행·TC-063 98행)은 두 TC 가 앞 줄에서 멈춰서 이번 실행에서도 닿지 못했다. 그 줄의 통과 여부는 batch 4 시험이 대신 보인 것까지가 근거다.
- B5-3: V5 건수는 사전 JSON 만 센 값이다. 렌더된 페이지의 다른 요소는 사람이 브라우저 찾기로 확인한다.
- B5-4: V3 와 V6 가 미충족이라 SKILL 노출 게이트에 따라 `verification_failed` 로 반환한다. 두 건은 새 결함이 아니라 판정 요약 6·7번이 예측한 상류 대기(확인 요청 1·8)다. 배정받은 V4·V5(static)·V7 과 래퍼는 통과했다.
