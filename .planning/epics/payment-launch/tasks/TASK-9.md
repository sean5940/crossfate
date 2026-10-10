<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-09
last-reviewed: 2026-10-09
status: blocked
epic-key: payment-launch
task-id: TASK-9
deps: [TASK-3, TASK-4, TASK-7]
input-docs:
  - .planning/epics/payment-launch/brief.md
related:
  - docs/architecture.md
  - AGENTS.md
supersedes: null
superseded-by: null
issue: 31
---

# TASK-9: 결제 흐름·저장소·개발 서버·결제 보안 정책을 살아있는 문서에 맞춰 고친다

## 1. 목적

- 연결되는 brief 능력 (Capability): 해당 없음(`/document-release` 성격. 결제 구현이 끝난 뒤 문서를 코드에 맞춘다)
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 새로 들어온 사람이 `docs/architecture.md` 와 `AGENTS.md` 만 읽고 결제가 어떤 순서로 도는지, 저장소 계약이 무엇인지, 개발 서버를 어떻게 배포하는지, 결제 설정이 비면 어떻게 막히는지 알 수 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `docs/architecture.md`, `AGENTS.md`. 코드는 건드리지 않는다.
  - 4.2 「유료 열기」: 낡은 `paymentAdapter().charge()` 흐름을 지금 코드로 바꾼다. `unlockReport`/결제 준비 액션 → `prepare`(개발용은 즉시, 포트원은 결제창 정보) → 브라우저 포트원 SDK 결제창 → `confirm`(서버가 포트원 조회 API 로 상태·금액·통화·주문 대상·채널 키를 대조) → `recordPurchase`, 웹훅(`/api/payment/webhook`, 서명 검증)과 모바일 복귀 경로(`return` 라우트), 계약 내용 화면. 구매자 이름·휴대폰·이메일은 서버에 저장하지 않고 포트원으로만 간다는 점도 적는다. 각 문장은 `apps/web/lib/purchase.ts`, `lib/payment/*`, `app/api/payment/*` 를 읽고 확인한 것만 적는다.
  - 4.3 「저장소」: 이관 0001·0002·0003(`payment_id` 부분 unique. 개발 D1 에만 적용, 운영 미적용 여부는 TASK-6 진행 상태에 따라 적는다), `recordPurchase` 계약(이미 같은 결제면 기존 행, 다른 결제 아이디가 있으면 덮지 않고 `duplicate_payment`), TASK-4 의 `markPurchaseRefunded`, 환불 행과 `isUnlocked`.
  - 4.5 「배포」: 개발 서버 `--env dev`(`crossfate-dev.green5940.workers.dev`, D1 `crossfate-dev-db`, 포트원 테스트 키는 `wrangler secret put <이름> --env dev`)의 배포·이관·비밀값 절차. `apps/web/wrangler.jsonc` 의 `env.dev` 블록과 `package.json` 스크립트를 읽고 실제 명령을 적는다. 개발 서버가 noindex 인 것도 적는다.
  - 결제 보안 정책 절(새 소절 또는 4.2 안): fail-closed(Worker 에서 포트원 값 네 개가 없으면 결제를 거절하고 개발용은 `PAYMENT_MODE=dev` 를 바인딩에 명시한 때만, `.env*` 의 값은 무시), 일부만 있으면 막기, 확인 요청 남발 방지, 웹훅 401·403·408·429 재시도 규칙과 64KB 상한, 계약 내용은 소유자에게만, TASK-7 의 취소 웹훅과 `duplicate_payment` 로그. 근거는 `apps/web/lib/payment/config.ts` 머리 주석과 해당 테스트.
  - 환불 운영(TASK-4 의 `scripts/ops/` 스크립트와 TASK-7 의 대조 스크립트)을 4.5 아래 한 소절로 요약하고 자세한 사용법은 각 스크립트 머리말을 가리킨다.
  - `AGENTS.md` 「배포」에 개발 서버 배포 한 줄(명령과 비밀값은 개발 서버 전용이라는 점)을 더한다. 「환경 설정」의 Node 줄은 TASK-8 이 이미 고쳤으므로 건드리지 않는다.
  - `docs/architecture.md` 머리의 `last-reviewed` 를 오늘 날짜로 바꾼다.
