<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-29
last-reviewed: 2026-10-29
status: done
epic-key: global-launch
task-id: TASK-9
deps: [TASK-0m, TASK-3, TASK-7]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-global-launch-005, REQ-global-launch-010, REQ-global-launch-012, REQ-global-launch-013, REQ-global-launch-020, UX-global-launch-02, UX-global-launch-03]
tested-by: [TC-global-launch-002, TC-global-launch-003, TC-global-launch-023, TC-global-launch-024, TC-global-launch-025, TC-global-launch-034]
decided-by: [ADR-0012, UXDR-0012, UXDR-0013]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-0a.md
  - .planning/epics/global-launch/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-global-launch-TASK-9-432d40000fad
---

# TASK-9: 결과·궁합 페이지의 유료 상품 안내 자리가 판매 제안 하나로 가격 줄·구매 버튼을 보이거나 EU·영국 접속에 결제 불가 안내만 보이고 무료 결과는 나라와 상관없이 같다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0012 2절 「서버 페이지」·「무료 결과」·「안내 자리 OfferArea」·「가격 줄 글」·「UX Key」·「페이지 캐시」와 6절 `ux-key.ts` `offerScreenOf`·`sale-messages.ts`·`OfferArea.tsx`·`SaleUnavailableNotice.tsx`·`resultPageElement`·`matchPageElement`(원문 `context/TASK-0a.md` 2절), UXDR-0012 2절(brief.md 5.7), UX-global-launch-02·03 `default`·`eu`·`eu-ko`(brief.md 5.2·5.3). REQ-global-launch-005(안내 자리 가격)·010·012·013·020.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 해외 판매 접속·한국·나라 모름은 결과·궁합 페이지 안내 자리에 결제 화면과 같은 가격 줄과 구매 버튼을 보고, EU·영국 접속은 상품 이름과 결제 불가 안내만 본다(가격 줄·구매 버튼·결제 화면 링크가 마크업에 없다). 무료 결과·리포트 자리는 접속 나라를 보지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/global-launch/{sale-messages.ts,OfferArea.tsx,SaleUnavailableNotice.tsx}` 와 `ux-key.ts` 의 `offerScreenOf`(`uxKeyGL` 은 TASK-4). `SALE_MESSAGES_EN` 은 UX-global-launch-02·03·04 3절 en 값과 글자 그대로, `SALE_MESSAGES_KO` 의 `unavailableNotice` 는 UX-global-launch-02 3절 (ko) 값이고 상품 이름·구매 버튼은 이 에픽 전 한국어 사전 값. ko·en 사전 `sale.*` 키.
  - 결과·궁합 페이지(`apps/web/app/[locale]/result/[id]/page.tsx`·`match/[id]/page.tsx`): 요청마다 `getSaleContext(locale)` 한 번, `resolveSaleOffer` 결과를 `OfferArea` 에. 한국 접속·나라 모름 ko 는 `formatPriceLine` 이 null 이라 이 에픽 전 한국어 가격 표시를 `legacyKoPrice` 로 넘기고, 이 에픽 전 ko 안내 자리에 가격이 없었으면 넘기지 않는다(UXDR-0012 3절 Negative 둘째 줄). 이 에픽 전 안내 자리 마크업을 `OfferArea` 로 옮긴다.
  - 세 페이지(결과·궁합·결제 화면)에 정적 캐시(ISR·`force-static`·`revalidate`)를 두지 않는다. 결제 화면 쪽 렌더는 TASK-10 이고 이 task 는 결과·궁합 둘과 그 `dynamic` 설정을 본다.
  - 시험 진입점 `resultPageElement`·`matchPageElement` 가 `saleContextFor(input)` 로 만든 `SaleContext` 를 페이지와 같은 컴포넌트에 넘기게 채운다. `payButtonCount` 몸체.
- 명시적 제외 (non-goals): 결제 화면(TASK-10), 리포트 자리 판정(ADR-0001·0013 그대로, TASK-4·7), 판매 제안 판정(TASK-3). 결제 불가 안내에 세금·법 사유를 넣지 않는다(UXDR-0013).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 한국 접속 ko 결과·궁합 페이지 마크업(스위치 끔 대조값과 같음), open-to-unlock 리포트 자리 TC, EU·영국 접속의 이 에픽 전 구매 리포트 자리와 열어보기(UX-global-launch-02 eu).

## 3. 의존성

