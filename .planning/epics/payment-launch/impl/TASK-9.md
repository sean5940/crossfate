<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-10
last-reviewed: 2026-10-10
status: active
epic-key: payment-launch
task-id: TASK-9
input-docs:
  - .planning/epics/payment-launch/brief.md
  - .planning/epics/payment-launch/tasks/TASK-9.md
related:
  - docs/architecture.md
  - AGENTS.md
supersedes: null
superseded-by: null
---

# Impl: TASK-9 결제 흐름·저장소·개발 서버·결제 보안 정책을 살아있는 문서에 맞춰 고친다

## 판정 요약

- 만드는 것: 코드는 건드리지 않고 `docs/architecture.md` 와 `AGENTS.md` 두 파일만 고친다. `docs/architecture.md` 는 네 곳과 머리를 고친다.
  - 4.2 「유료 열기」를 지금 코드의 결제 흐름으로 다시 쓴다(`unlockReport` -> `prepare` -> 결제창 -> `confirm` -> `recordPurchase`와 웹훅·모바일 복귀).
  - 4.3 에 이관 0003·0004와 `purchases` 열을 더하고 `recordPurchase`·`markPurchaseRefunded` 계약과 이관 확인 명령을 적는다.
  - 4.5 에 개발 서버(`--env dev`) 배포·이관·비밀값 절차와 `#### 환불 운영` 소절을 더한다.
  - 4.5 뒤에 새 `### 4.6 결제 보안 정책` 을 붙인다.
  - 머리의 `last-reviewed` 를 2026-10-10 으로 바꾼다.
  - `AGENTS.md` 「배포」에는 `--env dev` 가 든 줄을 정확히 하나 더한다. 수정 파일 2개, 5 batch.
- 지금 판정할 것 (모두 무인 모드에서 가장 흔한 쪽으로 정했다. 사람이 다르게 보면 해당 batch 만 다시 쓴다):
  1. 결제 보안 정책의 자리: task 2절 원문 「새 소절 또는 4.2 안」 가운데 새 소절 `4.6`(4.5 뒤)로 정했다. 4.2 는 흐름 설명이 길어 정책을 섞으면 읽기 어렵다. ADR-0001 이 인용하는 4.3·4.5 번호도 그대로 남는다. 대안은 4.2 안에 `####` 소절로 두는 것이다.
  2. 환불 운영의 자리: task 2절 원문 「4.5 아래 한 소절」을 번호 없는 `#### 환불 운영`(4.5 끝, 4.6 앞)으로 읽었다. 번호를 새로 붙이지 않으니 기존 절 번호가 밀리지 않는다.
  3. 4.3 `Store` 목록 줄: 이 줄에 `markPurchaseRefunded` 만 더하고 `purgeExpired` 는 더하지 않는다. task Notes 「범위 밖이라 이번에 고치지 않는 낡은 곳」 원문이 `purgeExpired` 를 후속으로 미뤘다. 그래서 이 줄은 이번 PR 뒤에도 하나가 빠진 채다. PR 본문 후속 목록에 적는다.
  4. task 2절 원문 「`unlockReport`/결제 준비 액션 -> `prepare`」: 코드에 별도 준비 액션은 없다. `unlockReport` 가 `unlockCore` 를 거쳐 `prepare` 를 부른다(`apps/web/lib/unlock.ts` 61~68행). 문서는 코드대로 쓴다.
  5. 게이트 배정: V1~V4 모두 `static` 이다. 문서 task 라 `unit`·`widget` 으로 받을 판정이 없다. task V 가 `grep`·`test -e` 명령을 직접 적었다. 다만 `verification-gates.md` 는 `static` 에 「그 검사가 실제로 있어야 한다」를 요구한다. 이 task 는 코드 수정이 non-goal 이라 영구 검사(테스트·스크립트)를 만들지 않는다. 워커가 한 번 돌리는 일회성 명령이다. 문서와 코드가 다시 어긋나는 일은 다음 변경에서 사람이 `/document-release` 로 잡아야 한다.
- 남은 위험:
  - PR #35(`docs/diagrams-svg`, 미머지)와 충돌한다. 오케스트레이터가 전한 내용이고 이 환경에서 `gh` 를 못 돌려 직접 확인하지 못했다. #35 는 `docs/architecture.md` 4.1·4.2 의 ASCII 흐름도 넷을 SVG 로 바꾸고 N절 「문서 어긋남」에 「`charge()` 는 없다」는 bullet 을 더한다. 이 task 는 main 기준으로 4.2 「유료 열기」 ASCII 블록을 고치므로 같은 줄을 두 PR 이 건드린다. #35 가 먼저 머지되면 그 bullet 의 `charge()` 때문에 V1 의 `grep -n "charge()"` 도 0건이 아니게 된다. 늦게 머지하는 쪽이 rebase 에서 4.2 를 다시 맞추고 그 bullet 의 문자열도 함께 고쳐야 한다. PR 본문에서 리뷰어에게 알린다.
  - 개발 서버 배포·이관 CLI 두 줄(task Notes 가 준 형태)은 실제 배포로 검증하지 않았다. `opennextjs-cloudflare deploy --help` 의 `-e, --env` 와 `migrations list` 동작만 확인된 것이다. 문서에 이 사실과 「`--env dev` 를 빼먹으면 운영 Worker 로 나간다」는 경고를 같이 적는다. 첫 개발 서버 배포 때 사람이 두 줄을 그대로 돌려 보고 다르면 4.5 와 `AGENTS.md` 한 줄을 고친다.
  - V1~V4 는 일회성 명령이라 문서와 코드의 어긋남을 막는 영구 검사가 아니다(판정할 것 5).
  - 이 환경에서 Bash 가 거부돼 `verify_gate_mapping.py` 를 돌리지 못했다. 4절 배정은 스크립트 규칙(게이트 값 다섯 중 하나와 `out-of-scope`, V 칸 `V{n}` 형식, 모든 V 에 한 행 이상)을 손으로 대조했다. 스킬 규칙대로 `skipped` 로 본다.
  - TASK-6(운영 배포)이 같은 날 이관을 적용하는 중이라 이관 적용 상태는 문서에 박지 않는다. 대신 확인 명령을 적는다. `AGENTS.md` 배포 절의 운영 승인 문장은 그대로 둔다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 「코드와 문서가 어긋나면 코드가 맞다」. 문서에 쓰는 문장은 근거 파일을 워커가 다시 열어 대조한 것만이다. 근거를 못 찾은 문장은 쓰지 않고 Notes 에 남긴다. 추정으로 채우지 않는다.
- A2: 기준은 cut base `f66f0ab`(= origin/main)의 코드다. task Notes 「드레인 전 보정 (2026-10-10, precheck)」 절이 2절보다 우선한다. 그 절의 항목은 아래처럼 모두 반영한다.

  | precheck 항목 | 반영 위치 |
  |---|---|
  | 4.3 이관에 `0004_purchase_consent.sql` 을 더하고 `Purchase` 모양을 `consentedAt` 에 맞춤 | batch 2 |
  | 이관 적용 상태를 박지 않고 확인 명령(`wrangler d1 migrations list <DB 이름> --remote`, 개발은 `--env dev`)을 적음 | batch 2 |
  | `recordPurchase` 계약을 계층으로 나눔(저장소는 `duplicate_payment` 를 내지 않는다. 그 코드와 로그 문구는 `settle.ts` 에 있다) | batch 2·3 |
  | 웹훅 401·403·408·429 는 포트원 조회 응답이다. 웹훅이 직접 주는 값은 404·413·400·500·200 이다 | batch 3 (4.2 에는 가리키는 말만) |
  | 「`.env*` 값은 무시」는 `PAYMENT_MODE` 에만 맞다. 포트원 값 다섯 개는 바인딩이 먼저고 없으면 `process.env` | batch 3 |
  | 개발 서버 CLI 두 줄과 미검증 사실, `--env dev` 누락 경고, V3 해석 | batch 4 |
  | `AGENTS.md` 한 줄은 명령과 「비밀값은 `--env dev` 전용」까지만. 개발 서버 승인 규칙은 새로 만들지 않음 | batch 4 |
  | 결제 보안 정책 자리는 4.2 안 또는 4.6. 기존 번호를 밀지 않음 | batch 3 (판정할 것 1) |
  | 사용자 확인을 기다리는 기본값은 정책으로 굳히지 않고 「지금 코드의 동작」으로 적음. 약관 적용일 날짜는 옮기지 않음 | batch 2·3 |
  | 범위 밖 낡은 곳(3절 트리·4절 모듈 표·4.4 라우트 표·4.3 `purgeExpired`·`purchase.ts` 머리 주석) | 고치지 않고 PR 후속 목록(Notes) |

