<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-12
last-reviewed: 2026-11-12
status: done
epic-key: epic-20261104
task-id: TASK-1
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261104-010, REQ-epic-20261104-011, REQ-epic-20261104-014, REQ-epic-20261104-015, REQ-epic-20261104-016, REQ-epic-20261104-017, REQ-epic-20261104-018, REQ-epic-20261104-019, REQ-epic-20261104-039, UX-epic-20261104-04, UX-epic-20261104-05]
tested-by: [TC-epic-20261104-012, TC-epic-20261104-015, TC-epic-20261104-016, TC-epic-20261104-017, TC-epic-20261104-018, TC-epic-20261104-019, TC-epic-20261104-020, TC-epic-20261104-021]
decided-by: [ADR-0029, ADR-0030, UXDR-0023]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-1.md
  - .planning/epics/epic-20261104/context/TASK-0a.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-1-70730799c9ab-r2
---

# TASK-1: 결제 진입 부품(주소·안내 카드·고정 구매 막대)과 상품별 결제 화면 한 덩어리, 법 고지 해요체 문구 판 표와 동의 판 읽기, 영수증 청약철회 칸을 만든다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0029 2.3(진입 부품)·2.4·2.5·2.6, UXDR-0023, 화면 명세 UX-epic-20261104-04·05(원문 사본 `context/TASK-1.md` 2~5절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: luck-deep·match-deep 결제 화면이 상품 정보 → 미리보기 → 접힘 → 환불 링크 → 구매자 칸 → 제한 사실 → 동의 칸 → 결제 버튼 한 덩어리로 열린다. 법 고지 문장은 `liveAt` 시각에 해요체 새 판으로 넘어가고 동의 기록은 칸을 더하지 않고 체크 시각으로 판을 가른다. 영수증 청약철회 칸에 옛 문구가 없다. 결과·궁합 화면이 쓸 결제 주소 함수·안내 카드·고정 구매 막대 부품이 서 있다(배치는 TASK-5).

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/premium/{checkout-path.ts,PurchaseGuideCard.tsx,StickyBuyBar.tsx}`, `apps/web/components/result-layout/luck-deep-checkout-target.ts`, `apps/web/i18n/epic-20261104-checkout.json`(guideCard·checkout.loading 값, ko·en).
  - `apps/web/components/checkout/CheckoutScreen.tsx`, `apps/web/components/open-step/{CheckoutOpenStepBlock.tsx,legal-editions.ts,notice-style.ts}`, `apps/web/app/[locale]/result/[id]/checkout/page.tsx`·`apps/web/app/[locale]/match/[id]/checkout/page.tsx`(두 route 가 `CheckoutScreen` 을 그린다. 지금 결제 화면이 쓰는 폼·구매자 칸·상태 표시를 `buyerFields`·`statusSlot` 으로 넘긴다).
  - `apps/web/lib/receipt.ts`, `apps/web/components/premium/PurchaseReceipt.tsx`, `apps/web/components/receipt/receipt-element.ts`, 영수증 다른 언어 판 `ui.paywall.withdrawalNote`(값은 `context/TASK-1.md` 5절 S4a 결정).
  - 시험 도움 `apps/web/test-support/epic-20261104/checkout.ts`(`checkoutPageElement`). `submitCheckoutForTest`·`seedPurchaseForTest`·`readConsentCheckedAtForTest` 는 TASK-0a 가 둔 것을 쓰고, 결제 폼 자리를 옮기며 경로가 바뀌면 같은 PR 에서 맞춘다.
  - `LEGAL_NOTICE_PAIRS_KO` 의 `keep`(TASK-0a 대응표 후보에서 두 글에 글자 그대로 있는 것만), `CHECKOUT_LEGAL_MESSAGES_HAEYO_KO`(화면 명세 3절 글자 그대로. match-deep 누구나 열기 문장은 지금 match-deep 문장의 끝맺음만 바꾼다), `RECEIPT_WITHDRAWAL_KO`·`RECEIPT_DELIVERY_METHOD_KO`, `getCheckoutLegalMessages`·`checkoutLegalEditionAt`·`consentEditionAt`·`endsWithHaeyo`.
  - 같은 PR 에서 고칠 비인수 시험: 띠 줄 클래스 단언과 띠 대비 시험(`notice-contrast.test.ts` 류, 접힘 밖 `restriction_sentence` 하나로 좁힘), 결제 화면 마크업·문장을 글자로 단언하는 `apps/web/**/__tests__` 의 시험(운영 상수 import·`now` 인자 꼴로).
- 명시적 제외 (non-goals): QA 소유 인수 시험 디렉터리의 파일 고치기(TASK-0b·0p·0q 몫), 결과·궁합 화면에서 지금 결제 구획을 걷고 카드·막대를 놓는 일, `ReportArea` 사이 요소 걷기, `LuckDeepEntry` 연결(TASK-5), 불러오는 중 `loading.tsx`(TASK-6), 기존 문구 키 값의 해요체 고침(TASK-4), 지금 판 법 고지 문장(`open-step-checkout.json` 의 지금 값은 `open-to-unlock` 판이라 바꾸지 않는다), 결제 대행 호출 매개변수·가격·동의 기록 저장 형식, `HAEYO_EDITION_LIVE_AT` 값(배포 PR 이 정한다), `package.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `unlockReport`·`payWithConsentChecked`·`openCheckoutWithTracking` 동작(TC-020·021 이 `baseline: green`), 동의 체크 시각 기록 경로, 판매가 꺼진 판에서 결제 주소를 직접 열 때의 결제 불가 동작, 그룹 결제 화면(`group/[id]/checkout`, 이 에픽 밖).

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지)
- 외부 자원·결정: 없음. `HAEYO_EDITION_LIVE_AT` 은 TASK-0a 자리값을 그대로 두고 시험은 `now` 인자로 판을 고른다.