- 선행 task: TASK-0m, TASK-3(`resolveSaleOffer`·`formatPriceLine`·`getSaleContext`·`startCheckoutForTest`), TASK-7(결과·궁합 페이지와 무료 결과 Key 를 함께 고친다)
- 외부 자원·결정: 없음

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-(002|003|023|024|025|034)"` 이 통과한다(en 결과·초대·궁합 페이지 한글 0, DE·GB·JE·US 무료 결과·궁합 HTML 같음, DE·GB en·ko 결제 불가 안내와 상수 같음, US·SG·JP·AU·BR en·ko 구매 버튼과 결제 시작 `ready`, 나라 모름 셋 en·ko 구매 버튼과 결제 시작 1건씩).
- [ ] V2 [static]: `rg -n "force-static|revalidate|generateStaticParams" apps/web/app/\[locale\]/result apps/web/app/\[locale\]/match` 출력이 없거나 정적 캐시를 두지 않는 값뿐이고 그 표가 PR 본문에 있다(ADR-0012 3절 리스크 셋째 행).
- [ ] V3 [static]: 한국 접속 ko 결과·궁합 페이지를 `globalLaunch: true` 와 `false` 로 렌더한 `offer_area` 안 HTML 이 같다는 단위 테스트가 CIC-0001 테스트 명령에서 통과한다(이 에픽 전 표시 그대로).
- [ ] V4 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다.

## N. Notes

- TC-global-launch-010(안내 자리 가격 줄 = 결제 화면 가격)과 TC-global-launch-019(EU·영국 결과·궁합·결제 화면)는 결제 화면이 끝나야 판정할 수 있어 TASK-10 V 에 둔다.
- 결제 불가 안내는 구매 버튼이 있던 자리에 보이는 글(`p`)로 두고 `02`·`03` 은 `role` 이 없다(ADR-0012 6절 `SaleUnavailableNotice`).

### blocked 사유 (2026-10-30)

멈춘 이유: 워커가 런타임 도구(SDK·네트워크·권한)를 쓰지 못했거나 risk:high 검토에 필요한 교차 런타임을 쓸 수 없다 (`runtime_unavailable`)
재개 조건: 런타임 환경을 고친 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=runtime_unavailable · 워커가 적은 이유: 게이트(단위 테스트 단계)가 기기 부하로 네 번 연속 600초 제한에 걸려 마지막 커밋 abbf18d 의 검증을 끝내지 못해 PR 을 만들지 않았다(브랜치는 원격에 push 함) · 세션 cfb02731-6cf4-40dc-953f-062f2d827226 · 기록: ultra_run_one (2026-10-30)

### blocked 사유 (2026-10-30)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #237 · head b7cca34 · tests: {"assigned": ["TC-global-launch-002", "TC-global-launch-003", "TC-global-launch-023", "TC-global-launch-024", "TC-global-launch-025", "TC-global-launch-034"], "counts": {"TC-global-launch-001": {"run": 1, "skipped": 0}, "TC-global-launch-002": {"run": 1, "skipped": 0}, "TC-global-launch-003": {"run": 1, "skipped": 0}, "TC-global-launch-004": {"run": 1, "skipped": 0}, "TC-global-launch-005": {"run"… · 검증: sdlc_task_verify (2026-10-30)

### blocked 사유 (2026-10-30)

멈춘 이유: 검증 행이 있는 앞선 task 의 TC 가 이 PR 에서 red 다(래칫) (`regression`)
재개 조건: 깨뜨린 TC 를 green 으로 돌린 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #237 · head 19255f0 · tests: {"assigned": ["TC-global-launch-002", "TC-global-launch-003", "TC-global-launch-023", "TC-global-launch-024", "TC-global-launch-025", "TC-global-launch-034"], "counts": {"TC-global-launch-001": {"run": 1, "skipped": 0}, "TC-global-launch-002": {"run": 1, "skipped": 0}, "TC-global-launch-003": {"run": 1, "skipped": 0}, "TC-global-launch-004": {"run": 1, "skipped": 0}, "TC-global-launch-005": {"run"… · 검증: sdlc_task_verify (2026-10-30)

### blocked 사유 (2026-10-30)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #237 · head aae8af5 · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "a99e3c9643b36bf0c9a6abdcc36da63f4fed1ac604cc513ccbf76a84fd8a1742", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "high", "runtime": "claude", "slots": ["review/build/s1", "refute/build/7063f8238878"], "survivors": ["TASK-global-launch-9|build-engineer-0… · 검증: sdlc_task_verify (2026-10-30)

### blocked 사유 (2026-10-30)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #237 · head ac13eea · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "ec40d4cfdb6756482ca2a3cb07eee9e8af7fcb327196b40c3bd9a2ac0160296f", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "high", "runtime": "claude", "slots": ["review/build/s1", "refute/build/7063f8238878"], "survivors": ["TASK-global-launch-9|build-engineer-0… · 검증: sdlc_task_verify (2026-10-30)