- A3: 코드에 별도 「결제 준비 액션」은 없다. 흐름은 서버 액션 `unlockReport`(`apps/web/app/actions.ts`) -> `unlockCore`(`apps/web/lib/unlock.ts`) -> 어댑터 `prepare` 다. 결제창을 거친 뒤 브라우저가 부르는 서버 액션은 `confirmPayment` 다.
- A4: 어댑터는 셋이다. 포트원과 개발용과 값이 비었을 때 막는 어댑터(코드 이름 `blockedAdapter`)다. 고르는 곳은 `paymentAdapter()`(`apps/web/lib/purchase.ts`)다. 막는 어댑터의 `live` 는 참이라 화면은 결제창 방식으로 그려지고 `prepare` 가 거절한다.
- A5: 「구매자 이름·휴대폰·이메일은 서버에 저장하지 않고 포트원으로만 간다」의 근거는 셋이다. 첫째 입력 칸 세 개에 `name` 속성이 없어 서버 액션 폼에 실리지 않는다(`CheckoutForm.tsx` 의 `PayerField`). 값은 `PortOne.requestPayment` 의 `customer` 인자에만 쓴다. 둘째 `unlockReport` 는 폼에서 `locale`·`productId`·`targetId`·`consent` 만 읽는다. 셋째 `recordPurchase` 의 `payment` 인자에는 금액·결제 아이디·동의 시각만 있다. 워커가 이 셋을 다시 열어 확인한 뒤 쓴다.
- A6: 문서 속 파일 경로는 첫 언급에 `apps/web/...` 전체 경로를 백틱으로 적는다. V2 의 `test -e` 가 저장소 루트에서 그대로 돌게 하려는 것이다. 대괄호가 든 경로(`apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts`)는 `test -e` 때 큰따옴표로 감싼다. 존재하지 않는 경로(`.dev.vars` 같은 gitignore 파일)는 백틱 경로로 적지 않는다.
- A7: 문서 어디에도 `charge()` 문자열을 쓰지 않는다. 옛 이름을 설명하려는 문장(「`charge()` 는 이제 없다」)도 쓰지 않는다. V1 이 문자열 0건을 요구한다.
- A8: 문체는 기존 `docs/architecture.md` 를 따른다. 평서 「~다」 체이고 영문·코드 낱말 뒤 조사는 한 칸 띄운다(`docs/conventions.md` 7절). 문장 속 개수는 고유어 수(「네 값」「다섯 개」)로 쓰고 값·크기는 숫자(「64KB」)로 쓴다. 작성 직후 `~/.ai-config/references/korean-writing-style.md` §1 점검표를 통과시킨다. 한자 문자와 이모지는 쓰지 않는다. 연결어미 뒤에는 쉼표를 찍지 않는다(프로젝트 hook 이 막는다).
- A9: 화면이 없는 문서 task 다. 새 화면·뷰가 없어 컨테이너(라우트·모달·시트) 대안 검토는 해당 없다. 결함 수정 task 가 아니므로 근본 원인 표는 뺀다.
- A10: 개발 서버 주소는 `apps/web/wrangler.jsonc` 주석이 적은 `crossfate-dev.green5940.workers.dev` 그대로 쓴다. 앞에 `https://` 를 붙여도 이 문자열은 글자 그대로 남아야 한다. 개발 D1 이름은 `crossfate-dev-db` 이고 환경 이름은 `dev` 다.

## 2. 영향 파일

수정하는 파일은 두 개다. 둘 다 읽어서 실재와 현재 내용을 확인했다. 아래 둘째 표는 문장 근거로 열어 보기만 하는 파일이며 어느 batch 의 「포함 파일」에도 없다(수정하지 않는다). 경로는 모두 Glob·Read 로 실재를 확인했다. 새로 만드는 파일은 없다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `docs/architecture.md` | 수정 | 4.2 「유료 열기」 재작성 / 4.3 저장소 / 4.5 개발 서버·환불 운영 / 새 4.6 결제 보안 정책 / 머리 `last-reviewed` | read |
| `AGENTS.md` | 수정 | 「배포」에 개발 서버 `--env dev` 줄 하나 | read |

**읽기 전용 근거 파일** (문장마다 어디를 다시 열지는 3절 「batch 상세」의 근거 표에 있다)

| 파일 | 대조할 내용 | 출처 |
|---|---|---|
| `apps/web/app/actions.ts` | `unlockReport` 와 `confirmPayment` | read |
| `apps/web/lib/unlock.ts` | `unlockCore` 판정 순서 | read |
| `apps/web/lib/purchase.ts` | 어댑터 셋, `prepare`·`confirm`, 환불 대상 거절, `isUnlocked` | qmd, read |
| `apps/web/lib/payment/config.ts`, `apps/web/lib/payment/env.ts` | 설정 판정, `PAYMENT_MODE`, `pickPaymentEnv` | qmd, read |
| `apps/web/lib/payment/confirm.ts`, `apps/web/lib/payment/verify.ts`, `apps/web/lib/payment/portoneClient.ts` | 확인 요청 거르기, 대조 항목, 재시도 응답 | read |
| `apps/web/lib/payment/settle.ts`, `apps/web/lib/payment/consent.ts` | `settlePayment`, `duplicate_payment` 로그, 동의 증거 서명 | read |
| `apps/web/lib/payment/webhook.ts`, `apps/web/lib/payment/webhookOutcome.ts` | `WEBHOOK_BODY_LIMIT`, 서명, 응답 코드, 취소 처리 | read |
| `apps/web/app/api/payment/webhook/route.ts`, `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` | 웹훅·모바일 복귀 라우트 | read |
| `apps/web/components/Paywall.tsx`, `apps/web/components/premium/CheckoutForm.tsx`, `apps/web/components/premium/PurchaseReceipt.tsx` | 결제 화면, 구매자 정보 칸, 계약 내용 구획 | qmd, read |
| `apps/web/lib/receipt.ts`, `apps/web/lib/ownership.ts`, `apps/web/app/[locale]/result/[id]/page.tsx` | 계약 내용 줄, 소유자 판정 | qmd, read |
| `apps/web/lib/db/types.ts`, `apps/web/lib/db/d1.ts`, `apps/web/lib/db/file.ts`, `apps/web/lib/db/index.ts` | `Store` 계약, 두 구현 | read |
| `apps/web/migrations/0001_init.sql`, `apps/web/migrations/0002_purchase_payment.sql`, `apps/web/migrations/0003_purchase_payment_unique.sql`, `apps/web/migrations/0004_purchase_consent.sql` | 이관 4개 | read |
| `apps/web/wrangler.jsonc`, `apps/web/package.json`, `apps/web/.env.example`, `apps/web/worker.ts`, `apps/web/lib/hostPolicy.ts` | `env.dev`, scripts, 비밀값 이름, noindex | qmd, read |
| `scripts/ops/refund.mjs`, `scripts/ops/refund-run.mjs`, `scripts/ops/refund-adapters.mjs`, `scripts/ops/reconcile-payments.mjs` | 환불·대조 스크립트 머리말과 흐름 | read |
| `apps/web/lib/__tests__/paymentConfig.test.ts`, `apps/web/lib/__tests__/paymentWebhookBody.test.ts` | 설정 판정과 64KB 상한 동작 | read |
| `docs/adr/0001-cloudflare-workers-d1.md`, `docs/conventions.md` | 4.3·4.5 번호 인용, 문체 규약 | read |

**손대지 말 것**

- `docs/architecture.md`: 1·2·3절, 4절 모듈 표, 4.1, 4.2 의 「개인 결과」·「궁합」 블록과 「공유 이미지」·「계산 시점」 문단, 4.4 라우트 표, 5절 ADR 인덱스, N절은 바꾸지 않는다. 4.5 는 기존 bullet 문장을 그대로 두고 새 bullet 과 소절만 더한다. N절 「근거」 목록도 건드리지 않는다. 새 근거는 4.6 끝의 근거 줄에 둔다.
- `AGENTS.md`: 「배포」에 한 줄을 더하는 것 말고는 바꾸지 않는다. 「환경 설정」의 Node 줄과 「검증」의 workerd 프리뷰 설명과 운영 승인 문장은 그대로 둔다.
- `docs/adr/*`(본문 불변), 설계 스펙, `.planning` 의 brief·reviews(시점 박제), `docs/conventions.md`.
- 코드 전부(`apps/web/**`, `scripts/**`, `packages/**`). 읽기만 한다.

## 3. Commit 로드맵

