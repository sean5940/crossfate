<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-12
last-reviewed: 2026-10-22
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
  - .planning/epics/open-to-unlock/deploy-checklist.md
supersedes: null
superseded-by: null
---

# Impl: TASK-7 환불 정책·이용약관 지금 판 본문의 결제 기준 문장 넷과 새 절 문장 2 를 열어보기·날 단위 기준으로 갈고(법 조항 괄호는 고친 문장 안) 「이전 판」 접힘에 Key 를 달아 약관 파일만 따로 낼 수 있게 한다

이 문서는 2026-10-22 재계획 판이다. 2026-10-21 판 시도(`origin/feat/open-to-unlock-TASK-7-r3`, PR #84)의 코드를 가져와 이 판 명세(법 조항 괄호를 확정 문장 안에 넣기, Q-open-to-unlock-33)대로 고쳤다. r3 는 base(`e549da4`) 이후 epic root 에서 바뀌지 않은 약관 파일 14개만 바꿨으므로 그 내용을 그대로 옮겨도 이 판 base 와 충돌하지 않는다. 지난 판 문서의 긴 계획 표는 이 판에 다시 적지 않고 지금 판정할 것과 자가검증 기록만 남긴다.

## 판정 요약

- 만드는 것: 환불 정책(`/legal/refund`)과 이용약관(`/legal/terms`) 지금 판 본문의 결제 기준 문장 네 자리를 UXDR-0004 고친 문장으로 간다. 환불 정책 「청약철회가 제한되는 경우」 문장은 법 조항 괄호를 마침표 앞에 담아 "…제한됩니다(전자상거래법 제17조 제2항 제5호)." 로 끝나고 화면에 마침표가 한 번만 찍힌다. 새 절 문장 1·2 를 UXDR-0002 문구로 바꾼다. 「이전 판」 접힘에 `data-ux-key` 둘을 단다. `currentVersionBodyText` 몸체를 채운다. 약관 파일이 열어보기 모듈에 기대지 않게 한다.
- 지금 판정할 것:
  1. **다른 나라 약관 판은 고치지 않는다(task 2절·UXDR-0004 2절과 다르게 간다).** task 2절은 다른 국가·언어 약관 파일의 지금 판에 같은 뜻 문장이 있으면 번역해 고치라고 한다. r3 의 마지막 커밋 `4c25801` 이 사용자 결정(2026-10-21, 커밋 본문)으로 그 번역 9개 파일을 되돌렸다. 프로젝트 ADR-0004 는 약관을 나라 법에 맞춰 따로 쓰고 번역하지 않는다고 정한다. 다른 판은 모두 draft 라 화면에 나가지 않는다. 이 판은 그 사용자 결정을 따른다. 사람이 task 2절을 따르기로 하면 r3 의 `b3c0b78`·`833ff9d`·`59225f3` 세 커밋이 번역본이다.
  2. **새 절 문장 1 도 바꾼다(task 2절 "제목·문장 1·3 은 그대로" 와 다르게 간다).** brief 5.7 표의 약관 문장 1 에 "단순 변심으로는" 이 들었고 TC-open-to-unlock-027 이 표 글자를 단언한다. 지난 판 문서의 판정 1번과 같다.
  3. **문장 자리 고르기.** `KR.ko.json` 지금 판 문단에서 갈 문장만 `{refundClauseOpenTiming}` 같은 자리 표시로 바꾸고 페이지가 `OpenStepClauseSentence` 로 푼다. 자리 표시가 문단 전체면 `p`, 일부면 `p` 안 `span` 이다. 「청약철회가 제한되는 경우」 첫 문단은 괄호와 끝 마침표까지 통째로 `{refundClauseWithdrawalLimit}` 이 되어 이제 문단 전체(`p`)다. `lib/legal.ts` 의 `fmt` 는 모르는 이름을 글자 그대로 두므로 바꾸지 않는다.
  4. **새 절 자리는 지금 배치(마지막 조항 뒤 「이전 판」 접힘 앞)를 둔다.** 지난 판 문서 판정 5번과 같다. task 변경 목록에 새 절 이동이 없다.
  5. **V6 뿌리 R 은 임시값이다.** 운영에 선 sha 를 남기는 기록이 없다(`deploy-checklist.md` 「운영 배포 기록과 뿌리 R」). `origin/main` 끝 `31a9f70` 을 임시 뿌리로 썼다. 사람이 운영 sha 를 주면 P2' 를 다시 만든다.
- 남은 위험:
  - 인수 시험 지원 파일의 env 시험 둘(`integration_test/acceptance/open-to-unlock/support-ux-copy.test.ts` 「UXDR-0004 다섯 칸…」, `support-ux-registry.test.ts` 「UX Key 상수 48개…」)이 cut base(`origin/feat/open-to-unlock-TASK-0b-r4`)에서 이미 red 다. 지원 상수가 brief 새 판(괄호 든 문장, 접힘 Key 둘로 늘어난 uxkey 50줄)을 아직 따르지 않는다. 이 task 는 인수 시험 파일을 고치지 않는다(TASK-0b 범위). 게이트는 acceptance 를 빼고 돌아 green 이다.
  - V5 의 로컬 `next dev` 화면 캡처는 무인 워커가 찍지 못한다. 검색어별 건수는 렌더 텍스트로 세는 테스트가 대신 받는다.
  - P2' 에서 R 의 기존 `legal.test.ts:64` 가 옛 기대값(자리 표시는 email·prices 뿐)으로 깨진다. 상류 확인 요청 10 의 근거로 적는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 다른 나라 약관 판을 번역해 고칠지(task 2절) 고치지 않을지(사용자 결정 2026-10-21·ADR-0004) | 사람(약관 판단) | 지금은 고치지 않는다. 번역하기로 하면 r3 의 세 커밋을 가져온다 |
| 뿌리 R(운영에 선 main 커밋) | 사람(운영자) | 운영 sha 와 출처를 받아 P2' 를 다시 만든다 |
| 상류 확인 요청 10: P2 로컬 게이트에서 R 의 옛 약관 테스트가 깨진다 | 상류 | 깨지는 파일·줄을 PR 본문에 적었다. 처리 방법은 정하지 않는다 |
| 인수 시험 지원 상수 둘이 brief 새 판과 어긋남 | TASK-0b | 지원 상수를 brief 새 판으로 고친다 |

**UX 요지 대조** (brief 5.3·5.7·5.9 대 이 구현)

| 항목 | 명세 원문 | 이 구현 | 판정 |
|---|---|---|---|
| 고친 기존 조항 | 5.9 표 네 자리와 괄호 줄(436행) | 사전 다섯 칸이 표 글자 그대로. 괄호는 확정 문장 안 | 일치 |
| 새 절 문장 1·2 | 5.7 표 | 표 글자 그대로 | task 2절과 다름. 2번 |
| 「이전 판」 접힘 | 5.9 434행: Key 둘만 단다 | `details`·`summary` 에 속성만 더함 | 일치 |
| 새 절은 환불 정책에만 | 5.9 430행 | 이용약관은 문장 Key 둘만 | 일치 |
| 다른 언어 약관 | 5.9 437행: 같은 뜻으로 옮긴다 | 옮기지 않음 | 어긋남. 1번 |
| 읽기 순서 | 5.3 default | 새 절은 마지막 조항 뒤 | 4번 |

## 1. 가정·전제

- A1: 약관 판은 `KR.ko` 하나만 live 다(`apps/web/lib/legal.ts` `EDITIONS`). 다른 판은 draft 라 화면에 나가지 않는다.
- A2: 이전 판(`previous`) 글은 고치지 않는다. 이전 판 문단에는 자리 표시도 넣지 않는다.
- A3: 비인수 테스트는 `apps/web/lib/__tests__/` 에 둔다. 약관 배포 가지에는 테스트 파일이 가지 않으므로 인수 시험 지원 모듈에서 상수를 가져오지 않고 값을 옮겨 적는다.

## 2. 영향 파일

| 파일 | 변경 |
|---|---|
| `apps/web/i18n/legal/open-step-legal.json` | 새 파일. 고친 문장 넷과 환불 기간 구절(ko) |
| `apps/web/i18n/legal/open-step-terms.json` | 새 절 문장 1·2 |
| `apps/web/i18n/legal/KR.ko.json` | 지금 판 문단 넷의 갈 문장 자리를 자리 표시로 |
| `apps/web/components/open-step/legal-clause-messages.ts` | 스텁 몸체를 사전 읽기로 |
| `apps/web/components/open-step/OpenStepClauseSentence.tsx` | 스텁 몸체를 span·p 렌더로 |
| `apps/web/components/open-step/OpenStepTermsSection.tsx` | `./ux-key` import 를 파일 안 상수로 |
| `apps/web/components/open-step/refund-policy-page.tsx` | `currentVersionBodyText` 몸체 |
| `apps/web/components/PreviousVersions.tsx` | `details`·`summary` 에 Key |
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | 문단을 `renderParagraph` 로 그림 |
| `apps/web/lib/__tests__/legal.test.ts` | 지금 판에만 고친 문장 자리 표시 허용 |
| `apps/web/lib/__tests__/legalPageRefundSection.test.ts` | 옛 문장 기대를 고친 문장으로, 괄호 자리 단언 |
| `apps/web/lib/__tests__/previousVersions.test.ts` | 접힘 Key 케이스 |
| `apps/web/lib/__tests__/legalPageClauseSentences.test.ts` | 새 파일. base 대비 회귀·검색어 건수·괄호 자리 |

## 3. Commit 로드맵

| 순서 | 커밋 | 파일 |
|---|---|---|
| 1 | 사전과 메시지 모듈 | `open-step-legal.json`, `legal-clause-messages.ts`, `open-step-terms.json` |
| 2 | 표시 컴포넌트 | `OpenStepClauseSentence.tsx`, `OpenStepTermsSection.tsx` |
| 3 | 페이지·본문·접힘 Key 와 기존 테스트 기대값 | `page.tsx`, `KR.ko.json`, `PreviousVersions.tsx`, `refund-policy-page.tsx`, 기존 테스트 셋 |
| 4 | 회귀 테스트 | `legalPageClauseSentences.test.ts` |
| 5 | 이 문서 | `impl/TASK-7.md` |

3번은 접힘 Key 를 달면 `legalPageRefundSection.test.ts` 의 "이용약관에 `ux.open_to_unlock.03` 이 없다" 기대가 깨져 한 커밋에 둔다.

## 4. 검증 매핑

| V | 확인 |
|---|---|
| V1 | `corepack pnpm test test/acceptance integration_test/acceptance` 의 TC-027·061 |
| V2 | 같은 명령의 TC-060 |
| V3 | 같은 명령의 TC-062·063 |
| V4 | `legalPageClauseSentences.test.ts`, `legalPageRefundSection.test.ts`, `legal.test.ts`, `previousVersions.test.ts` |
| V5 | 검색어 건수 테스트(렌더 텍스트). 로컬 캡처는 사람 |
| V6 | P2' 시험 가지(밀어 올리지 않음) |
| V7 | `rg` 두 검색과 게이트 래퍼 |

## 5. 리스크·트레이드오프

- 자리 표시 규약은 사전 문단 안에 이름을 두는 방식이라 사전 문단이 바뀌면 이름이 따라가야 한다. `legal.test.ts` 가 지금 판에 허용된 이름 밖의 자리 표시를 막는다.
- graphify skip 사유: graphify MCP 가 이 세션에서 연결되지 않았다. 바꾼 export 는 없고(스텁 시그니처 그대로) 새 호출처는 `page.tsx` 하나다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · widget test/acceptance/open-to-unlock/terms-section.test.tsx (TC-027), test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx (TC-061: 다섯 칸 일치, `refundClauseWithdrawalLimit` 괄호 끝 꼴, 여덟 렌더). V2 충족 · widget test/acceptance/open-to-unlock/refund-policy-page.test.tsx (TC-060). V3 충족 · widget refund-policy-page.test.tsx (TC-062 괄호 판정 포함), test/acceptance/open-to-unlock/terms-page.test.tsx (TC-063). V4 충족 · integration apps/web/lib/__tests__/legalPageClauseSentences.test.ts·legalPageRefundSection.test.ts·legal.test.ts·previousVersions.test.ts. V7 충족 · static `gate_verify.sh --base origin/feat/open-to-unlock-TASK-0b-r4` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5`. 인수 명령 전체는 env 시험 둘(지원 상수 대 brief, TASK-0b 범위)만 red | skip: graphify MCP 연결 실패. export 이름·시그니처 변경 없음, 새 앱 호출처는 `page.tsx` 하나 | 안 돌림 — 이 판의 새 판정은 사전 값 하나(괄호 위치)와 문단 자리 표시 하나다. 옛 꼴(괄호를 문장 뒤에 따로 둠)을 이 판에서 되돌려 red 를 다시 보지는 않았다 | 테스트: apps/web/lib/__tests__/legalPageClauseSentences.test.ts ← V4·V5 — 케이스 14개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 14<br>테스트: apps/web/lib/__tests__/legalPageRefundSection.test.ts ← V3·V4 — 손댄 케이스 5개(고친 것 1·더한 것 2·쪼갠 것 2)<br>테스트: apps/web/lib/__tests__/legal.test.ts ← V4 — 기존 케이스 1개의 기대값만 넓힘<br>테스트: apps/web/lib/__tests__/previousVersions.test.ts ← V2 — 케이스 1개 / 화면 동작 1<br>테스트 이름: 제목 대조, 「원문 그대로」 가 거짓이 된 제목 하나를 「고친 문장은 사전에서 풀어 넣는다」 로 고침<br>케이스 판단: 시나리오 수 = 케이스 수<br>주석 문체: 직역·의인화·자리 0건 |

검색어별 건수(`ko` 렌더. 지금 판 본문은 `<details` 앞, 접힘은 `<details…</details>`. 앞 다섯 열은 옛 문장 [0]~[4]):

| 페이지 | 구간 | [0] | [1] | [2] | [3] | [4] | "결제가 끝나" | "결제와 동시에" | "168" |
|---|---|---|---|---|---|---|---|---|---|
| refund | 지금 판 본문 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| refund | 이전 판 접힘 | 1 | 1 | 1 | 0 | 0 | 3 | 0 | 0 |
| terms | 지금 판 본문 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| terms | 이전 판 접힘 | 0 | 0 | 0 | 1 | 1 | 1 | 1 | 0 |

환불 정책 지금 판 본문의 "전자상거래법 제17조 제2항 제5호" 는 1건이다.

V6 P2' 기록:

- R `31a9f7060f6f86eae133bf06114e01a5772260df`(`origin/main` 끝, 2026-10-22 fetch). 출처: 임시, 운영 sha 아님.
- P2' 는 로컬 가지 `p2-open-to-unlock-TASK-7-r4` 의 커밋 셋 `97b8c0f`·`b0a0569`·`d791725`. 경로 가져오기(`git checkout <ref> --`)와 크기 초과 커밋이 무인 권한에서 막혀 PR HEAD 의 약관 파일 내용을 그대로 써 넣고 커밋 셋으로 나눴다. `git diff --stat d791725 feat/open-to-unlock-TASK-7-r4 -- <약관 파일>` 빈 출력.
- `git merge-base --is-ancestor R d791725` 종료 코드 0. `git diff --name-only R d791725` 는 약관 파일 10개뿐.
- `apps/web/messages` 는 R 에 없다. 사전 키 갈기는 해당 없음.
- 다섯 명령: install 0, test 1(`apps/web/lib/__tests__/legal.test.ts:64` 「KR.ko 는 약관 화면이 기대하는 모양이다」 — 자리 표시는 email·prices 뿐이라는 옛 기대), typecheck 0, lint 0, build 0. 그 파일만 `--exclude` 에 더한 test 는 0(57파일 689건).

## N. Notes

- PR 본문에 적을 약관 파일 목록은 체크리스트 「약관 파일 목록」 과 같다. `apps/web/lib/legal.ts` 는 바꾸지 않아 빠진다.