## 4. 검증 기준

- [ ] V1 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).
- [ ] V2 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/task1-checkout` 에서 TC-epic-20261104-015·016·017·018·019 가 통과한다(결제 화면 한 덩어리 순서와 접힘 밖 표시, 환불 링크 하나·상자 안 상자 없음, 법 고지 뜻 대조와 해요체, 영수증 청약철회 칸, 동의 판 읽기).
- [ ] V3 [widget]: `corepack pnpm test test/acceptance/epic-20261104/task1-sticky-buy-bar` 에서 TC-epic-20261104-012 가 통과한다(고정 구매 막대 노출·숨김·링크 이동만).
- [ ] V4 [golden]: `corepack pnpm test test/acceptance/epic-20261104/task1-checkout-golden` 에서 TC-epic-20261104-020·021 이 통과한다(결제 대행 요청 매개변수와 동의 미체크·실패 표시가 골든과 같다, `baseline: green` 보존).
- [ ] V5 [static]: `rg -n "취소·환불 정책" apps/web/components/checkout apps/web/components/open-step apps/web/app/\[locale\]/result/\[id\]/checkout apps/web/app/\[locale\]/match/\[id\]/checkout` 가 0줄이고, `rg -n "border-l-4|border-l-\[4px\]" apps/web/components/open-step/notice-style.ts` 가 0줄이다. `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 시험 파일 이름(`task1-…`)은 TASK-0b 가 이 task 의 TC 만 담아 만든다. 파일 머리 문구 단언은 `assertGuideCardCopy`·`assertLegalCopy`(이 task 가 채우는 상수)만 부른다(INDEX 3절).
- `notice-style.ts` 의 줄 클래스 이름은 위 V5 의 정규식이 가정이다. 실제 클래스가 다르면 그 클래스 이름으로 같은 확인을 하고 PR 본문에 적는다.
- 남은 위험: 결과 화면의 지금 결제 구획이 이 task 가 만든 결제 화면과 함께 남아 있는 사이(TASK-5 머지 전)에는 결제 진입이 둘이다. epic root 안의 중간 상태이고 운영 배포는 이 에픽 전체 한 번이다(ADR-0030).
- device_manual TC-epic-20261104-047(대비)은 결제 화면 두 판을 포함해 S5 에서 사람이 잰다. 이 task V 가 아니다.