- 명시적 제외 (non-goals): 코드 수정, 약관·처리방침 문구(TASK-5), ADR 폴더 만들기, 설계 스펙 문서 수정, 시점 박제 문서(brief·reviews) 수정.
- 건드리면 회귀 나는 것: `docs/architecture.md` 의 다른 절(5번 ADR 인덱스 포함)은 바꾸지 않는다. `AGENTS.md` 의 즉시 적용 규칙 표현을 바꾸지 않고 한 줄만 더한다.

## 3. 의존성

- 선행 task: TASK-3(결제 흐름·개발 서버 코드가 확정돼야 문서가 맞다), TASK-4(환불 스크립트·저장소 함수), TASK-7(취소 웹훅·대조 스크립트). 착수 전에 repo-hygiene PR #1(Node 줄)과 PR #4(ADR 이관, `docs/architecture.md` 4.3·5절)가 main 에 머지돼 있어야 한다. 두 PR 이 같은 두 파일을 고친다. TASK-8 은 PR #1 이 대신해 의존에서 뺐다(2026-10-09 사용자 결정)
- 외부 자원·결정: 없음. 코드와 문서가 어긋나면 코드가 맞다.

## 4. 검증 기준

- [ ] V1: `grep -n "charge()" docs/architecture.md` 가 0건이고, 4.2 「유료 열기」에 `prepare`·`confirm`·`recordPurchase`·웹훅 경로(`/api/payment/webhook`)가 모두 나온다.
- [ ] V2: 문서에 백틱으로 적은 파일 경로와 스크립트 이름이 모두 실제로 있다. 문서의 새·고친 구간에서 뽑은 경로 목록을 `test -e` 로 돌려 없는 것이 0건인 출력을 PR 본문에 붙인다(`apps/web/migrations/0003_purchase_payment_unique.sql`, `scripts/ops/` 아래 두 스크립트, `apps/web/lib/payment/config.ts` 등).
- [ ] V3: 문서에 적힌 명령 이름이 `apps/web/package.json` 의 scripts 와 `wrangler.jsonc` 의 `env.dev` 에 실제로 있다. 개발 서버 배포 절차에 쓰인 `--env dev` 명령, 개발 D1 이름 `crossfate-dev-db`, 개발 주소가 `wrangler.jsonc` 의 값과 글자까지 같은 것을 `grep` 출력으로 확인한다. `AGENTS.md` 「배포」에 `--env dev` 가 들어간 줄이 정확히 1개 더 생겼다.
- [ ] V4: 결제 보안 정책 절에 `PAYMENT_MODE=dev`, fail-closed, 웹훅 64KB 상한이 있고, 그 값이 `lib/payment/config.ts`·`lib/payment/webhook.ts` 의 코드(`WEBHOOK_BODY_LIMIT = 64 * 1024`)와 일치한다. 코드와 다른 문장이 나오면 코드를 기준으로 고친다.

## N. Notes

- 이 task 는 TASK-6(운영 배포) 전에 끝나는 것이 낫지만 deps 로 걸지는 않았다. 운영에 0003 이 적용됐는지는 문서에 쓸 때 TASK-6 의 상태를 보고 적는다.
- 살아있는 문서라 in-place 갱신한다. `/document-release` 가 하던 일과 같으므로 그 스킬의 정합성 점검 절차(ADR 충돌 시 멈추고 보고)를 따른다.

### blocked 사유 (2026-10-10)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 미머지 선행이 두 묶음이라 base 를 하나로 정하지 못함: TASK-4(PR #8)·TASK-7(PR #12) 스택과 task 명세가 착수 전 머지를 요구한 repo-hygiene PR #1·PR #4 스택이 모두 열려 있고, PR #4 가 같은 `docs/architecture.md` 4.3·5절과 `AGENTS.md` 를 고침 · 세션 8cb94e6f-5a29-4397-ba25-d1a102d31e4b · 기록: ultra_run_one (2026-10-10)
