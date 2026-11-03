<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-02
status: done
epic-key: result-expectation-gap
task-id: TASK-6
deps: [TASK-0m, TASK-2, TASK-12]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-result-expectation-gap-013, REQ-result-expectation-gap-014, REQ-result-expectation-gap-015]
tested-by: [TC-result-expectation-gap-019, TC-result-expectation-gap-020, TC-result-expectation-gap-021, TC-result-expectation-gap-022]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-6-63d0cfd9ecf0
---

# TASK-6: 운영자 스크립트 `reaction-tally`·`conversion-rate` 와 그 순수 계산을 짓고 전환 대조가 이 에픽 전부터 있던 칸만 읽게 한다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0018 2절 반응 집계·전환 대조·테스트 결제·출력(`context/TASK-0a.md` 2.3). REQ-result-expectation-gap-013(항목 키별 맞다·아니다 수), 014(기간별 무료 결과 대비 luck-deep 결제 비율), 015(화면 변경 전 기간도 같은 정의).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 기간 [S, E) 를 주고 터미널에서 두 스크립트를 돌려 항목 키별 수·비율과 결과 수·결제 확인 결과 수·비율·`orphanPaid` 를 사람이 읽는 줄과 JSON 한 줄로 받는다. NFR-result-expectation-gap-03 측정(TASK-9 체크리스트)이 이 출력을 쓴다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/metrics/period.ts`(`parsePeriod` 는 `parseIsoWithOffset` 으로 읽고 `from >= to` 면 throw, `ratePercent` 가 기존 공용 모듈에 있으면 다시 내보낸다), `reaction-tally.ts`, `conversion.ts`, `test-payment.ts`, `conversion-source.ts`(D1 SQL 은 `CONVERSION_READ_COLUMNS` 칸만 고르고 `result_reactions` 를 읽지 않는다. 결과 표는 TASK-0a 대응표의 `readings`. `currency` 칸이 없으면 `'KRW'`. 파일 구현은 기존 파일 저장소에서 같은 칸을 읽는다).
  - `apps/web/scripts/ops/reaction-tally.ts`·`conversion-rate.ts`: `--from`·`--to` 필수, 첫 줄에 기간(`formatKst`), 끝 줄 JSON, 종료 코드 0 성공·1 실패. 운영 저장소 자격은 운영자 터미널의 기존 방식을 따르고 코드·문서에 값을 적지 않는다. 기존 운영 스크립트(`scripts/ops/refund*` 등)의 실행 꼴과 맞춘다.
  - 비인수 단위 시험: 기간 경계(시작 포함·끝 제외), `isTestPayment` 경계(1000·1001·다른 통화), 결과당 한 번, `orphanPaid`, CLI 인자 오류 종료 코드 1.
- 명시적 제외 (non-goals): 새 분석 도구·이벤트 수집(PRD 5절), 테스트 결제 표지 칸 더하기(ADR-0018 4절 A), 운영 저장소에 대고 돌리기(운영자 몫, TASK-9).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 운영 스크립트와 그 시험(ADR-0003 `ratePercent` 기대값), `purchases`·`readings` 표.

## 3. 의존성

- 선행 task: TASK-0m, TASK-2(`ReactionStore.listReactionRows`, 결과 지우기 뒤 반응이 없는 저장소를 TC-019 가 쓴다), TASK-12(TC-020·022 를 기준값 999 판 글로 다시 쓴다)
- 외부 자원·결정: luck-deep 실판매가가 1000 이하이거나 1000 초과 소액 테스트 결제가 있으면 기준값을 먼저 고친다(ADR-0018 2절, 값 확인은 TASK-9 체크리스트와 운영자). ADR-0018 N절 상류 확인 요청(테스트 결제 정의)이 (b)·(c) 로 답해지면 이 task 를 다시 연다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-019·020·021·022 가 통과한다.
- [ ] V2 [integration]: 2절의 비인수 단위 시험이 `corepack pnpm test --exclude '**/acceptance/**'` 에서 돌아 통과하고, 두 스크립트를 `--from` 만 주거나 `--from` 이 `--to` 이상인 인자로 돌리면 종료 코드 1 이다.
- [ ] V3 [static]: `rg -n "result_reactions" apps/web/server/metrics/conversion*.ts` 결과가 0줄이고, D1 전환 대조 SQL 의 `select` 칸이 `CONVERSION_READ_COLUMNS` 와 같다는 대조를 PR 본문에 적는다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- 시간대는 정하지 않는다. 시각은 오프셋이 붙은 ISO 로 받고 `formatKst` 로 낸다. UTC 실행기·KST 터미널 한쪽만 red 면 코드를 고친다(ADR-0020 7절).

### 테스트 결제 기준값 (2026-11-02 대화 세션이 ADR-0018 규칙대로 정함)