### blocked 사유 (2026-11-13)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: 워커 마커 BLOCK_REASON=needs_test_fix · 워커가 적은 이유: 구현과 이 task 인수 시험은 끝났고 앞 에픽 QA 소유 시험 셋이 바뀐 동작의 옛 기대값이라 시험 수정이 필요하다 · 세션 f92a7a78-bb67-4bf7-b8e6-2713d77c5a62 · 기록: ultra_run_one (2026-11-13)

### 시험 수정 요청 (2026-11-13)

QA 시험 수정 task TASK-8 를 만들었다. 대상: `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts`, `test/acceptance/seo-geo-aeo/golden-private.test.ts`, `test/acceptance/open-to-unlock/contract-screen.test.tsx`. 그 PR 은 이 task PR 가지 `feat/epic-20261104-TASK-1` 로 올라간다. 머지되면 하네스가 이 task 를 in_progress 로 돌리고 고아 복구가 다시 검증한다.

### 시험 수정 머지 (2026-11-13, TASK-8)

QA 시험 수정 task TASK-8 PR #480 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.

### base 충돌 되돌림 (2026-11-13)

무슨 일: 워커 뒤 검증 에서 PR 가지가 epic root 와 충돌했다. 막지 않고 task 를 todo 로 되돌렸다
다음: 다음 워커 기동 때 하네스가 병합 중 worktree 를 준비하고 그 task 를 집은 워커가 충돌을 푼다
근거: PR #477 · head 2af71bd · base epic/epic-20261104 · 검증: sdlc_task_verify (2026-11-13)

### blocked 사유 (2026-11-13)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #477 · head ad06ec1 · scope: {"git_only": [], "own": [".planning/epics/epic-20261104/impl/TASK-1.md", ".planning/epics/epic-20261104/impl/TASK-8.md", "test/acceptance/open-to-unlock/contract-screen.test.tsx", "test/acceptance/result-expectation-gap/__golden__/paid-slot.locked.ko.html", "test/acceptance/result-expectation-gap/__golden__/paid-slot.opened.ko.html"], "partial": false, "paths": 49, "role": "engineer", "violations"… · 검증: sdlc_task_verify (2026-11-13)

### 시험 수정 머지 (2026-11-13, TASK-10)

QA 시험 수정 task TASK-10 PR #490 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.

### base 충돌 되돌림 (2026-11-13)

무슨 일: 워커 뒤 검증 에서 PR 가지가 epic root 와 충돌했다. 막지 않고 task 를 todo 로 되돌렸다
다음: 다음 워커 기동 때 하네스가 병합 중 worktree 를 준비하고 그 task 를 집은 워커가 충돌을 푼다
근거: PR #477 · head ecfa68d · base epic/epic-20261104 · 검증: sdlc_task_verify (2026-11-13)

### blocked 사유 (2026-11-13)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: PR #477 이 epic root(TASK-3-r2 #484·TASK-9 #486)와 CONFLICTING 인데 하네스가 병합 중 worktree 를 준비하지 않았고 워커는 git merge 권한이 없음. 양쪽이 함께 바꾼 파일은 QA 소유 골든 test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html · 세션 87077a21-e590-4281-b598-2430cee052b0 · 기록: ultra_run_one (2026-11-13)

