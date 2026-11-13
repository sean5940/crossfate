<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-29
last-reviewed: 2026-10-29
status: done
epic-key: global-launch
task-id: TASK-8
deps: [TASK-0m, TASK-4, TASK-6]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-global-launch-015, REQ-global-launch-017, UX-global-launch-05]
tested-by: [TC-global-launch-027, TC-global-launch-029, TC-global-launch-046]
decided-by: [ADR-0014, UXDR-0013]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-6.md
  - .planning/epics/global-launch/context/TASK-0a.md
  - .planning/epics/global-launch/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-global-launch-TASK-8-9b0405d17181
---

# TASK-8: 영어 화면의 약관 세 페이지가 접속 나라와 상관없이 공통 영어 판 GLOBAL.en 하나를 읽고 환불 정책에 국내와 같은 기준과 결제 통화 그대로 환불 문장을 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0014 2절 「공통 영어 약관 판」·「공통 영어 판 페이지 마크업」·「결제 화면 약관 링크」(`legalHref`)와 6절 `editions.ts`·`GLOBAL.en.json`·`global-en-clauses.json`·`common-english-legal.ts`·`OpenStepTermsSection` `children`·`CommonEnglishLegalParts.tsx`(원문 `context/TASK-6.md`), UX-global-launch-05(brief.md 5.5). REQ-global-launch-015·017.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: `/en/legal/<slug>` 세 페이지가 US·SG·JP·KR 어디서나 글자 하나 다르지 않은 영어 본문이고, 환불 정책 절 끝에 결제 통화 그대로 환불 문장이, 이용약관 끝에 준거법 문장이 있으며, 환불 정책 문의 방법 문장에 `getRefundContact()` 값이 그대로 든다. 로케일 ko 의 판 고르기는 이 에픽 전 그대로다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/i18n/legal/editions.ts`: `COMMON_ENGLISH_LEGAL_EDITION`, `pickLegalEdition`(ko 는 지금 `apps/web/lib/legal.ts` 의 `editionFor` 판 고르기를 이 함수로 옮기되 결과는 같다), `legalHref`, `PRIVACY_SLUG`(TASK-0a 대응표 값).
  - `apps/web/i18n/legal/GLOBAL.en.json`: `KR.ko.json` 과 같은 꼴의 문서 셋 배열. 지금 한국어 판 조항의 영어 판이고 한글이 없다. 환불 정책 문의 방법 문장에 `getRefundContact()` 값. 분쟁 관할 조항은 한국어 판에 있으면 옮기고 없으면 더하지 않는다(ADR-0014 N절).
  - `apps/web/i18n/legal/global-en-clauses.json` 과 `apps/web/components/global-launch/common-english-legal.ts`(엄격히 같은 값, UX-global-launch-05 3절 표).
  - `apps/web/components/open-step/OpenStepTermsSection.tsx`: 선택 prop `children`(`clause_toc_preview` 뒤, section 안 끝). `apps/web/components/global-launch/CommonEnglishLegalParts.tsx`.
  - 약관 페이지 `apps/web/app/[locale]/legal/[slug]/page.tsx`: 로케일 en 이면 접속 나라를 보지 않고 `GLOBAL.en`, 지금 판 본문 컨테이너에 `ux.global_launch.05.legal_body`, 환불 정책에 영어 `OpenStepTermsSection` + `RefundSameCurrencySentence`, 이용약관 끝에 `GoverningLawClause`.
  - 시험 진입점 `localePageElement` 의 `terms`·`privacy`·`refund` 갈래.
- 명시적 제외 (non-goals): `KR.ko.json`·`open-step-terms.json`·`open-step-legal.json`·`getOpenStepTermsMessages` 와 다른 `<국가>.<언어>.json` 판(ADR-0003, 지우지 않는다), 결제 화면 링크 자리 렌더(TASK-10 이 `legalHref` 를 쓴다), 법률 검토(운영자, TASK-11 체크리스트).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): KR.ko 판 약관·환불 정책 렌더와 open-to-unlock 약관 TC(027·060~063 등), `apps/web/lib/__tests__/legalPageEdition.test.ts`·`legalPageRefundSection.test.ts`, 「이전 판」 접힘.