첫 커밋은 이 문서다: `chore: TASK-9 결제 문서 갱신의 구현 문서를 더함`. 아래는 그 뒤 batch 다. 모든 batch 는 `docs/architecture.md` 를 Edit 으로 고친다(히어독으로 고치지 않는다). 순서는 1 -> 2 -> 3 -> 4 -> 5 로 지킨다. batch 3 이 새 `### 4.6` 을 4.5 끝(`## 5.` 앞)에 붙이고 batch 4·5 는 그 앞의 4.5 안을 고치기 때문이다. 모든 batch 의 게이트는 래퍼 한 줄이다(테스트 러너·tsc·lint 를 따로 부르지 않는다). 문서 batch 라 래퍼는 코드 회귀가 없다는 것만 보인다. 문서 내용은 각 batch 의 V 명령이 본다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 4.2 「유료 열기」를 지금 결제 흐름으로 다시 쓰고 머리 날짜를 고침. 커밋: `docs: architecture 4.2 유료 열기를 지금 결제 흐름(prepare, confirm, 웹훅)으로 고침` | `docs/architecture.md` | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base f66f0ab` + V1 명령 + 이 batch 경로의 V2 |
| 2 | 4.3 저장소에 이관 4개와 `purchases` 열과 저장소 계약과 이관 확인 명령을 더함. 커밋: `docs: architecture 4.3 저장소에 이관 0003·0004와 환불·동의 열, 저장소 계약을 추가` | `docs/architecture.md` | 같은 래퍼 + 이 batch 경로의 V2 + V3 의 `migrations list` 글자 대조 |
| 3 | 새 4.6 결제 보안 정책을 4.5 뒤에 붙임. 커밋: `docs: architecture 에 4.6 결제 보안 정책을 추가` | `docs/architecture.md` | 같은 래퍼 + V4 명령 + 이 batch 경로의 V2 |
| 4 | 4.5 에 개발 서버 배포·이관·비밀값·noindex 를 더하고 `AGENTS.md` 「배포」에 한 줄을 더함. 커밋: `docs: 개발 서버 배포·이관·비밀값 절차를 architecture 4.5 와 AGENTS.md 에 추가` | `docs/architecture.md`, `AGENTS.md` | 같은 래퍼 + V3 명령 + 이 batch 경로의 V2 |
| 5 | 4.5 끝에 환불·결제 대조 운영 소절을 더함. 커밋: `docs: architecture 4.5 에 환불·결제 대조 운영 소절을 추가` | `docs/architecture.md` | 같은 래퍼 + 이 batch 경로의 V2 + 전 구간 최종 V2 + `git diff -U0 f66f0ab -- docs/architecture.md` 로 손댄 구간 확인 |

결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작) 가운데 이 task 가 새로 쓰거나 고치는 것은 없다. 새 테스트 파일이 필요 없다.

### batch 상세

공통 절차 (모든 batch):

1. 아래 근거 표의 파일을 다시 열어 문장 요지가 지금 코드와 같은지 대조한다. 다르면 코드대로 쓴다.
2. `Edit` 으로 고친다. 기존 문장은 task 가 지정한 곳 말고 바꾸지 않는다.
3. 쓴 구간을 `korean-writing-style.md` §1 점검표로 훑는다(번역기 톤·한자 문자·이모지·연결어미 뒤 쉼표·조사 띄우기).
4. 이 batch 의 V 명령을 돌려 출력을 6절 기록에 붙인다.

**batch 1: 4.2 「유료 열기」**

바꾸는 곳은 4.2 안의 「유료 열기:」 코드 블록(현재 `Paywall -> 서버 액션 unlockReport ... revalidatePath("/")` 여섯 줄)과 그 뒤에 붙일 bullet 이다. 「개인 결과」·「궁합」 블록과 「공유 이미지」·「계산 시점」 문단은 그대로 둔다. 머리 `last-reviewed: 2026-09-25` 를 `2026-10-10` 으로 바꾼다(`created` 는 그대로).

코드 블록 초안 (ASCII 유지. SVG 로 바꾸지 않는다. 워커가 근거 표로 대조해 확정한다):

```
Paywall (components/Paywall.tsx) -> CheckoutForm (components/premium/CheckoutForm.tsx)
   확인 칸을 체크하고 보내면 서버 액션 unlockReport (app/actions.ts)
   -> unlockCore (lib/unlock.ts)
        확인 칸 없음 -> needConsent / 상품·대상 없음 -> badProduct
        서버 시각 consentedAt 을 한 번 읽음. isUnlocked 면 여기서 끝
        -> paymentAdapter().prepare(...)   (lib/purchase.ts)
             개발용  { mode: "instant" } -> confirm -> recordPurchase(productId, targetId, null, settled=false, ...)
             포트원  { mode: "window", checkout } -> 브라우저가 PortOne.requestPayment 로 결제창을 연다
             막힘    { ok: false } -> payUnavailable
결제창을 거친 뒤
   PC      브라우저가 서버 액션 confirmPayment 를 부름 -> confirm
   모바일  포트원이 redirectUrl 로 돌려보냄: GET /api/payment/return/{locale}/{productId}/{targetId} -> confirm -> 303 이동
   브라우저와 따로  포트원이 POST /api/payment/webhook (서명 검증 뒤 같은 판정으로 기록)
confirm (lib/payment/confirm.ts)
   -> fetchPayment (포트원 조회 API) -> verifyPayment -> readConsentedAt -> settlePayment -> recordPurchase