### blocked 사유 (2026-11-13)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: 워커 마커 BLOCK_REASON=needs_test_fix · 워커가 적은 이유: 구현과 게이트는 green 이고 비공개 결과 골든 하나만 이 가지 렌더로 다시 뽑으면 된다(PR https://github.com/sean5940/crossfate/pull/477) · 세션 38c9cec2-0945-4e23-8b99-d08ca0576733 · 기록: ultra_run_one (2026-11-13)

### 시험 수정 머지 (2026-11-13, TASK-14)

QA 시험 수정 task TASK-14 PR #496 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.

### S5 되돌림 1회차 (2026-11-14)

다시 연 이유: S5 가 이 task 의 TC 로 결함을 재현했다. L0 가 done 에서 todo 로 다시 열었다
고칠 결함: S5 기기 서명 fail: TC-epic-20261104-003 (SGN-epic-20261104-01), S5 기기 서명 fail: TC-epic-20261104-034 (SGN-epic-20261104-02), S5 기기 서명 fail: TC-epic-20261104-038 (SGN-epic-20261104-03)
고칠 것: 실패 TC TC-epic-20261104-003, TC-epic-20261104-034, TC-epic-20261104-038 가 통과하도록 구현을 고친다. 인수 테스트와 테스트 실행 환경은 잠금 대상이라 고치지 않는다
근거: 상태 디렉토리 `stages/<epic>/S5.back-edge.json` · sha256 앞 12자 c3ec5421f1c2

### blocked 사유 (2026-11-14)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: PR #509 · head 468a631 · tests: {"ratchet_red": ["TC-epic-20261104-043", "TC-epic-20261104-046"], "ratchet_red_files": ["integration_test/acceptance/epic-20261104/task6-loading.test.ts", "test/acceptance/epic-20261104/task6-events.test.tsx"]} · {"assigned": ["TC-epic-20261104-012", "TC-epic-20261104-015", "TC-epic-20261104-016", "TC-epic-20261104-017", "TC-epic-20261104-018", "TC-epic-20261104-019", "TC-epic-20261104-020", "TC-epic-20261104-021"], "counts": {"TC-epic-20261104-012": {"run": 2, "skipped": 0}, "TC-epic-20261104-015": {"run": 4, "skipped": 0}, "TC-epic-20261104-016": {"run": 4, "skipped": 0}, "TC-epic-20261104-017": {"run": … · 검증: sdlc_task_verify (2026-11-14)

### 시험 수정 요청 (2026-11-14)

QA 시험 수정 task TASK-19 를 만들었다. 대상: `integration_test/acceptance/epic-20261104/task6-loading.test.ts`, `test/acceptance/epic-20261104/task6-events.test.tsx`. 그 PR 은 이 task PR 가지 `feat/epic-20261104-TASK-1-r2` 로 올라간다. 머지되면 하네스가 이 task 를 in_progress 로 돌리고 고아 복구가 다시 검증한다.

### S5 되돌림 2회차 (2026-11-14)

다시 연 이유: S5 가 이 task 의 TC 로 결함을 재현했다. L0 가 done 에서 todo 로 다시 열었다
고칠 결함: S5 기기 서명 fail: TC-epic-20261104-034 (SGN-epic-20261104-06), S5 기기 서명 fail: TC-epic-20261104-047 (SGN-epic-20261104-08)
고칠 것: 실패 TC TC-epic-20261104-034, TC-epic-20261104-047 가 통과하도록 구현을 고친다. 인수 테스트와 테스트 실행 환경은 잠금 대상이라 고치지 않는다
근거: 상태 디렉토리 `stages/<epic>/S5.back-edge.json` · sha256 앞 12자 14f1eb436ce3