## 3. 의존성

- 선행 task: TASK-0m, TASK-4(`refund-contact.ts` 의 `getRefundContact` 값이 `GLOBAL.en.json` 에 든다), TASK-6(`AppLocale`·로케일 en 라우트)
- 외부 자원·결정: 준거법 문장은 UXDR-0013 초안이고 운영자가 TASK-11 체크리스트에서 확인한다(A-global-launch-05).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(027|029|046)"` 이 통과한다(세 페이지 × 네 나라 `legal_body` HTML 같음·한글 0, `pickLegalEdition` 여섯 값 `'GLOBAL.en'`, `GLOBAL.en.json` 문자열 한글 0, `global-en-clauses.json` 과 상수 같음, 열어보기 시작·환불 기간·결제 통화 문장과 문서 순서, 두 판 본문에 문의처 값). TC-046 은 TASK-4 의 결제 미확인 단언까지 이 PR 에서 모두 green 이다.
- [ ] V2 [static]: `git diff origin/epic/global-launch...HEAD -- apps/web/i18n/legal/KR.ko.json apps/web/i18n/legal/open-step-terms.json apps/web/i18n/legal/open-step-legal.json` 이 비어 있고 다른 `<국가>.<언어>.json` 판 파일도 diff 에 없다. 로케일 ko 의 `pickLegalEdition` 결과가 지금 `editionFor` 와 같은지 보는 단위 테스트가 CIC-0001 테스트 명령에서 통과한다.
- [ ] V3 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령에서 base 에서 통과하던 테스트(open-to-unlock 약관 TC 포함)가 하나도 실패하지 않는다.

## N. Notes

- 공통 영어 판은 처음 내는 판이라 「이전 판」 접힘이 없다(UX-global-launch-05 default).
- 개인정보처리방침에 접속 나라 처리 항목을 새로 더하지 않는다(ADR-0014 N절). 운영자가 약관 확인 때 함께 본다.

### blocked 사유 (2026-10-29)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #235 · head caf9f73 · tests: {"assigned": ["TC-global-launch-027", "TC-global-launch-029", "TC-global-launch-046"], "counts": {"TC-global-launch-001": {"run": 1, "skipped": 0}, "TC-global-launch-004": {"run": 1, "skipped": 0}, "TC-global-launch-005": {"run": 1, "skipped": 0}, "TC-global-launch-011": {"run": 1, "skipped": 0}, "TC-global-launch-013": {"run": 1, "skipped": 0}, "TC-global-launch-014": {"run": 1, "skipped": 0}, "T… · 검증: sdlc_task_verify (2026-10-29)

### blocked 사유 (2026-10-29)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #235 · head a98ad3e · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "a6cbef39d492d607214aa62e02dc136b5bc76e6a3ea6bf39569c3d1dafef8214", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "medium", "runtime": "claude", "slots": ["review/build/s1", "refute/build/28a9419e1ade"], "survivors": ["TASK-global-launch-8|build-engineer… · 검증: sdlc_task_verify (2026-10-29)

### blocked 사유 (2026-10-29)

멈춘 이유: 검증 행이 있는 앞선 task 의 TC 가 이 PR 에서 red 다(래칫) (`regression`)
재개 조건: 깨뜨린 TC 를 green 으로 돌린 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #235 · head 3778f6d · tests: {"assigned": ["TC-global-launch-027", "TC-global-launch-029", "TC-global-launch-046"], "counts": {"TC-global-launch-001": {"run": 1, "skipped": 0}, "TC-global-launch-004": {"run": 1, "skipped": 0}, "TC-global-launch-005": {"run": 1, "skipped": 0}, "TC-global-launch-011": {"run": 1, "skipped": 0}, "TC-global-launch-013": {"run": 1, "skipped": 0}, "TC-global-launch-014": {"run": 1, "skipped": 0}, "T… · 검증: sdlc_task_verify (2026-10-29)