```

블록 아래 bullet 로 풀어 쓸 내용이다. V1 이 4.2 안에서 `prepare`·`confirm`·`recordPurchase`·`/api/payment/webhook` 네 낱말을 모두 찾는다.

| 문장 요지 | 근거 파일(심볼) |
|---|---|
| 어댑터는 포트원·개발용·막힘 셋이고 `paymentAdapter()` 가 설정으로 고른다. 막히는 규칙은 4.6 을 가리킨다 | `apps/web/lib/purchase.ts` `paymentAdapter` / `apps/web/lib/payment/env.ts` `readPaymentConfig` |
| 개발용은 돈을 받지 않고 `settled` 를 거짓으로 남기며 화면에 `devNotice` 로 밝힌다(`live` 거짓) | `apps/web/lib/purchase.ts` `devAdapter` |
| 확인 칸이 없으면 거절한다. 서버가 그 직후 시각 `consentedAt` 을 한 번 읽어 결제 준비와 기록에 같은 값을 넘긴다(폼이 보낸 시각은 쓰지 않는다) | `apps/web/lib/unlock.ts` `unlockCore`, `apps/web/app/actions.ts` `unlockReport` |
| 포트원 `prepare` 는 UUID 결제 아이디와 `checkout`(상점·채널·주문명·금액·`customData`)을 돌려준다. `customData` 에는 상품·대상이 실리고 동의 시각이 있으면 시각과 서명도 실린다 | `apps/web/lib/purchase.ts` `portoneAdapter`, `apps/web/lib/payment/consent.ts` `encodeConsentCustomData` |
| 환불한 대상은 `prepare` 가 거절한다(개발용·포트원 모두) | `apps/web/lib/purchase.ts` `isRefundedTarget` |
| 브라우저가 `@portone/browser-sdk/v2` 의 `requestPayment` 로 결제창을 연다. 통화는 `KRW` 이고 모바일은 `redirectUrl` 로 돌아온다 | `apps/web/components/premium/CheckoutForm.tsx` |
| PC 는 결제창 응답 뒤 서버 액션 `confirmPayment` 가 어댑터 `confirm` 을 부른다 | `apps/web/app/actions.ts` `confirmPayment` |
| 모바일 복귀 라우트는 `code` 가 있거나 `paymentId` 가 없거나 개발용이면 확인하지 않고 `?pay=failed` 를 붙여 돌려보낸다. 아니면 `confirm` 뒤 결과·궁합 화면으로 303 이동한다 | `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts` |
| `confirm` 은 포트원을 부르기 전에 요청을 거른다. 그다음 서버가 포트원 조회 API 로 상태(PAID)·금액(총액과 실제 낸 금액이 상품 가격이고 취소 금액 0)·통화(KRW)·주문 대상(`customData` 의 상품·대상이 요청과 같음)·채널(종류와 키)을 대조한다. 브라우저가 보낸 금액·상태는 믿지 않는다 | `apps/web/lib/payment/confirm.ts`, `apps/web/lib/payment/verify.ts` `verifyPayment`, `apps/web/lib/payment/portoneClient.ts` |
| 통과한 결제는 `settlePayment` 가 `recordPurchase` 로 한 번만 남긴다. 계약은 4.3 을 가리킨다 | `apps/web/lib/payment/settle.ts` |
| 웹훅 `/api/payment/webhook` 은 브라우저가 못 돌아와도 같은 판정(`verifyPayment`. 기대 상품·대상 없이 `customData` 에서 읽음)으로 기록한다. 취소·부분 취소 웹훅은 환불 시각을 남긴다. 응답 코드와 서명은 4.6 을 가리킨다 | `apps/web/app/api/payment/webhook/route.ts`, `apps/web/lib/payment/webhookOutcome.ts` |
| 구매자 이름·휴대폰·이메일은 결제창 `customer` 로만 간다. 서버 액션 폼에 실리지 않고 서버가 저장하지도 로그에 남기지도 않는다(A5) | `apps/web/components/premium/CheckoutForm.tsx` `PayerField`, `apps/web/app/actions.ts`, `apps/web/lib/payment/settle.ts` `logDuplicate`, `apps/web/lib/db/types.ts` |
| 계약 내용 화면은 결제가 끝난 기록(`settled` 참·결제 아이디 있음·환불 없음)에만 만들고 결과를 만든 브라우저(소유자)에게만 보인다. 줄은 상호·상품·금액·결제 시각(한국 시각)·거래번호(결제 아이디)·제공 방법·철회 조건·문의처이고 인쇄할 수 있다 | `apps/web/lib/receipt.ts` `receiptForOwner`·`receiptFields`, `apps/web/components/premium/PurchaseReceipt.tsx`, `apps/web/app/[locale]/result/[id]/page.tsx` |

주의: 낡은 이름 `charge()` 를 어디에도 쓰지 않는다(A7). 4.2 의 「개인 결과」·「궁합」 블록에 있는 `findPurchase("luck-deep", id)` 줄은 이 task 범위 밖이라 고치지 않는다. 화면은 지금 `findUnlockedPurchase` 를 쓴다. 후속 목록에 적는다.

**batch 2: 4.3 저장소**

| 문장 요지 | 근거 파일(심볼) |
|---|---|
| 인터페이스 줄에 `markPurchaseRefunded` 를 더한다. `purgeExpired` 는 더하지 않는다(판정할 것 3) | `apps/web/lib/db/types.ts` `Store` |
| D1 소제목을 운영·개발 서버로 넓힌다. 이관 목록은 `0001_init.sql`·`0002_purchase_payment.sql`(결제 열)·`0003_purchase_payment_unique.sql`(결제 아이디 부분 unique)·`0004_purchase_consent.sql`(`consented_at`) 넷이다 | `apps/web/migrations/*.sql` 넷 |
| `purchases` 열은 `id`·`product_id`·`target_id`·`transaction_id`·`settled`(0/1)·`paid_at`·`amount`·`payment_id`·`refunded_at`·`consented_at` 이다. 유일 제약은 `unique(product_id, target_id)` 와 결제 아이디가 비어 있지 않은 행끼리만 유일한 부분 인덱스 `purchases_payment_id_unique` 다 | `0001`~`0004` 이관, `apps/web/lib/db/d1.ts` `PurchaseRow` |
| `Purchase` 모양: 금액·결제 아이디·환불 시각·동의 시각은 무료 기간 기록이나 증거 없는 기록에서 비어 있다 | `apps/web/lib/db/types.ts` `Purchase` |
| 바인딩은 `DB` 이고 운영 이름은 `crossfate-db`, 개발 서버 이름은 `crossfate-dev-db`(`env.dev`)다 | `apps/web/wrangler.jsonc` |
| `recordPurchase` 계약을 계층으로 나눠 쓴다. 저장소는 새 행이면 그 행을 돌려준다. 이미 결제 아이디가 붙은 행은 덮지 않고 원래 행을 돌려준다(같은 결제를 다시 불러도 같다). 결제 아이디가 비어 있던 무료 기간 행만 결제 기록으로 올라가며 `paidAt` 도 새로 쓴다. 같은 결제 아이디가 다른 대상에 이미 붙어 있으면 null 이다. `consentedAt` 은 새로 쓰는 행에만 실린다. 저장소는 `duplicate_payment` 를 내지 않는다 | `apps/web/lib/db/types.ts` 주석, `apps/web/lib/db/d1.ts` `recordPurchase`, `apps/web/lib/db/file.ts` `recordPurchase` |
| `duplicate_payment` 는 `settlePayment` 의 결과 코드다. 이미 다른 결제가 있거나 저장 결과의 결제 아이디가 내 것이 아니거나 null 이면 그 코드로 거절한다. 이때 서버 로그에 「중복 결제 기록 거절 paymentId=… productId=… targetId=…」 한 줄을 남긴다 | `apps/web/lib/payment/settle.ts` |
| `markPurchaseRefunded(paymentId, at)` 는 `refunded_at` 하나만 바꾼다. 이미 시각이 있으면 덮지 않고 처음 행을 돌려준다. 그 결제 아이디의 행이 없으면 null 이다. 파일·D1 구현이 함께 지킨다 | `apps/web/lib/db/types.ts`, `apps/web/lib/db/d1.ts`, `apps/web/lib/db/file.ts` |
| 환불 행과 `isUnlocked`: 환불 시각이 있으면 `isUnlocked`·`findUnlockedPurchase` 가 닫힌 것으로 본다. 무료 기간 기록(`settled` 거짓)은 환불하지 않았으면 열린 채다. 환불 행은 결제 아이디를 그대로 갖고 있어 새 결제가 기록되지 않는다. 그래서 `prepare` 가 환불한 대상에서 결제창을 열지 않고 거절한다. 부분 취소 웹훅도 환불로 기록해 잠근다. 둘 다 「지금 코드의 동작」이고 재구매 정책으로 굳히는 문장은 쓰지 않는다 | `apps/web/lib/purchase.ts` `findUnlockedPurchase`·`isRefundedTarget`, `apps/web/lib/payment/webhookOutcome.ts` `recordCancellation` |
| 이관 적용 상태(어느 D1 에 무엇이 들어갔는지)는 적지 않는다. 확인은 `wrangler d1 migrations list <DB 이름> --remote` 이고 개발 서버는 `crossfate-dev-db` 에 `--env dev` 를 붙인다. 이관 순서와 승인은 `AGENTS.md` 배포 절을 가리킨다 | task Notes precheck 항목, `AGENTS.md` 배포 절 |

**batch 3: 새 4.6 결제 보안 정책**

`### 4.6 결제 보안 정책` 을 4.5 끝과 `## 5.` 사이에 붙인다. V4 가 grep 하는 낱말은 `PAYMENT_MODE=dev`·`fail-closed`·`64KB` 셋이다. 「fail-closed」는 영어라 한국어 풀이를 바로 붙인다(예: 「fail-closed. 값이 없으면 열지 않고 막는다」).

| 문장 요지 | 근거 파일(심볼) |
|---|---|
| 포트원 값 네 개(`PORTONE_API_SECRET`·`PORTONE_WEBHOOK_SECRET`·`PORTONE_STORE_ID`·`PORTONE_CHANNEL_KEY`)가 모두 있어야 포트원이다. `PORTONE_CHANNEL_TYPE` 이 정확히 `TEST` 일 때만 테스트 채널이고 아니면 `LIVE` 다. 빈 문자열은 없는 값이다 | `apps/web/lib/payment/config.ts` `resolvePaymentConfig`, `apps/web/lib/__tests__/paymentConfig.test.ts` |
| 값이 하나도 없을 때 개발용(돈을 받지 않고 열어 줌)으로 가는 경우는 둘뿐이다. 하나는 Worker 밖(로컬 `next dev`)이다. 다른 하나는 Worker 바인딩에 정확히 `PAYMENT_MODE=dev` 를 둔 때다(`DEV`나 빈 값은 안 된다). 그 밖에는 비밀을 빠뜨린 배포로 보고 막는다 | `apps/web/lib/payment/config.ts` 머리 주석·`resolvePaymentConfig`, `paymentConfig.test.ts` |
| 일부만 있으면 `PAYMENT_MODE=dev` 가 있어도 막는다 | `paymentConfig.test.ts` 「PAYMENT_MODE 가 dev 여도 포트원 값이 일부 있으면…」 |
| 막는 동안 `prepare` 는 거절한다. `confirm` 은 재시도 불가로 거절한다. 웹훅은 404 다 | `apps/web/lib/purchase.ts` `blockedAdapter`, `apps/web/lib/payment/webhookOutcome.ts` |
| `PAYMENT_MODE` 는 Worker 안에서 바인딩 값만 읽는다. `.env.production` 은 빌드 때 번들에 구워져 `process.env` 로 들어오므로 거기 섞인 값이 운영을 개발용으로 열면 안 되기 때문이다. 포트원 값 다섯 개(필수 네 개와 `PORTONE_CHANNEL_TYPE`)는 바인딩이 먼저고 비어 있으면 `process.env` 에서 읽는다. 「`.env*` 의 값은 무시」라고 일반화해 쓰지 않는다 | `apps/web/lib/payment/config.ts` `pickPaymentEnv`, `paymentConfig.test.ts` `pickPaymentEnv`, `apps/web/.env.example` 머리 주석 |
| 확인 요청 남발 방지: 이 길은 로그인 없이 누구나 부를 수 있다. `confirm` 이 포트원을 부르기 전에 결제 아이디 모양(`^[A-Za-z0-9_-]{1,64}$`)과 대상 존재와 이미 열린 대상을 먼저 거른다. 같은 결제로 열렸으면 다시 묻지 않고 다른 결제가 붙어 있으면 거절한다 | `apps/web/lib/payment/confirm.ts` 머리 주석·`confirmPortonePayment` |
| 웹훅이 직접 돌려주는 코드: 포트원 모드가 아니면 404. 본문이 64KB 를 넘으면 서명 검증보다 먼저 413. 서명이 틀리면 400. 다시 보내면 나을 실패면 500. 그 밖(모르는 type·확인 거절·기록 거절·이미 기록)은 200 | `apps/web/lib/payment/webhookOutcome.ts` `processWebhookRequest`·`processWebhook` |
| 401·403·408·429 는 웹훅이 돌려주는 코드가 아니다. 웹훅 안에서 포트원 조회 API 를 부를 때 받는 응답이다. 이 응답이나 5xx·네트워크 오류가 오면 웹훅이 500 을 돌려 포트원이 다시 보내게 한다. 저장소 예외도 잡지 않아 Next 가 500 을 낸다 | `apps/web/lib/payment/portoneClient.ts` `RETRYABLE_STATUS`, `webhookOutcome.ts` 머리 주석 |
| 웹훅 서명은 Standard Webhooks 규격(`webhook-id`·`webhook-timestamp`·`webhook-signature`)이다. `{id}.{timestamp}.{본문}` 을 HMAC-SHA256 으로 검증하고 시각 오차가 300초를 넘으면 거부한다. 본문 상한은 `WEBHOOK_BODY_LIMIT = 64 * 1024`(65,536바이트)이다. `Content-Length` 를 먼저 보고 읽는 동안에도 센다. 본문은 믿지 않고 결제 아이디만 쓰며 조회가 정본이다 | `apps/web/lib/payment/webhook.ts` `verifyWebhookSignature`·`readLimitedBody`·`parseWebhookPayload`, `apps/web/lib/__tests__/paymentWebhookBody.test.ts` |
| 취소 웹훅(`Transaction.Cancelled`·`Transaction.PartialCancelled`)은 조회한 상태가 `CANCELLED`·`PARTIAL_CANCELLED` 일 때만 `markPurchaseRefunded` 를 부른다. 환불 시각은 포트원이 취소한 때가 아니라 웹훅을 처리한 때다. 구매 행이 없으면 재시도하지 않고 200 에 경고 로그만 남긴다. 부분 취소도 환불로 기록하고 경고 로그를 남긴다(지금 코드의 동작) | `apps/web/lib/payment/webhookOutcome.ts` `recordCancellation`, `apps/web/lib/payment/webhook.ts` `kindOf` |
| `duplicate_payment` 로그는 결제·상품·대상 아이디 세 개만 싣고 구매자 정보는 싣지 않는다. 운영자는 이 로그와 `scripts/ops/reconcile-payments.mjs` 로 이중 결제를 찾는다(4.5 환불 운영을 가리킨다) | `apps/web/lib/payment/settle.ts` `logDuplicate` |
| 동의 시각은 서버가 잡아 서명(HMAC-SHA256. 키는 포트원 API 비밀이고 메시지에 결제 아이디·상품·대상이 든다)한 뒤 `customData` 에 싣는다. 기록하는 쪽이 조회한 결제에서 서명을 확인한 뒤 읽는다. 못 읽어도 결제 확인은 막지 않는다 | `apps/web/lib/payment/consent.ts` |
| 계약 내용은 소유자에게만 보인다. 소유자 판정은 서명 쿠키이고 `OWNER_SECRET` 이 없으면 늘 거짓이라 줄이 보이지 않는다 | `apps/web/lib/receipt.ts` `receiptForOwner`, `apps/web/lib/ownership.ts` `isOwner`·`secret` |
| 4.6 끝에 「근거」 한 줄(위 파일들의 백틱 경로)을 둔다. N절 「근거」 목록은 건드리지 않는다 | 해당 없음 |

주의: 경로는 문장 안에서 첫 언급에만 적고 끝 근거 줄에 모은다. 약관 적용일 날짜와 사용자 확인을 기다리는 기본값(환불 대상 재구매 거절과 부분 환불)은 정책 문장으로 쓰지 않는다.

**batch 4: 4.5 개발 서버 + `AGENTS.md` 한 줄**

| 문장 요지 | 근거 파일(심볼) |
|---|---|
| 개발 서버는 `apps/web/wrangler.jsonc` 의 `env.dev` 블록이다. 주소는 `crossfate-dev.green5940.workers.dev` 이다. `routes` 를 비워 운영 도메인을 가져가지 않고 `workers_dev` 를 켠다. D1 은 `crossfate-dev-db`(바인딩 `DB`, 이관 폴더는 운영과 같은 `migrations`)다. 포트원 테스트 결제와 웹훅을 운영과 떨어진 곳에서 시험하려고 둔다 | `apps/web/wrangler.jsonc` 51~68행 |
| 배포: `cd apps/web && corepack pnpm exec opennextjs-cloudflare build && corepack pnpm exec opennextjs-cloudflare deploy --env dev` | task Notes precheck 항목 (글자 그대로) |
| 이관: `corepack pnpm exec wrangler d1 migrations apply crossfate-dev-db --env dev --remote`. 대기 목록은 `migrations list` 를 같은 인자로 부른다 | task Notes precheck 항목 (글자 그대로) |
| `package.json` scripts 의 `cf:deploy`·`d1:remote` 는 운영(`crossfate-db`)만 가리킨다. 개발 서버용 script 는 없고 개발 서버 명령은 위 CLI 다. `cf:preview`·`d1:local` 은 로컬 프리뷰용이다 | `apps/web/package.json` scripts |
| 위 두 줄은 `opennextjs-cloudflare deploy --help` 의 `-e, --env` 와 `migrations list` 동작만 확인했고 실제 배포로는 검증하지 않았다. `--env dev` 를 빼먹으면 배포는 운영 Worker 로 나간다. 이관 이름을 `crossfate-db` 로 쓰면 운영 D1 이다 | task Notes precheck 항목, 위 scripts |
| 비밀값은 `wrangler secret put <이름> --env dev` 로 개발 서버에만 넣는다. 이름은 `PORTONE_API_SECRET`·`PORTONE_WEBHOOK_SECRET`·`PORTONE_STORE_ID`·`PORTONE_CHANNEL_KEY`·`PORTONE_CHANNEL_TYPE` 과 `OWNER_SECRET` 이다. 테스트 채널 결제를 받으려면 `PORTONE_CHANNEL_TYPE` 을 `TEST` 로 둔다(채널 종류가 다르면 확인에서 거절한다). `OWNER_SECRET` 이 없으면 결과 지우기와 계약 내용이 보이지 않는다 | `apps/web/wrangler.jsonc` 54행 주석, `apps/web/.env.example`, `apps/web/lib/payment/config.ts`, `apps/web/lib/payment/verify.ts` 채널 대조, `apps/web/lib/ownership.ts` |
| 개발 서버는 noindex 다. 요청 호스트가 `crossfate.app`·`www.crossfate.app` 이 아니면 Worker 가 `X-Robots-Tag: noindex, nofollow` 를 붙인다. 정적 자산 응답은 Worker 를 거치지 않아 헤더가 붙지 않는다 | `apps/web/worker.ts` 머리 주석·`fetch`, `apps/web/lib/hostPolicy.ts` |
| 개발 서버 배포에 사용자 승인이 필요한지는 쓰지 않는다(정해진 적이 없다). 운영 승인 규칙 문장은 건드리지 않는다 | task Notes precheck 항목 |
| `AGENTS.md` 「배포」 한 줄: 「운영 배포(`cf:deploy`)…」 bullet 바로 앞에 둔다. 담는 것은 개발 서버 배포·이관 명령(`--env dev` 포함)과 「비밀값도 `--env dev` 로 개발 서버에만」까지다. 끝에 `docs/architecture.md` 4.5 를 가리켜도 된다. 줄 바꿈 없는 bullet 한 줄이어야 `--env dev` 를 든 줄이 정확히 하나 늘어난다 | task Notes precheck 항목 |

**batch 5: 4.5 환불 운영 소절**

4.5 끝(`### 4.6` 앞)에 `#### 환불 운영` 을 붙인다. 요약만 쓰고 사용법과 운영 절차와 종료 코드는 각 스크립트 머리말을 가리킨다.

| 문장 요지 | 근거 파일(심볼) |
|---|---|
| `scripts/ops/refund.mjs` 는 결제 아이디 하나로 포트원 결제를 전액 취소하고 D1 구매 행의 `refunded_at` 에 시각을 남긴다. 그러면 `isUnlocked` 가 거짓이 되어 리포트가 다시 잠긴다 | `scripts/ops/refund.mjs` 머리말, `scripts/ops/refund-run.mjs` `runRefund`, `apps/web/lib/purchase.ts` |
| 기본은 dry-run(읽기만)이고 `--execute` 를 붙여야 바뀐다. `--local` 또는 `--remote` 는 꼭 준다. 개발 D1 은 `--env dev` 다. 포트원 API 비밀은 환경 변수 `PORTONE_API_SECRET` 으로 받고 인자로 받지 않는다 | `scripts/ops/refund.mjs` 머리말 |
| `--orphan` 은 D1 에 행이 없는 이중 결제를 포트원 쪽만 취소한다 | `scripts/ops/refund.mjs` 머리말, `scripts/ops/refund-run.mjs` |
| 종료 코드와 부분 완료 처리(취소 접수만 됐거나 D1 기록이 안 됨)는 머리말을 가리킨다 | `scripts/ops/refund.mjs` 머리말 |
| 포트원 콘솔 등 밖에서 취소해도 취소 웹훅이 같은 기록을 남긴다(4.6) | `apps/web/lib/payment/webhookOutcome.ts` |
| `scripts/ops/reconcile-payments.mjs` 는 포트원에는 결제 완료인데 D1 에 없는 결제를 찾아 보여 준다. 읽기 전용이며 취소하지 않는다. `--from` 이 필수이고 `--until` 을 생략하면 현재보다 10분 앞이다. 같은 대상에 기록된 다른 결제가 있으면 이중 결제로 보이고 없으면 결제만 되고 리포트가 안 열린 건일 수 있다. 취소 명령 예시(`refund.mjs ... --orphan`)를 출력만 한다 | `scripts/ops/reconcile-payments.mjs` 머리말 |
| 에이전트는 사용자 승인 없이 환불 스크립트를 `--remote --execute` 로, 대조 스크립트를 `--remote` 로 돌리지 않는다(각 머리말의 규칙) | `scripts/ops/refund.mjs`, `scripts/ops/reconcile-payments.mjs` 머리말 |

## 4. 검증 매핑

task 파일의 검증 기준이 어느 batch 에서 만족되는지 적는다. 마지막 열은 task 의 V 문구를 그대로 옮겼다. 게이트는 모두 `static` 이다(판정할 것 5). 코드 수정이 없는 문서 task 라 `unit`·`widget`·`integration`·`device` 로 받을 상태가 없다. 모든 batch 에서 게이트 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base f66f0ab` 도 한 번씩 돌려 코드 회귀가 없는지 본다. 명령은 모두 서브셸·파이프·리다이렉트 없는 단일 명령이다. 파일 존재는 Glob 도구로 확인해도 된다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `grep -n "charge()" docs/architecture.md` 가 출력 없이 끝난다(0건). `grep -n -e "### 4.2" -e "### 4.3" docs/architecture.md` 로 4.2 구간 줄 번호를 얻는다. `grep -n -e "prepare" -e "confirm" -e "recordPurchase" -e "/api/payment/webhook" docs/architecture.md` 의 네 낱말이 모두 그 구간 안에 있다 | `grep -n "charge()" docs/architecture.md` 가 0건이고, 4.2 「유료 열기」에 `prepare`·`confirm`·`recordPurchase`·웹훅 경로(`/api/payment/webhook`)가 모두 나온다. <!-- style-exempt: task V1 원문 인용 --> |
| V2 | 5 | static | batch 마다 자기 구간에서 뽑은 백틱 경로를 `test -e "<경로>"` 로 하나씩 돌린다. batch 5 뒤에 새·고친 구간 전체로 최종 실행한다. 없는 것이 0건이어야 한다. 반드시 들어가는 경로는 `apps/web/migrations/0003_purchase_payment_unique.sql`·`scripts/ops/refund.mjs`·`scripts/ops/reconcile-payments.mjs`·`apps/web/lib/payment/config.ts`·`apps/web/lib/payment/webhook.ts` 다. 출력은 PR 본문에 붙일 재료다 | 문서에 백틱으로 적은 파일 경로와 스크립트 이름이 모두 실제로 있다. 문서의 새·고친 구간에서 뽑은 경로 목록을 `test -e` 로 돌려 없는 것이 0건인 출력을 PR 본문에 붙인다(`apps/web/migrations/0003_purchase_payment_unique.sql`, `scripts/ops/` 아래 두 스크립트, `apps/web/lib/payment/config.ts` 등). |
| V3 | 2 | static | 4.3 의 확인 명령이 `AGENTS.md` 배포 절의 `wrangler d1 migrations list <DB 이름> --remote` 형태와 같다(`AGENTS.md` 쪽은 앞에 `npx` 가 붙는다). `grep -n "migrations list" AGENTS.md docs/architecture.md` 로 대조한다. `crossfate-dev-db` 가 `apps/web/wrangler.jsonc` 에도 있다 | 문서에 적힌 명령 이름이 `apps/web/package.json` 의 scripts 와 `wrangler.jsonc` 의 `env.dev` 에 실제로 있다. 개발 서버 배포 절차에 쓰인 `--env dev` 명령, 개발 D1 이름 `crossfate-dev-db`, 개발 주소가 `wrangler.jsonc` 의 값과 글자까지 같은 것을 `grep` 출력으로 확인한다. `AGENTS.md` 「배포」에 `--env dev` 가 들어간 줄이 정확히 1개 더 생겼다. |
| V3 | 4 | static | (a) 문서가 scripts 이름으로 적은 `cf:deploy`·`d1:remote`·`d1:local`·`cf:preview` 가 `grep -n -e "cf:deploy" -e "d1:remote" -e "d1:local" -e "cf:preview" apps/web/package.json` 에 있다. (b) 개발 서버 명령은 scripts 가 아니라 task 가 준 CLI 두 줄과 글자까지 같은지 본다. (c) `grep -n -e "crossfate-dev-db" -e "crossfate-dev.green5940.workers.dev" -e "\"dev\"" apps/web/wrangler.jsonc` 와 `grep -n -e "crossfate-dev-db" -e "crossfate-dev.green5940.workers.dev" -e "--env dev" docs/architecture.md AGENTS.md` 의 값이 같다. (d) `grep -c -e "--env dev" AGENTS.md` 가 1(수정 전 0)이다. `git diff --stat f66f0ab -- AGENTS.md` 가 `1 insertion(+)` 이다 | 문서에 적힌 명령 이름이 `apps/web/package.json` 의 scripts 와 `wrangler.jsonc` 의 `env.dev` 에 실제로 있다. 개발 서버 배포 절차에 쓰인 `--env dev` 명령, 개발 D1 이름 `crossfate-dev-db`, 개발 주소가 `wrangler.jsonc` 의 값과 글자까지 같은 것을 `grep` 출력으로 확인한다. `AGENTS.md` 「배포」에 `--env dev` 가 들어간 줄이 정확히 1개 더 생겼다. |
| V4 | 3 | static | `grep -n -e "PAYMENT_MODE=dev" -e "fail-closed" -e "64KB" docs/architecture.md` 세 낱말이 4.6 구간 안에 모두 있다. 코드 쪽은 `grep -n "WEBHOOK_BODY_LIMIT = 64 \* 1024" apps/web/lib/payment/webhook.ts` 와 `grep -n "PAYMENT_MODE" apps/web/lib/payment/config.ts` 로 문서 문장과 대조한다. 코드와 다른 문장이 나오면 코드를 기준으로 문서를 고친다 | 결제 보안 정책 절에 `PAYMENT_MODE=dev`, fail-closed, 웹훅 64KB 상한이 있고, 그 값이 `lib/payment/config.ts`·`lib/payment/webhook.ts` 의 코드(`WEBHOOK_BODY_LIMIT = 64 * 1024`)와 일치한다. 코드와 다른 문장이 나오면 코드를 기준으로 고친다. <!-- style-exempt: task V4 원문 인용 --> |

추가로 스스로 확인하는 것(V 가 아니라 회귀 방지): `git diff -U0 f66f0ab -- docs/architecture.md` 의 `@@` 줄이 머리 `last-reviewed` 와 4.2 「유료 열기」와 4.3 과 4.5 와 4.6 구간에만 있다. 5절 ADR 인덱스와 N절과 4.2 의 다른 블록과 4.4 표에는 없다.

## 5. 리스크·트레이드오프

- 리스크: 문서 문장이 코드와 어긋난 채 나간다. 문서 task 의 가장 큰 위험이다. 이번 문서는 결제 확인 규칙·응답 코드·설정 판정처럼 정확해야 하는 값이 많다.
  - 대응: 3절 근거 표의 파일을 워커가 문장마다 다시 열어 대조한다. 근거를 못 찾은 문장은 빼고 Notes 에 남긴다. task precheck 가 이미 바로잡은 세 곳(웹훅 401·403·408·429 의 주체, `.env*` 무시의 범위, `recordPurchase` 의 계층)은 쓰기 전에 코드를 한 번 더 연다.
- 리스크: 이 문서가 결제 정책(재구매 거절·부분 환불)을 굳히는 것처럼 읽힌다. 사용자 확인을 기다리는 기본값이다.
  - 대응: 「지금 코드의 동작은 이렇다」로 적는다. 정책 판단 어휘(「한다」「해야 한다」)를 피한다. 약관 적용일 날짜는 옮기지 않는다.
- 리스크: 개발 서버 CLI 두 줄이 틀릴 수 있다(실제 배포로 검증하지 않음).
  - 대응: 문서에 검증 범위(도움말과 `migrations list` 만)와 `--env dev` 누락 경고를 같이 적는다. 첫 개발 서버 배포에서 사람이 확인한다.
- 리스크: PR #35 와 충돌하고 머지 순서에 따라 V1 이 깨진다(판정 요약 「남은 위험」).
  - 대응: PR 본문에서 알린다. 이 task 는 SVG 로 바꾸지 않는다.
- 리스크: `AGENTS.md` 는 매 턴 자동으로 읽히는 파일이라 줄 하나도 컨텍스트 비용이다.
  - 대응: 한 줄로 끝내고 상세는 `docs/architecture.md` 4.5 를 가리킨다.
- 리스크: 이관 적용 상태를 적지 않으므로 읽는 사람이 현재 어느 D1 에 무엇이 적용됐는지 문서만으로 모른다.
  - 대응: 의도한 것이다(쓰는 순간 낡는다). 확인 명령을 적었다.
- 공용 심볼 fan-in: graphify skip 사유: 코드 파일을 수정하지 않는 문서 task 이고 새 export 가 없다. 이 worktree 에서는 graphify MCP 도 hook 이 막는다.
- 후보 단일성: 대상 파일이 `docs/architecture.md` 와 `AGENTS.md` 로 task 가 직접 지정해 후보가 갈리지 않는다.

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
| 1 | V1 충족 · static `grep -n "charge()" docs/architecture.md` 출력 없음(0건). `prepare`·`confirm`·`recordPurchase`·`/api/payment/webhook` 네 낱말이 4.2 구간(115~195행) 안 164~189행에 모두 있음<br>V2(이 batch 구간) 충족 · static 새 구간 백틱 파일 경로 16개를 `test -e` 로 확인해 없는 것 0건. 15개는 `test -e` 종료 코드 0이고 대괄호 경로 하나(`apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts`)는 Bash 가 거부해 Glob 으로 실재 확인. `/result/{id}`·`/api/payment/webhook` 같은 주소와 `@portone/browser-sdk/v2`(`apps/web/package.json` 의존성에서 확인)는 파일 경로가 아니라 뺌<br>V3·V4 는 이 batch 몫이 아님<br>래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base f66f0ab` green (`GATE_VERIFY_RESULT=green checks=5 sha=d0bb4ef`, install·test·typecheck·lint·build 모두 ok) | skip: 코드 파일을 고치지 않는 문서 task 이고 export 변경이 없다(`docs/architecture.md` 만 수정). 이 worktree 에서는 graphify MCP 도 hook 이 막는다 | 판별자는 V1 의 `charge()` 문자열이다. 기준 커밋에서 `git grep -n "charge()" f66f0ab -- docs/architecture.md` 가 160행에서 1건(red). 고친 뒤 `grep -n "charge()" docs/architecture.md` 는 0건(green) | 테스트: 미작성 — 코드를 고치지 않는 문서 task 라 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)을 새로 쓰거나 고치지 않음. 확인은 일회성 `grep`·`test -e` (판정 요약 5)<br>테스트 이름: 제목 0개 대조, 걸린 것 없음 (테스트 파일 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 (새 4.2 구간을 §1 점검표로 훑어 연결어미 뒤 쉼표 2곳을 고쳤고 한자 문자는 0건) |
| 2 | V2(이 batch 구간) 충족 · static 4.3 의 새·고친 구간 백틱 파일 경로 12개를 `test -e` 로 하나씩 확인해 없는 것 0건(`apps/web/lib/db/types.ts`·`apps/web/migrations/` 와 `0001`~`0004` 이관 파일 넷·`apps/web/wrangler.jsonc`·`apps/web/lib/db/d1.ts`·`apps/web/lib/db/file.ts`·`apps/web/lib/payment/settle.ts`·`apps/web/lib/purchase.ts`·`AGENTS.md`. `0003_purchase_payment_unique.sql` 포함). 대괄호 경로는 이 구간에 없음<br>V3(batch 2 행) 충족 · static `grep -n "migrations list" AGENTS.md` 는 116행 `npx wrangler d1 migrations list crossfate-db --remote`, `grep -n "migrations list" docs/architecture.md` 는 218행 `wrangler d1 migrations list <DB 이름> --remote` 로 `npx` 만 다르고 같은 형태. `grep -n "crossfate-dev-db" apps/web/wrangler.jsonc` 는 62행 `"database_name": "crossfate-dev-db"` 로 문서 값과 글자까지 같음<br>V1·V4 와 V3 의 batch 4 행은 이 batch 몫이 아님<br>래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base f66f0ab` green (`GATE_VERIFY_RESULT=green checks=5 sha=9e527b6`, install·test·typecheck·lint·build 모두 ok) | skip: 코드 파일을 고치지 않는 문서 task 이고 export 변경이 없다(`docs/architecture.md` 만 수정). 이 worktree 에서는 graphify MCP 도 hook 이 막는다 | 판별자는 4.3 의 `markPurchaseRefunded`·`consented_at`·`0003`·`0004` 가 문서에 들어갔는지다. 기준 커밋 4.3 에는 네 낱말이 모두 없었다(인터페이스 줄은 `findPurchase`·`recordPurchase` 까지, 이관은 `0001`·`0002` 둘, `purchases` 열은 `refunded_at` 까지). 고친 뒤 `git diff -U0 -- docs/architecture.md` 가 4.3 인터페이스 줄·D1 목록·`purchases` 열·바인딩 줄·새 계약 bullet 에서만 `@@` 를 가짐 | 테스트: 미작성 — 코드를 고치지 않는 문서 task 라 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)을 새로 쓰거나 고치지 않음. 확인은 일회성 `grep`·`test -e` (판정 요약 5)<br>테스트 이름: 제목 0개 대조, 걸린 것 없음 (테스트 파일 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 (새 4.3 구간을 §1 점검표로 훑었고 연결어미 뒤 쉼표 0곳, 한자 문자 0건. 코드 확인 중 `recordPurchase` 의 null 반환과 `duplicate_payment` 조건 문장을 `settle.ts` 에 맞춰 한 번 다시 썼음) |
| 3 | V4 충족 · static `grep -n -e "PAYMENT_MODE=dev" -e "fail-closed" -e "64KB" docs/architecture.md` 가 4.6 구간(251~276행) 안 256·257행(`PAYMENT_MODE=dev`·`fail-closed` 와 한국어 풀이), 263·269행(`64KB`)에서 세 낱말을 모두 찾음. `grep -n "WEBHOOK_BODY_LIMIT = 64 \* 1024" apps/web/lib/payment/webhook.ts` 는 70행 `export const WEBHOOK_BODY_LIMIT = 64 * 1024;`, `grep -n "PAYMENT_MODE" apps/web/lib/payment/config.ts` 는 46행 `env.PAYMENT_MODE === "dev"`·79행 `bound ? bound.PAYMENT_MODE : processEnv.PAYMENT_MODE` 로 문서 문장(정확히 `dev` 일 때만, Worker 안에서는 바인딩만)과 같음<br>V2(이 batch 구간) 충족 · static 4.6 의 백틱 파일 경로 16개와 `apps/web/.env.production` 을 `test -e` 로 하나씩 확인해 없는 것 0건(대괄호 경로 없음. `scripts/ops/reconcile-payments.mjs`·`apps/web/lib/payment/config.ts`·`apps/web/lib/payment/webhook.ts` 포함)<br>precheck 세 곳은 쓰기 전에 코드로 다시 확인: (1) `portoneClient.ts` 5행 `RETRYABLE_STATUS = [401, 403, 408, 429]` 와 `webhookOutcome.ts` 82행 `fetched.retryable ? 500 : 200`, (2) `config.ts` 71~79행 `pickPaymentEnv`(포트원 값은 `bound?.[name] \|\| processEnv[name]`, `PAYMENT_MODE` 만 바인딩 전용), (3) `settle.ts` 의 `duplicate_payment` 결과 코드와 `logDuplicate`<br>V1·V3 는 이 batch 몫이 아님<br>래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base f66f0ab` green (`GATE_VERIFY_RESULT=green checks=5 sha=02d670a`, install·test·typecheck·lint·build 모두 ok) | skip: 코드 파일을 고치지 않는 문서 task 이고 export 변경이 없다(`docs/architecture.md` 만 수정). 이 worktree 에서는 graphify MCP 도 hook 이 막는다 | 판별자는 V4 의 세 낱말이다. 기준 커밋에서 `git grep -n -e "PAYMENT_MODE=dev" -e "fail-closed" -e "64KB" f66f0ab -- docs/architecture.md` 는 출력 없음(red). 고친 뒤 같은 `grep` 은 4개 줄이 모두 4.6 안(green). `git diff -U0` 는 `@@ -250,0 +251,26 @@` 한 덩어리로 26줄 추가뿐이라 4.5 기존 문장과 다른 절은 그대로 | 테스트: 미작성 — 코드를 고치지 않는 문서 task 라 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)을 새로 쓰거나 고치지 않음. 확인은 일회성 `grep`·`test -e` (판정 요약 5)<br>테스트 이름: 제목 0개 대조, 걸린 것 없음 (테스트 파일 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 (새 4.6 구간을 §1 점검표로 훑었고 연결어미 뒤 쉼표 0곳, 한자 문자 0건. 코드 확인 중 `duplicate_payment` 로그 주어가 앞 문장에 없던 한 곳을 고쳤음) |
| 4 | V3(batch 4 행) 충족 · static (a) `grep -n -e "cf:deploy" -e "d1:remote" -e "d1:local" -e "cf:preview" apps/web/package.json` 이 11~14행의 `cf:preview`·`cf:deploy`·`d1:local`·`d1:remote` 넷을 모두 냄. 문서가 scripts 이름으로 적은 것과 같음<br>(b) `grep -n -e "crossfate-dev-db" -e "crossfate-dev.green5940.workers.dev" -e "\"dev\"" apps/web/wrangler.jsonc` 가 51행 주석(`crossfate-dev.green5940.workers.dev`)·56행 `"dev"`·62행 `"database_name": "crossfate-dev-db"` 를 냄. 문서 251행의 주소와 D1 이름이 글자까지 같음<br>(c) 문서 쪽 대조는 `-e "--env dev"` 를 단 Bash `grep` 이 allowlist 에서 거부돼 같은 패턴을 Grep 도구로 돌림. `docs/architecture.md` 에서 251행(주소·`crossfate-dev-db`)·252행(배포 `... deploy --env dev`)·253행(이관 `... migrations apply crossfate-dev-db --env dev --remote`)·256·257행이 나옴. `AGENTS.md` 에서는 120행 한 줄에 `crossfate-dev-db`·`--env dev` 가 나옴. 배포·이관 두 줄은 task Notes precheck 가 준 글자와 같음<br>(d) 마찬가지로 Grep 도구 count 모드로 `--env dev` 가 든 `AGENTS.md` 줄 수 1. `git diff --stat f66f0ab -- AGENTS.md` 가 `1 file changed, 1 insertion(+)`<br>V2(이 batch 구간) 충족 · static 새 구간 백틱 파일 경로 `apps/web/wrangler.jsonc`·`apps/web/package.json`·`apps/web/worker.ts`·`apps/web/lib/hostPolicy.ts`·`docs/architecture.md` 를 `test -e` 로 하나씩 확인해 없는 것 0건(대괄호 경로 없음)<br>V1·V4 와 V3 의 batch 2 행은 이 batch 몫이 아님<br>래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base f66f0ab` green (`GATE_VERIFY_RESULT=green checks=5 sha=b4aa77c`, install·test·typecheck·lint·build 모두 ok) | skip: 코드 파일을 고치지 않는 문서 task 이고 export 변경이 없다(`docs/architecture.md`·`AGENTS.md` 만 수정). 이 worktree 에서는 graphify MCP 도 hook 이 막는다 | 판별자는 V3 (d) 의 `AGENTS.md` 줄 수다. 기준 커밋 `AGENTS.md` 에는 개발 서버 주소가 없고(`git grep -n -e "crossfate-dev.green5940.workers.dev" f66f0ab -- AGENTS.md` 출력 없음) 처음 읽을 때도 `--env dev` 가 든 줄이 없었다(수정 전 0). 고친 뒤 1이고 diff 가 1 insertion(green). `git diff -U0` 가 `docs/architecture.md` 에서 `@@ -249,0 +250,9 @@` 한 덩어리(4.5 끝, 새 bullet 1개와 하위 8개)뿐이라 4.5 기존 문장은 그대로 | 테스트: 미작성 — 코드를 고치지 않는 문서 task 라 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)을 새로 쓰거나 고치지 않음. 확인은 일회성 `grep`·`test -e` (판정 요약 5)<br>테스트 이름: 제목 0개 대조, 걸린 것 없음 (테스트 파일 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 (새 4.5 구간과 `AGENTS.md` 한 줄을 §1 점검표로 훑었고 연결어미 뒤 쉼표 0곳, 한자 문자 0건. 코드 확인 후 `결제 확인이 거절한다` 를 `결제 확인에서 거절한다` 로 한 곳 고쳤음) |
| 5 | V2(이 batch 구간) 충족 · static `#### 환불 운영`(260~272행)의 백틱 파일 경로 `scripts/ops`(폴더)·`scripts/ops/refund.mjs`·`scripts/ops/refund-run.mjs`·`scripts/ops/refund-adapters.mjs`·`scripts/ops/reconcile-payments.mjs`·`apps/web/lib/purchase.ts` 6개를 `test -e` 로 하나씩 확인해 없는 것 0건<br>V2(전 구간 최종) 충족 · static `git diff f66f0ab -- docs/architecture.md AGENTS.md` 의 추가·변경 줄에서 백틱 파일 경로 42개를 뽑아 `test -e` 를 하나씩 돌려 있음 42·없음 0. 대괄호 경로 하나는 Bash 가 거부하는 모양이라 Glob 으로 확인했다. 목록: `apps/web/lib/purchase.ts`, `apps/web/lib/payment/env.ts`, `apps/web/components/Paywall.tsx`, `apps/web/app/actions.ts`, `apps/web/lib/unlock.ts`, `apps/web/lib/payment/consent.ts`, `apps/web/components/premium/CheckoutForm.tsx`, `apps/web/app/api/payment/return/[locale]/[productId]/[targetId]/route.ts`(Glob), `apps/web/lib/payment/confirm.ts`, `apps/web/lib/payment/portoneClient.ts`, `apps/web/lib/payment/verify.ts`, `apps/web/lib/payment/settle.ts`, `apps/web/app/api/payment/webhook/route.ts`, `apps/web/lib/payment/webhookOutcome.ts`, `apps/web/components/premium/PurchaseReceipt.tsx`, `apps/web/lib/receipt.ts`, `apps/web/lib/db/types.ts`, `apps/web/migrations`, `apps/web/migrations/0001_init.sql`, `apps/web/migrations/0002_purchase_payment.sql`, `apps/web/migrations/0003_purchase_payment_unique.sql`, `apps/web/migrations/0004_purchase_consent.sql`, `apps/web/wrangler.jsonc`, `apps/web/lib/db/d1.ts`, `apps/web/lib/db/file.ts`, `AGENTS.md`, `apps/web/package.json`, `apps/web/worker.ts`, `apps/web/lib/hostPolicy.ts`, `scripts/ops`, `scripts/ops/refund.mjs`, `scripts/ops/refund-run.mjs`, `scripts/ops/refund-adapters.mjs`, `scripts/ops/reconcile-payments.mjs`, `apps/web/lib/payment/config.ts`, `apps/web/lib/payment/webhook.ts`, `apps/web/lib/ownership.ts`, `apps/web/lib/__tests__/paymentConfig.test.ts`, `apps/web/lib/__tests__/paymentWebhookBody.test.ts`, `apps/web/.env.example`, `apps/web/.env.production`, `docs/architecture.md`. 파일 경로가 아닌 `/api/payment/webhook`·`/result/{id}`·`/match/{id}`·`@portone/browser-sdk/v2`·`?pay=failed`·`crossfate-dev.green5940.workers.dev` 는 뺐다. ASCII 블록의 짧은 경로(`components/Paywall.tsx` 등)는 `apps/web` 아래 같은 파일이라 위 목록에 든다<br>V1 충족(회귀 확인) · static `grep -c "charge()" docs/architecture.md` 출력 0<br>변경 구간 확인 충족 · `git diff -U0 f66f0ab -- docs/architecture.md` 의 `@@` 가 6행(머리 `last-reviewed`)·158~174행과 177~191행(4.2 「유료 열기」, 4.2 는 115~195행)·199~218행(4.3, 196~221행)·250~297행(4.5 끝 개발 서버 bullet·`#### 환불 운영`·4.6) 뿐이다. 4.4 표(222~235행)·5절(299행~)·N절(322행~)에는 없다<br>`--env dev` 줄 수는 batch 4 와 같다(`git diff --stat f66f0ab -- AGENTS.md` 1 insertion)<br>래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base f66f0ab` green (`GATE_VERIFY_RESULT=green checks=5 sha=6ab7e29`, install·test·typecheck·lint·build 모두 ok) | skip: 코드 파일을 고치지 않는 문서 task 이고 export 변경이 없다(`docs/architecture.md` 만 수정). 이 worktree 에서는 graphify MCP 도 hook 이 막는다 | 판별자는 4.5 의 `환불 운영` 소절과 `reconcile-payments` 언급이다. 기준 커밋에서 `git grep -n -e "환불 운영" -e "reconcile-payments" f66f0ab -- docs/architecture.md` 는 출력 없음(red). 고친 뒤 `#### 환불 운영`(260행)과 4.6 의 포인터가 생겨 두 낱말이 문서에 있음(green). 승인 문장은 두 머리말에 실제로 있다: `scripts/ops/refund.mjs` 31행 "에이전트는 사용자 승인 없이 --remote --execute 를 돌리지 않는다." `scripts/ops/reconcile-payments.mjs` 35행 "에이전트는 사용자 승인 없이 --remote 로 돌리지 않는다." | 테스트: 미작성 — 코드를 고치지 않는 문서 task 라 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)을 새로 쓰거나 고치지 않음. 확인은 일회성 `grep`·`test -e` (판정 요약 5)<br>테스트 이름: 제목 0개 대조, 걸린 것 없음 (테스트 파일 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 (새 `환불 운영` 소절을 §1 점검표로 훑었고 연결어미 뒤 쉼표 0곳, 한자 문자 0건. 전 구간 `-o` 검색에서 쉼표가 걸린 두 줄(192·243행)은 이 task 이전 문장) |

## N. Notes

- PR 본문에 붙일 재료: (1) V2 의 `test -e` 출력(없는 것 0건). (2) V3 의 `grep` 출력 세 가지와 `AGENTS.md` 변경이 `1 insertion(+)` 인 `git diff --stat`. (3) 개발 서버 CLI 두 줄이 실제 배포로 검증되지 않았다는 경고. (4) PR #35 충돌 안내. (5) 후속 목록.
- 후속 목록(이번에 고치지 않는 낡은 곳): `docs/architecture.md` 3절 폴더 트리, 4절 모듈 표, 4.4 라우트 표(`lib/payment`·`app/api/payment`·`scripts/ops`·`[locale]` 이 없음), 4.3 `Store` 줄의 `purgeExpired`, `apps/web/lib/purchase.ts` 머리 주석. 이 문서를 쓰다 더 찾은 것이 하나 있다. 4.2 「개인 결과」·「궁합」 블록의 `findPurchase("luck-deep", id)`·`findPurchase("match-deep", id)` 줄이 지금 화면 코드(`findUnlockedPurchase`)와 다르다. 화면은 환불 행을 닫힌 것으로 본다.
- 이 문서를 쓰는 단계에서는 git add·commit·push·PR 을 하지 않았다. 위 batch 의 커밋은 승인 뒤 워커 단계의 몫이다.
- 이 환경에서 쓰지 못한 것: Bash(`gh`, `verify_gate_mapping.py`)가 거부돼 PR #35 상태와 게이트 배정 스크립트를 확인하지 못했다. 영향 파일 경로는 Glob·Read 로, 배정은 손으로 대조했다.
- 착수 지점: f66f0ab