### blocked 사유 (2026-11-14)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: PR #520 · head caa6f08 · tests: {"ratchet_red": ["TC-epic-20261104-005", "TC-epic-20261104-026"], "ratchet_red_files": ["test/acceptance/epic-20261104/task2-forms-golden.test.tsx", "test/acceptance/epic-20261104/task5-result-widget.test.tsx"]} · {"assigned": ["TC-epic-20261104-012", "TC-epic-20261104-015", "TC-epic-20261104-016", "TC-epic-20261104-017", "TC-epic-20261104-018", "TC-epic-20261104-019", "TC-epic-20261104-020", "TC-epic-20261104-021"], "counts": {"TC-epic-20261104-001": {"run": 1, "skipped": 0}, "TC-epic-20261104-002": {"run": 1, "skipped": 0}, "TC-epic-20261104-004": {"run": 1, "skipped": 0}, "TC-epic-20261104-005": {"run": … · 검증: sdlc_task_verify (2026-11-14)

### 시험 수정 머지 (2026-11-14, TASK-20)

QA 시험 수정 task TASK-20 PR #522 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.

### 검토 지적 재작업 (2026-11-14)

무슨 일: 독립 검토의 차단 finding 이 반증에서 살아남았다. 막지 않고 task 를 todo 로 되돌렸다(재작업 1/2회째)
다음: 이 task 를 집은 워커가 열린 PR #520 가지를 이어 받아 아래 지적을 고친 커밋을 push 한다. 지적이 구현 문서·PR 본문의 기록과 실제가 어긋난다는 것이면 기록을 사실대로 고친다. 지적이 틀렸다고 판단하면 코드를 바꾸지 말고 구현 문서 6절에 반박 근거(파일·줄·명령 출력)를 적은 커밋을 push 한다
근거: PR #520 · head f6afef6 · 검증: sdlc_task_verify (2026-11-14)
- F1 · build-engineer-02 · 차단 · 문서결함
  pr.diff:235-320 이 QA 소유 인수 시험 골든 10개를 엔지니어 task 커밋으로 다시 뽑았다(test/acceptance/fortune-calendar/__golden__/{ar,en,id,ja,th,vi,zh-hans,zh-hant}.result.html, result-r-x.closed.html, test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html). impl/TASK-1.md(pr.diff:18)에 「Product pipeline.yaml owns.qa.snapshots(test/acceptance/*/__golden__/**)에 맞고 … 이 PR 에서 -u 로 다시 뽑았다(10곳 갱신)」라고 적었다. 그 근거가 오히려 이 파일들이 QA 소유임을 보여 준다. task 2절 non-goals 는 「QA 소유 인수 시험 디렉터리의 파일 고치기」를 범위 밖으로 둔다. V5 는 「git diff --name-only origin/epic/epic-20261104...HEAD 가 apps/web/** 와 이 task 의 구현 문서 밖의 경로를 내지 않는다」고 요구한다. 같은 impl 문서의 2026-11-13 결정 기록은 같은 종류의 골든 차이를 「엔지니어 가지에서 손으로 합치거나 다시 뽑지 않고」 QA 시험 수정 task(TASK-8·14·20)로 넘겼다. 이번 회차만 그 경로를 따르지 않았다. 골든 내용은 ShareBar 클래스 변경(text-[var(--color-gold-soft)])이 그대로 반영된 것으로 보이므로, 이 변경을 PR 에서 빼고 needs_test_fix 경로로 QA 시험 수정 task 에 맡겨야 한다.

### blocked 사유 (2026-11-14)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: 워커 마커 BLOCK_REASON=needs_test_fix · 워커가 적은 이유: 멈춘 이유: 검토 지적대로 엔지니어가 다시 뽑은 QA 소유 골든을 되돌렸고 S5 대비 수정에 맞춰 그 골든을 다시 뽑는 일은 QA 시험 수정 task 몫이다(PR https://github.com/sean5940/crossfate/pull/520) · 세션 eb3c4983-2ceb-4782-b4d1-0d29e28e893b · 기록: ultra_run_one (2026-11-14)

### 시험 수정 머지 (2026-11-14, TASK-25)

QA 시험 수정 task TASK-25 PR #530 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.