- 막힌 까닭: luck-deep 실판매가가 1000원이라 `amount <= 1000` 기준이 실구매를 모두 테스트 결제로 빼고 전환 대조 인수 TC 셋이 red 다(PR #283 「먼저 볼 곳」).
- ADR-0018 2절은 "실판매가가 1000 이하이면 이 기준값을 먼저 고친다"고 정해 두었다. 사람 판단 거리가 아니다. 가격은 바꾸지 않는다.
- 고칠 것: `TEST_PAYMENT_MAX_AMOUNT.KRW` 를 실판매가보다 작은 999 로 둔다. 비교는 그대로 `amount <= TEST_PAYMENT_MAX_AMOUNT.KRW` 다. 지금까지 운영 확인 결제는 100원 꼴이라 계속 빠진다. 상수 옆 주석에 "실판매가(1000)보다 작아야 한다, 가격이 내려가면 함께 내린다"를 적는다.
- 경계 단위 시험에 999(테스트)·1000(실구매) 두 값을 둔다. 인수 TC 는 고치지 않는다. PR #283 브랜치에 커밋을 올리고 PR 본문 「먼저 볼 곳」 첫 줄을 이 결정으로 바꾼다.

### blocked 사유 (2026-11-02)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #283 · head a8bde4d · tests: {"assigned": ["TC-result-expectation-gap-019", "TC-result-expectation-gap-020", "TC-result-expectation-gap-021", "TC-result-expectation-gap-022"], "counts": {"TC-result-expectation-gap-012": {"run": 1, "skipped": 0}, "TC-result-expectation-gap-013": {"run": 1, "skipped": 0}, "TC-result-expectation-gap-018": {"run": 1, "skipped": 0}, "TC-result-expectation-gap-019": {"run": 1, "skipped": 0}, "TC-re… · 검증: sdlc_task_verify (2026-11-02)

### blocked 사유 (2026-11-02)

멈춘 이유: 워커가 task 명세의 빈 곳 때문에 멈췄다 (`spec_gap`)
재개 조건: task 명세를 보강한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=spec_gap · 워커가 적은 이유: TC-020 and TC-022 assert a real price above 1000 and treat 1000 as a test payment, so they cannot pass with the 999 decision. The test spec needs changing. · 세션 4074d742-3f9e-4ac0-af7f-e107b336d499 · 기록: ultra_run_one (2026-11-02)

### S4a 재계획 (2026-11-02, Q-result-expectation-gap-29 뒤)

- 위 `spec_gap` 의 원인(TC-020·022 의 "실판매가는 1000 초과" 전제와 `isTestPayment(1000)` 참)은 S3 재진입으로 풀렸다. ADR-0018 새 판이 `TEST_PAYMENT_MAX_AMOUNT.KRW` 를 999 로 정했고(Q-result-expectation-gap-29 답), 테스트 계획 새 판이 TC-020·022 를 "기준값 999, 실판매가는 기준값 초과" 와 경계 999 → 참·1000 → 거짓·`LUCK_DEEP_AMOUNT` → 거짓·USD 100 → 거짓으로 고쳤다(`context/TASK-0a.md` 2.3, `context/TASK-0b.md` 2절).
- 인수 TC 글은 QA 소유라 TASK-12 가 다시 쓴다. 이 task 의 deps 에 TASK-12 를 더했다. 재개 조건은 TASK-12 done 이다. TASK-12 가 epic root 에 머지되면 PR #283 브랜치에 epic root 를 들인 뒤 V1 을 다시 돈다. 이 task 의 PR 에서 TC 파일을 고치지 않는다.
- 2절 비인수 단위 시험의 `isTestPayment` 경계 값은 「1000·1001·다른 통화」 대신 999(테스트 결제)·1000(실구매, 지금 실판매가)·다른 통화로 읽는다. 위 「테스트 결제 기준값」 소절과 같다.
- 3절 외부 자원 줄의 기준값 조건은 ADR-0018 새 판대로 「실판매가가 999 이하이거나 실판매가 미만이면서 999 를 넘는 테스트 결제가 있으면 기준값을 먼저 고친다」 로 읽는다. 상류 확인 요청은 (a) 로 닫혀 다시 열 일이 없다.
- 체크리스트의 같은 기준값(2.4·2.8·2.9 쿼리)은 TASK-13 이 고친다. 이 task 는 체크리스트를 고치지 않는다.

### blocked 사유 (2026-11-02)

멈춘 이유: 워커가 런타임 도구(SDK·네트워크·권한)를 쓰지 못했거나 risk:high 검토에 필요한 교차 런타임을 쓸 수 없다 (`runtime_unavailable`)
재개 조건: 런타임 환경을 고친 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=runtime_unavailable · 워커가 적은 이유: 멈춘 이유: PR #283(https://github.com/sean5940/crossfate/pull/283) 브랜치에 epic root를 병합하는 git merge·rebase·pull·checkout 이 무인 권한에 막혀 TASK-12 의 새 TC 로 V1 을 다시 돌리지 못함 · 세션 f7361866-7fad-4cfa-b2a6-f9bba3f7eb10 · 기록: ultra_run_one (2026-11-02)

### blocked 사유 (2026-11-02)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #283 · head 9ec7951 · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "f66eda02c9e0adcfa35383c166432ed6dce0bba1285d07731f8941cb7a2e84dc", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "medium", "runtime": "claude", "slots": ["review/build/s1", "refute/build/92080369c18e"], "survivors": ["TASK-result-expectation-gap-6|build… · 검증: sdlc_task_verify (2026-11-02)

### blocked 사유 (2026-11-02)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #283 (https://github.com/sean5940/crossfate/pull/283) · head ba75846 · 게이트: GATE_VERIFY_RESULT=red checks=5 sha=ba75846 tree=f2ea3330b32d4acab5290a6bd7fc53c3d13924cf tests=unset · 검증: ultra_verify (2026-11-02)

### blocked 사유 (2026-11-02)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #283 (https://github.com/sean5940/crossfate/pull/283) · head ba75846 · 게이트: GATE_VERIFY_RESULT=red checks=5 sha=ba75846 tree=f2ea3330b32d4acab5290a6bd7fc53c3d13924cf tests=unset · 검증: ultra_verify (2026-11-02)
