<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-12
last-reviewed: 2026-10-12
status: active
epic-key: open-to-unlock
task-id: TASK-8
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-8.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related:
  - .planning/epics/payment-launch/tasks/TASK-6.md
supersedes: null
superseded-by: null
---

# Impl: TASK-8 이 에픽의 열어보기 배포 체크리스트(배포 순서와 네 항목)와 지침 대조 기록 양식을 둔다

## 판정 요약

- 만드는 것: 코드 없이 문서 둘이다. batch 1 이 `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md`(지침 대조 기록 양식. 판정·날짜 칸은 비움)를 만들고 batch 2 가 `.planning/epics/open-to-unlock/deploy-checklist.md`(배포 순서 다섯 단계, 네 항목의 상태·확인 시각·근거 칸, 운영 규칙, 읽기 전용 조회 명령, 월 대조 기록 표)를 만든다. 두 파일에 들어갈 전문은 N절 「두 산출물 골격」에 적었고 V5 대응표도 N절에 있다. PR 본문에는 이 표를 그대로 옮긴다.
- 지금 판정할 것:
  1. V6 의 비교 기준을 `main` 이 아니라 cut base `origin/epic/open-to-unlock` 으로 읽는다(원문: `tasks/TASK-8.md` 4절 V6 의 `git diff --name-only main`). 근거 넷이다. (a) 이 브랜치는 `origin/epic/open-to-unlock` 에서 잘랐고 PR base 도 그 브랜치라 PR 이 더하는 변경은 그 브랜치 대비로만 보인다. (b) main 대비 diff 에는 에픽에 이미 머지된 다른 task 의 파일이 섞여 102개가 나온다(2026-10-12 `git diff --name-only origin/main` 값). (c) 이 worktree 에는 로컬 `main` 브랜치가 없어 원문 명령은 `fatal: ambiguous argument 'main'` 으로 끝난다. (d) 하네스 구현 문서 `impl/TASK-8.md` 가 같은 PR 에 커밋된다. 같은 에픽 TASK-0b 의 머지 PR 도 `.planning` 아래에서 `impl/TASK-0b.md` 한 파일만 담았다(`git diff --name-only 742b716^1 742b716 -- .planning` 으로 확인). 그래서 V6 을 "cut base 대비 변경이 두 파일과 하네스 구현 문서 한 줄뿐" 으로 읽는다. 명령은 `git diff --name-only origin/epic/open-to-unlock...HEAD -- . ':!.planning/epics/open-to-unlock/impl/TASK-8.md'` 이고 정확히 두 줄이 나와야 한다. 이 task 가 두 문서 밖을 건드리지 않는다는 V6 의 뜻은 그대로다. 다만 V 원문과 달라지는 결정이라 사람 확인 대상이다. 무인 모드에서는 draft PR 로 보낸다.
  2. ADR-0003 원문(Product `decisions/adr/0003-open-step-deployment.md`, 승인 blob `a5ef01dd8927ce5b34d2f24b8f04300a2476a802`)은 이 worktree 에 없다. Product 저장소를 찾지 않았다. 정본은 task 파일과 `context/TASK-0a.md` 의 사본으로 삼았다. 2.3 절이 ADR-0003 2절·3절·N절 원문 사본이고 3.3 절이 6절 원문 사본이며 4절이 Source 실제 배치 표다. 사본 sha256 은 `04d3aafbce1b85a4e8b7e37ee6132863f88e81d99381db63b5ae318be6d153e9` 이다(context 1절). 원문과 사본이 다르면 원문이 이긴다고 context 가 적었으므로 그때 체크리스트 문장을 고친다.
  3. 체크리스트가 가리키는 스크립트와 명령이 이 cut base 에 어디까지 있는지 확인했다. 없는 것은 task 명세의 이름을 그대로 쓴다.
     - `apps/web/scripts/ops/backfill-opened-at.ts`·`unopened-rate.ts`·`refunded-after-open.ts`: 파일은 있다. TASK-0a 스텁이라 인자를 읽지 않고 안내 한 줄을 낸 뒤 종료 코드 1 로 끝난다. 체크리스트는 ADR-0003 6절 인자 꼴(`--deployed-at <D>`)만 쓴다. `.ts` 를 터미널에서 돌리는 방법은 TASK-6 이 정한다고 context 4절이 적었으므로 실행 접두를 박지 않는다.
     - 마이그레이션 0005: `apps/web/migrations/` 에는 0004 까지만 있다. `0005_open_step_columns.sql` 은 아직 없고 이름은 ADR-0003 6절을 따른다.
     - 환불 스크립트 새 판: `scripts/ops/refund.mjs` 는 payment-launch 판이라 `--inquiry-at` 이 없다. 새 판이 같은 경로에 서리라는 context 4절 권고에 따라 이 경로를 가리킨다.
     - `d1:remote`: `apps/web/package.json` 에 있고 `wrangler d1 migrations apply crossfate-db --remote` 를 부른다. 운영 D1 이름 `crossfate-db` 는 `apps/web/wrangler.jsonc` 에서 확인했다.
     - 조회 명령의 표·열: `purchases` 표의 `product_id`·`settled`·`paid_at` 은 `0001_init.sql` 에서 `refunded_at` 은 `0002_purchase_payment.sql` 에서 확인했다. `opened_at` 은 0005 가 더할 열이라 이 base 에 없고 ADR-0003 이름을 쓴다.
  4. V5 대응표를 만들 TC 관측 항목은 `context/TASK-0b.md` 2절의 TC-open-to-unlock-029·030·039 원문에서 찾았다. task 문장만으로 표를 만들지 않았다. 표는 N절 「V5 대응표」에 있다.
  5. 두 문서는 frontmatter 없이 H1 으로 시작하는 평문으로 쓴다. payment-launch 의 `measurements/` 기록 둘이 같은 꼴이고 `_frontmatter.md` 의 doc-type 목록에 맞는 값이 없다. 새 doc-type 을 지어내지 않았다(1절 A4). `_conventions.md` 1절은 모든 문서에 frontmatter 를 요구하므로 이 선택이 틀리면 첫 줄에 frontmatter 를 더하면 된다.
- 남은 위험:
  - V5 는 `device` 만 받는 V 다. TC-029·030 은 열어보기 단계 운영 배포 뒤에 039 는 지침 대조 기록 확정 뒤에 사람이 서명하므로 이 PR 이 열린 때는 확인할 수 없다. 기계로 하는 `static` 행은 대응표가 가리키는 칸 이름이 두 문서에 실제로 있는지만 본다.
  - (2)·(5) 가 말하는 "main 커밋" 이 epic 브랜치 흐름에서 성립하는지는 이 task 가 정하지 못한다(아래 미결 사안).
  - 두 파일이 `.planning/epics/open-to-unlock/` 의 task·context 밖 경로다. Product `pipeline.yaml` 의 엔지니어 소스 쓰기 범위에 이 경로가 없으면 S4b 검증이 `scope_violation` 으로 막는다(`tasks/TASK-8.md` 3절). 그때는 사람이 범위 줄을 고치거나 두 파일을 직접 커밋한다.
  - 체크리스트의 세 운영 스크립트 인자는 ADR-0003 6절만 근거다. 구현 task 가 인자 이름을 바꾸면 체크리스트가 어긋난다(5절 R1).
  - `verify_gate_mapping.py open-to-unlock TASK-8` 이 task 의 V 줄 꼴을 못 읽어 `skipped` 로 끝났다. 판정을 안 한 것이라 통과로 세지 않고 4절을 손으로 맞대어 확인했다. 사유와 대체 확인은 5절 끝 「게이트 매핑 검사 결과」에 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| (2)·(5) 가 말하는 "main 커밋" 이 epic 브랜치 흐름에서 성립하는지 | PO 또는 epic 브랜치를 main 에 올리는 방식을 정하는 사람 | epic 을 한 번에 main 에 합치면 TASK-7 머지 커밋은 main 에 없다. TASK-7 까지만 먼저 main 에 올리는 방식(분할 머지나 순서 유지)을 정해 알려 주면 (2)·(5) 문장이 그대로 쓰인다. 정해지기 전에도 두 문서는 만들 수 있다. 체크리스트는 조상 관계를 `git merge-base --is-ancestor` 로 확인하게 해 올리는 방식과 상관없이 조건을 기계로 본다 |

## 1. 가정·전제

- A1: 쓰는 곳은 `.planning/epics/open-to-unlock/` 아래 문서 셋(산출물 둘과 이 구현 문서)뿐이다. `apps/web/**`·`scripts/**`·`packages/**`·`tasks/`·`context/`·`brief.md`·payment-launch 의 `tasks/TASK-6.md` 와 `measurements/` 기존 기록은 읽기만 했고 고치지 않는다.
- A2: 정본은 task 파일과 `context/TASK-0a.md`·`context/TASK-0b.md` 다. ADR-0003 원문은 이 worktree 에 없어 찾지 않았다(판정 요약 2번). 다른 TASK 파일과 `tasks/INDEX.md` 는 읽지 않았다.
- A3: V5 대응표의 관측 항목은 `context/TASK-0b.md` 2절 TC 본문에서 가져왔다. 표 열은 TC·관측 항목·확인하는 칸·서명에 옮겨 적는 값 넷이다.
- A4: 두 문서는 payment-launch `measurements/` 기록처럼 frontmatter 없는 평문이다. 그 기록의 H2 는 `환경`·`절차`·`결과`·`판정` 이었고 이 task 의 두 문서는 운영자가 칸을 채우는 문서라 칸 표를 중심으로 짠다.
- A5: 경로는 task 2절 그대로다. `deploy-checklist.md` 는 ADR-0003 N절이 가정으로 둔 경로이고 S4a 가 payment-launch 배치를 보고 그대로 두기로 했다(`context/TASK-0a.md` 4절 마지막 행).
- A6: 배포 시각 D 는 한 곳에만 적는다. 3.4 `열어보기 단계 운영 배포` 의 `근거 1 배포 시각 D` 칸이다. 단계 (4)·운영 규칙·월 대조 기록은 그 칸을 가리키고 값을 복사하지 않는다. D' 로 고칠 때 한 곳만 고치면 된다. 옛 값을 잃지 않게 3.4 에 「D 변경 이력」 표를 둔다. 이 표는 task 명세에 없는 추가이고 ADR-0003 2절의 "체크리스트의 D 를 D' 로 고친다" 를 지키면서 옛 D 를 남기려는 것이다.
- A7: 3.3 `개정 약관 운영 배포` 의 확인 시각은 ADR-0003 2절 2번대로 (2) 의 배포가 운영에 선 시각이다. 근거 칸에는 배포 sha 와 AC-open-to-unlock-020 확인(운영 환불 정책 페이지의 절과 세 문장을 본 결과와 시각)을 적는다. 이 확인은 (4) 보다 먼저 끝낸다고 (2) 절에 적어 "확인 시각이 D 보다 늦지 않다" 가 시각 순서로 성립하게 한다.
- A8: 읽기 전용 조회의 구간은 양 끝을 포함한다(`paid_at >= D` 이고 `paid_at <= 근거 3`). task 와 ADR-0003 3절은 "D 와 그 시각 사이" 라고만 적어 경계를 정하지 않았다. `paid_at` 이 D 와 같은 행은 (4) 의 채우기 조건(`paid_at < D`)에 들지 않아 새 코드가 서기 전에 열람 시각 없이 남는다(ADR-0003 N절 첫 줄). 그 행을 구간에 넣는 쪽이 틈을 더 크게 센다.
- A9: 조회는 `select count(*)` 한 문장이다. 운영 D1 이름 `crossfate-db`·표 `purchases`·열 `settled`·`product_id`·`paid_at`·`opened_at` 을 쓴다. 상품은 채우기와 같이 `luck-deep`·`match-deep` 으로 거른다(ADR-0003 2절 4번).
- A10: 세 운영 스크립트(`backfill-opened-at.ts`·`unopened-rate.ts`·`refunded-after-open.ts`)는 이름과 인자만 적는다. 실행 접두와 출력 해석은 TASK-6 몫이다.
- A11: sha 조건은 `git merge-base --is-ancestor` 로 기계가 확인하게 한다. (2) 에서는 세 줄이고 (5) 에서는 TASK 번호를 2~6 으로 바꿔 다섯 번 돌린다. task 에 없는 추가이고 판정 요약의 미결 사안과 이어진다. 명령의 종료 코드를 단계 표 칸에 적는다.
- A12: 이 task 는 UI task 도 결함 수정 task 도 아니라 컨테이너 대안 표와 근본 원인 표를 두지 않는다. Gate 1(모호성)은 영향 파일이 경로 단위로 정해져 있고 V1~V6 이 grep·diff 로 판정되는 문장이라 통과다.
- A13: `static` 게이트의 검사는 4절의 grep·git 명령이다. 새 검사 스크립트를 만들지 않는다(이 task 는 문서 둘만 만든다). 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock` 는 마지막 batch 뒤 회귀 확인으로 한 번 돌린다.
- A14: 운영 D1 반영과 운영 배포는 사용자 승인 뒤에 한다는 프로젝트 규칙(`AGENTS.md` 「배포」)을 체크리스트 1절에 한 줄로 옮긴다. 이 task 는 어떤 운영 명령도 실행하지 않는다.

## 2. 영향 파일

새 파일 셋과 읽기 전용 확인 파일이다. 새 파일의 부모 `measurements/` 디렉터리는 이 에픽에 아직 없고 batch 1 이 만든다. 읽기 전용 파일은 모두 `Read`·`Grep`·`Glob` 으로 실재를 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` | 신규 | 지침 대조 기록 양식. V4 | read |
| `.planning/epics/open-to-unlock/deploy-checklist.md` | 신규 | 배포 순서 다섯 단계와 네 항목과 운영 규칙. V1~V4 | read |
| `.planning/epics/open-to-unlock/impl/TASK-8.md` | 신규 | 이 구현 문서(하네스 문서). V6 에서 경로 제외로 뺀다 | read |
| `apps/web/package.json` | 읽기 전용 | `d1:remote`·`cf:deploy` 스크립트 이름 확인 | read |
| `apps/web/wrangler.jsonc` | 읽기 전용 | 운영 D1 이름 `crossfate-db` 확인 | read |
| `apps/web/migrations/0001_init.sql` `0002_purchase_payment.sql` | 읽기 전용 | `purchases` 의 `product_id`·`settled`·`paid_at`·`refunded_at` 열 이름 확인. 0005 는 없음 | read |
| `apps/web/scripts/ops/backfill-opened-at.ts` `unopened-rate.ts` `refunded-after-open.ts` | 읽기 전용 | 체크리스트가 가리키는 스크립트. 셋 다 TASK-0a 스텁 | read |
| `scripts/ops/refund.mjs` | 읽기 전용 | 환불 스크립트 현행 판. `--inquiry-at` 없음 | read |
| `apps/web/server/open-step/guarded-routes.ts` | 읽기 전용 | 환불 정책 페이지 주소 `/legal/refund` 확인 | read |
| `.planning/epics/payment-launch/measurements/2026-10-09-payment-pc.md` `2026-10-09-payment-mobile.md` | 읽기 전용 | 기록 꼴 참고(frontmatter 없음, 칸 표) | read |
| `.planning/epics/payment-launch/tasks/TASK-6.md` | 읽기 전용 | 이미 끝난 운영 첫 실결제 체크리스트. 체크리스트가 가리키기만 한다 | read |

**손대지 말 것**: payment-launch 의 `tasks/TASK-6.md` 와 `measurements/` 기존 기록 둘(task 2절 「건드리면 회귀 나는 것」). 이 에픽의 `brief.md`·`tasks/`·`context/` 와 `apps/web/**`·`scripts/**` 전부. 다른 TASK 의 `impl/` 문서.

## 3. Commit 로드맵

두 문서는 읽는 때와 채우는 때가 달라 한 commit 에 묶지 않는다. 양식은 운영자가 지침을 대조할 때 쓰고 체크리스트는 배포 날에 쓴다. 체크리스트가 근거 칸에 양식 경로를 적으므로 양식을 먼저 만든다. 둘을 합치면 파일 2개 줄 수 212줄이라 200줄 기준에도 걸린다. 코드·판정 로직이 없어 결함 종류 다섯(경계값·단위 변환·판정 순서·null 빈값·화면 동작)을 새로 쓰거나 고치는 batch 는 없고 새 테스트 파일도 없다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 지침 대조 기록 양식 (예상 약 40줄 1파일) | `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` | 4절 S4-1(칸 이름)과 S4-2(판정·날짜 칸이 빔) |
| 2 | 배포 체크리스트 (예상 약 175줄 1파일) | `.planning/epics/open-to-unlock/deploy-checklist.md` | 4절 S1-1~S1-5 S2-1~S2-6 S3-1~S3-4 S4-3 S5-1. 이어 래퍼 1회와 커밋 뒤 S6-1 |

줄 수는 N절 골격의 울타리 사이 줄을 센 값이다(양식 38줄, 체크리스트 174줄. 2026-10-12). 문장을 다듬다가 `deploy-checklist.md` 가 200줄을 넘으면 N절 골격의 `## 3. 네 항목` 앞에서 나눠 batch 3(네 항목·운영 규칙·월 대조 기록)으로 하고 그 사실을 6절에 적는다. 분할선은 정해 두었으므로 판단이 필요 없다.

## 4. 검증 매핑

마지막 칸은 `tasks/TASK-8.md` 4절의 V 문구 전문이다. 문체 훅이 막는 연결어미 뒤 쉼표 두 곳(V1·V2 의 "있고" 뒤)만 뺐다. 표 칸 안의 세로선은 `\|` 로 이스케이프했다. 시나리오 칸의 `S` 번호는 표 아래 「정적 검사 명령」에 있다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | static | S1-1~S1-5. 단계 제목 다섯이 (1)~(5) 순서로 있고 (4) 절에 채우기 스크립트 명령이 있고 (2)·(3)·(5) 절에 각각 커밋 조건·멈추는 조건·커밋 조건 문장이 있다 | `deploy-checklist.md` 에 배포 순서 다섯 단계가 (1) 마이그레이션 0005 → (2) 약관 절만 담은 배포 → (3) 지침 대조·보강안 확인 → (4) D 를 정해 `apps/web/scripts/ops/backfill-opened-at.ts --deployed-at <D>` → (5) 열어보기 코드 배포 순서로 있고 (2) 의 배포 커밋 조건(TASK-7 머지 커밋 이상, TASK-2·TASK-4 머지 커밋 앞)과 (3) 에서 멈추는 조건과 (5) 의 커밋 조건(TASK-2~6 머지 뒤)이 문장으로 있다. |
| V2 | 2 | static | S2-1~S2-6. 항목 제목 넷과 항목마다 상태·확인 시각·근거 칸. 시각 규칙 문장과 보강안-열어보기 연동 문장. 근거 네 칸과 `select count` 한 줄 | 네 항목(지침 대조 완료, 대조 미충족 요건의 보강안 준비, 개정 약관 운영 배포, 열어보기 단계 운영 배포)마다 상태(`확인됨 \| 해당 없음 \| 미확인`)·확인 시각(ISO 8601 + 오프셋)·근거 칸이 있고 항목별 시각 규칙(지침 대조·보강안 확인 시각 < D, 개정 약관 확인 시각 ≤ D)과 "보강안 준비가 확인됨·해당 없음이 아니면 열어보기 단계 운영 배포를 확인됨으로 적지 않는다" 는 문장이 있다. 열어보기 단계 운영 배포 근거 칸에 D·바꾼 행 수·새 코드가 선 시각·그 사이 채워지지 않은 행 수 네 칸과 그 수를 세는 읽기 전용 조회 명령이 있다. |
| V3 | 2 | static | S3-1~S3-4. 운영 규칙 여섯 줄(D' 재실행·롤백 규칙 셋·월 대조·환불 스크립트 새 판)이 각각 있다 | 운영 규칙에 D' 재실행과 체크리스트 D 고치기, 롤백 규칙((2) 만 되돌림, (5) 뒤 롤백 없음, 채운 열람 시각 유지), 매달 대조 도구에 마지막 D 를 넣고 출력 첫 줄과 견주기, 환불 스크립트 새 판은 (1) 뒤에만 `--remote` 로 쓰기가 있다(ADR-0003 2절 운영 항목·3절 리스크). |
| V4 | 1·2 | static | batch 1 은 S4-1(칸 이름)과 S4-2(판정·날짜 칸이 빔). batch 2 는 S4-3(체크리스트 3.1 의 근거 칸이 양식 경로를 가리킴) | `measurements/ftc-guideline-review.md` 에 조항, 고지 요건 판정, 시험 사용 요건 판정(각 `충족 \| 미충족`), 요건별 근거, 대조 날짜, 대조한 사람 칸이 있고 판정·날짜 칸이 비어 있다. 체크리스트의 지침 대조 완료 항목 근거 칸이 이 파일 경로를 가리킨다. |
| V5 | 2 | static | S5-1. N절 V5 대응표의 `확인하는 칸` 열에 적은 칸 이름이 두 문서에 실제로 있다 | device_manual TC-open-to-unlock-029·030·039 의 관측 항목마다 체크리스트·양식의 어느 칸으로 확인하는지 대응표가 PR 본문에 있다. 세 TC 의 서명은 사람이 한다(029·030 은 열어보기 단계 운영 배포 뒤, 039 는 지침 대조 기록 확정 뒤, 테스트 계획 N절 6). |
| V5 | 2 | device | 사람이 `sdlc sign` 으로 TC-open-to-unlock-029·030·039 에 서명한다. 029·030 은 (5) 가 끝난 뒤 `deploy-checklist.md` 와 `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 를 열어 서명하고 039 는 대조 기록을 확정한 뒤 두 문서를 함께 열어 서명한다. 서명에 적을 값은 N절 V5 대응표 넷째 열에 있고 TC 본문은 `context/TASK-0b.md` 2절이다. 기록은 두 문서의 채워진 칸이다. 대응표는 PR 본문에 옮긴다 | device_manual TC-open-to-unlock-029·030·039 의 관측 항목마다 체크리스트·양식의 어느 칸으로 확인하는지 대응표가 PR 본문에 있다. 세 TC 의 서명은 사람이 한다(029·030 은 열어보기 단계 운영 배포 뒤, 039 는 지침 대조 기록 확정 뒤, 테스트 계획 N절 6). |
| V6 | 2 | static | S6-1. batch 2 커밋 뒤 cut base 대비 변경이 두 파일뿐이다(구현 문서는 경로 제외). 판정 요약 1번의 읽기를 따른다 | `git diff --name-only main` 이 `.planning/epics/open-to-unlock/deploy-checklist.md` 와 `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 둘만 담는다. |

### 정적 검사 명령

`CL` 은 `.planning/epics/open-to-unlock/deploy-checklist.md` 이고 `FR` 은 `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 다. 아래에는 경로 대신 `CL`·`FR` 로 적었다. 실행할 때 경로로 바꿔 넣는다. 줄 번호 비교가 필요한 검사는 S1-1 이 낸 단계 제목 줄 번호와 견준다. 파이프는 쓰지 않고 파일 하나에 grep 한 번씩이다.

```text
# S1-1 단계 제목 다섯이 (1)~(5) 순서로 있다. 줄 번호가 오름차순이고 제목이 마이그레이션 0005 / 약관 절만 / 지침 대조 / 배포 시각 D / 열어보기 코드 배포 순서다
grep -nE '^### \([1-5]\) ' CL
# S1-2 (4) 절(제목 4 와 5 사이)에 채우기 스크립트 명령이 있다
grep -n 'backfill-opened-at.ts --deployed-at' CL
# S1-3 (2) 절(제목 2 와 3 사이)에 배포 커밋 조건 문장이 있다
grep -n 'TASK-7 머지 커밋' CL
grep -n 'TASK-2·TASK-4 머지 커밋' CL
# S1-4 (3) 절(제목 3 과 4 사이)에 멈추는 조건 문장이 있다
grep -n '(4) 로 가지 않는다' CL
# S1-5 (5) 절(제목 5 뒤)에 커밋 조건 문장이 있다
grep -n 'TASK-2~6 이 모두 머지된' CL

# S2-1 네 항목 제목이 있다(네 줄)
grep -nE '^### 3\.[1-4] ' CL
# S2-2 항목마다 상태·확인 시각·근거 칸이 있다. 기대 개수는 차례로 4 / 4 / 7(3.1~3.3 에 하나씩 3.4 에 넷)
grep -c '^| 상태 | 미확인 |' CL
grep -c '^| 확인 시각 |' CL
grep -c '^| 근거' CL
# S2-3 시각 형식 문장이 있다
grep -n 'ISO 8601' CL
# S2-4 항목별 시각 규칙. 앞 문장은 3.1·3.2 에 하나 이상씩 뒤 문장은 3.3 에 하나 이상
grep -n 'D 보다 앞서' CL
grep -n 'D 보다 늦지 않' CL
# S2-5 보강안 준비가 확인됨도 해당 없음도 아니면 열어보기 단계 운영 배포를 확인됨으로 적지 않는다는 문장(3.4 에 있고 3.2 를 가리킨다)
grep -nE '확인됨.*으로 적지 않는다' CL
# S2-6 근거 네 칸(D / 바꾼 행 수 / 운영에 선 시각 / 비어 있는 행 수)과 읽기 전용 조회 명령
grep -nE '^\| 근거 [1-4] ' CL
grep -n 'select count' CL
grep -nE 'select count.*(insert|update|delete|alter|drop)' CL

# S3-1 D' 재실행과 체크리스트 D 고치기(운영 규칙 1번)와 변경 이력 표(3.4)
grep -n "새 D'" CL
grep -n 'D 변경 이력' CL
# S3-2 롤백 규칙 셋(운영 규칙 2·3·4번)
grep -n '(2) 만 되돌린다' CL
grep -n '(5) 뒤에는 롤백하지 않고' CL
grep -n '열람 시각은 어느 경우에도 지우지 않는다' CL
# S3-3 매달 대조 도구에 마지막 D 를 넣고 출력 첫 줄과 견주기(운영 규칙 5번)
grep -n '마지막으로 적은' CL
grep -n '출력 첫 줄' CL
# S3-4 환불 스크립트 새 판은 (1) 뒤에만 --remote 로 쓴다(운영 규칙 6번). 같은 줄에 (1) 뒤에만 과 --remote 가 있다
grep -n '환불 스크립트 새 판' CL

# S4-1 양식 칸 이름이 있다(각각 한 줄 이상)
grep -n '대조한 조항' FR
grep -n '고지 요건' FR
grep -n '시험 사용 요건' FR
grep -n '대조 날짜' FR
grep -n '대조한 사람' FR
grep -n '근거' FR
# S4-2 판정·날짜 칸이 비어 있다. 기대 개수는 차례로 2 / 2
grep -cE '^\| (고지 요건|시험 사용 요건) *\|( *\|){2}$' FR
grep -cE '^\| (대조 날짜|대조한 사람) *\| *\|$' FR
# S4-3 체크리스트 3.1 의 근거 칸이 양식 경로를 가리킨다
grep -n 'measurements/ftc-guideline-review.md' CL

# S5-1 V5 대응표가 가리키는 칸 이름이 두 문서에 있다. CL 에서는 3.1·3.2·3.3·3.4·상태·확인 시각·근거 1~근거 4 를 FR 에서는 대조한 조항·고지 요건·시험 사용 요건·대조 날짜·대조한 사람을 grep -n 으로 한 번씩 찾아 모두 한 줄 이상이다

# S6-1 batch 2 커밋 뒤에 돌린다. 정확히 두 줄(deploy-checklist.md 와 ftc-guideline-review.md)이 나와야 한다
git diff --name-only origin/epic/open-to-unlock...HEAD -- . ':!.planning/epics/open-to-unlock/impl/TASK-8.md'
```

운영 규칙은 여섯 줄이다. S3-1~S3-4 결과의 줄 번호가 서로 다른 줄이어야 한다(규칙 하나가 다른 규칙을 대신 채우지 않았는지 본다). 6절에 줄 번호를 적는다.

회귀 확인: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/open-to-unlock`. 마지막 줄이 `GATE_VERIFY_RESULT=green` 이어야 한다. 이 래퍼는 install·test·typecheck·lint·build 를 돌고 변경된 문서의 형식 검사도 낸다(TASK-0d 6절 기록의 `--- format WARN` 줄). 두 문서가 문체·이모지 검사에 걸리는지 여기서 본다.

## 5. 리스크·트레이드오프

- R1: 구현 task(TASK-6)가 세 운영 스크립트의 인자 이름이나 출력을 ADR-0003 6절과 다르게 만든다. 체크리스트 (4) 의 명령과 5절 월 대조 기록이 어긋난다.
  - 대응: 이 task 는 ADR-0003 6절만 근거로 쓴다고 판정 요약 3번에 적었다. TASK-6 이 머지된 뒤 `--deployed-at` 인자 이름을 스크립트 소스와 한 번 대조한다. 어긋나면 체크리스트를 먼저 고친다.
- R2: 운영자가 D 를 두 곳에 적어 값이 갈린다.
  - 대응: D 는 3.4 `근거 1` 한 곳에만 둔다(A6). 월 대조 기록 표에 넣은 D 와 출력 첫 줄의 D 가 같은지 적는 칸이 있다. D 변경 이력이 옛 값을 보존한다.
- R3: (4) 와 (5) 사이가 길어진다. 그 사이 옛 코드가 확인한 결제는 열람 시각 없이 본문을 받고 새 코드에서 열기 전 표시로 보인다(ADR-0003 3절).
  - 대응: (5) 를 (4) 와 같은 터미널에서 곧바로 하라는 문장과 3.4 `근거 4` 조회가 있다. 이 문서는 그 수를 적게만 하고 그 행의 처리는 정하지 않는다.
- R4: ADR-0003 원문과 `context/TASK-0a.md` 사본이 다르다.
  - 대응: context 가 "원문이 이긴다" 고 적었다. 판정 요약 2번에 가정으로 올렸다.
- R5: 조회 구간 양 끝 포함(A8)을 사람이 다르게 읽는다.
  - 대응: 체크리스트 3.4 에 양 끝 포함과 이유를 한 문단으로 적는다.
- R6: epic 브랜치가 main 에 올라가는 방식 때문에 (2)·(5) 의 "main 커밋" 조건이 성립하지 않는다(미결 사안).
  - 대응: sha 조건을 `git merge-base --is-ancestor` 로 확인하게 해 방식과 상관없이 조건 위반을 배포 전에 잡는다.
- R7: 이 PR 에 `tasks/TASK-8.md` 상태 전이나 `tasks/INDEX.md` 갱신이 함께 커밋되면 S6-1 의 출력이 두 줄보다 길어진다.
  - 대응: TASK-0b 머지 PR 은 `impl/TASK-0b.md` 만 `.planning` 아래에 담았으므로 같은 방식이면 생기지 않는다. 생기면 그 줄이 하네스 기록임을 사람이 확인한다.
- graphify skip 사유: worktree 라 graphify MCP 를 쓰지 않았고 변경이 신규 문서 파일뿐이라 fan-in 을 볼 export 심볼이 없다.

### 게이트 매핑 검사 결과

`python3 ~/.ai-config/scripts/verify_gate_mapping.py open-to-unlock TASK-8` 의 마지막 줄은 `GATE_MAPPING=skipped tasks=0 fail=0 warn=0 skipped_format=1 scope=assignment-only` 였다(2026-10-12). 판정을 안 한 것이라 통과로 세지 않는다. 사유는 task 의 V 줄 꼴(`- [ ] V1 [static]: …`)을 스크립트가 못 읽어서다. 스크립트의 V 줄 정규식은 `V1` 바로 뒤에 `:` 를 기대하고 `[static]` 태그를 건너뛰지 못한다. TASK-0d 도 같은 사유로 skipped 였다. 그래서 두 가지를 했다. 첫째 4절 표를 손으로 V1~V6 에 맞대어 빠진 번호가 없음을 확인했다(V5 는 `static`·`device` 두 행). 둘째 같은 4절 표와 `- [ ] V1: …` 꼴로 고친 임시 task 사본(`/tmp/gm-check`, 저장소 밖)으로 스크립트를 다시 돌렸더니 `GATE_MAPPING=green tasks=1 fail=0 warn=0` 이었다. device 행에 `measurements/` 경로가 있다는 검사도 그 실행에서 통과했다.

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
| 1 | V4(batch 1 몫) 충족 · static S4-1·S4-2 (2026-10-12). S4-1 은 FR 에서 칸 이름 여섯이 모두 한 줄 이상이다: 대조한 조항 1줄 · 고지 요건 2줄 · 시험 사용 요건 2줄 · 대조 날짜 4줄 · 대조한 사람 2줄 · 근거 5줄. S4-2 는 요건 행 2 · 날짜와 사람 행 2 로 기대 2 / 2 와 같다. 래퍼 마지막 줄: `GATE_VERIFY_RESULT=green checks=5 sha=dac15b2 tree=cd32fbdb8abfee5f243c85cdcd0b23f5f58ba3f5 tests=unset`. V4 의 체크리스트 근거 칸(S4-3)은 batch 2 몫이라 이번에 대조하지 않았다 | skip: worktree 라 MCP 미사용. 신규 문서 파일이라 export 심볼이 없어 fan-in 없음 | 문서 batch 라 grep 판별자로 갈음했다. 파일을 만든 직후 S4-2 개수는 2 / 2 였다. 고지 요건 행의 판정 칸에 `충족` 을 넣고 대조 날짜 칸에 날짜를 넣었더니 1 / 1 로 줄었다. 두 칸을 원상 복구한 뒤 2 / 2 를 다시 확인했다. 판정·날짜 칸에 값이 들어가면 개수가 줄어서 S4-2 는 칸이 빈 상태를 가린다 | 테스트: 미작성 — 문서 양식만 더함. 코드·판정 로직이 없어 결함 종류 다섯 중 새로 쓰거나 고친 것이 없고 검증은 static grep 이다<br>테스트 이름: 제목 0개 대조, 걸린 것 없음(테스트 파일 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · static S1-1~S1-5 (2026-10-12). S1-1 단계 제목 줄 번호는 18(1) · 35(2) · 55(3) · 64(4) · 80(5)로 오름차순이고 제목이 마이그레이션 0005 / 약관 절만 / 지침 대조 / 배포 시각 D / 열어보기 코드 배포 순서다. S1-2 69행((4) 절). S1-3 `TASK-7 머지 커밋`과 `TASK-2·TASK-4 머지 커밋` 모두 37행((2) 절). S1-4 57행((3) 절). S1-5 82행((5) 절)<br>V2 충족 · static S2-1~S2-6. S2-1 제목 102 · 112 · 122 · 132행 넷. S2-2 상태 칸 미확인 행 4 / 확인 시각 행 4 / 근거 행 7로 기대 4 / 4 / 7과 같다. S2-3 9행. S2-4 `D 보다 앞서` 104행(3.1)·114행(3.2)과 `D 보다 늦지 않` 124행(3.3). S2-5 135행(3.4). S2-6 `근거 1`~`근거 4` 142~145행 · `select count` 150행 한 줄 · 쓰기 구문이 같은 줄에 있는지 보는 grep 0건<br>V3 충족 · static S3-1~S3-4. 운영 규칙 여섯 줄이 서로 다른 줄이다: 163행(`새 D'`와 `D 변경 이력`) · 164행(`(2) 만 되돌린다`) · 165행(`(5) 뒤에는 롤백하지 않고`) · 166행(`열람 시각은 어느 경우에도 지우지 않는다`) · 167행(`마지막으로 적은`과 `출력 첫 줄`) · 168행(`환불 스크립트 새 판`. 같은 줄에 `(1) 뒤에만`과 `--remote`). `D 변경 이력`은 3.4의 155행에도 있다<br>V4(batch 2 몫) 충족 · static S4-3. `measurements/ftc-guideline-review.md`가 110행(3.1 근거 칸)과 57행((3) 절)에 있다<br>V5(static 행) 충족 · static S5-1. CL에서 3.1~3.4(102 · 112 · 122 · 132행) · 상태(4행) · 확인 시각(4행) · 근거 1~근거 4(142~145행)가 모두 한 줄 이상이다. FR에서 대조한 조항 17행 · 고지 요건 23 · 26행 · 시험 사용 요건 24 · 27행 · 대조 날짜 8 · 10 · 29 · 33행 · 대조한 사람 29 · 34행이 모두 한 줄 이상이다<br>V5(device 행) not-yet · 대기 — device `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md`. TC-open-to-unlock-029 · 030 · 039 서명은 사람이 한다<br>V6 not-yet · static S6-1은 커밋 뒤 메인이 확인한다. 워커는 커밋하지 않으므로 대신 `git status --short`가 `deploy-checklist.md` 신규 한 줄과 이 문서 6절 행 변경뿐임을 확인했다. 참고로 커밋 전 기준선 `git diff --name-only origin/epic/open-to-unlock...HEAD -- . ':!.planning/epics/open-to-unlock/impl/TASK-8.md'`는 `ftc-guideline-review.md` 한 줄이었다. batch 2 커밋 뒤에는 두 줄이 되어야 한다<br>래퍼 마지막 줄: `GATE_VERIFY_RESULT=green checks=5 sha=b321e48 tree=4b4c889de165db6282e912cbff5b3e011146ba56 tests=unset`. `--- format WARN` 줄은 나오지 않았다 | skip: worktree 라 MCP 미사용. 신규 문서 파일이라 export 심볼이 없어 fan-in 없음 | 문서 batch 라 grep 판별자로 갈음했다. 파일을 만든 직후 S2-2의 상태 칸 미확인 행 개수는 4였고 S2-5 문장 검사는 135행 1건이었다. 3.4 상태 칸을 `확인됨`으로 바꾸고 S2-5 문장 끝을 `적는다`로 바꿨더니 S2-2 개수는 3으로 줄고 S2-5는 0건이 됐다. 두 곳을 원상 복구한 뒤 4와 135행 1건을 다시 확인했다. 칸 값이나 금지 문장이 바뀌면 개수가 줄어서 S2-2와 S2-5는 항목 상태 기본값과 3.4 제한 문장을 가린다 | 테스트: 미작성 — 문서만 더함. 코드·판정 로직이 없어 결함 종류 다섯 중 새로 쓰거나 고친 것이 없고 검증은 static grep 이다<br>테스트 이름: 제목 0개 대조, 걸린 것 없음(테스트 파일 없음)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 (리뷰 반영) | 리뷰에서 나온 운영 절차 공백을 메웠다(2026-10-12). 배포 sha 를 `git rev-parse HEAD` 로 읽고 조상 확인의 둘째 인자를 `HEAD` 로 바꿈 · (5) 시작 조건(근거 1·2 기재) · 머지 전 TASK 줄은 `머지 전` 으로 적음 · D' 재실행 때 근거 2 와 이력 표 값 보존과 (5) 뒤 재실행 금지 · 근거 4 조회 시점 · `--measured-at` 과 측정 시각 칸 · D 를 `+09:00` 초 단위로 적음 · 양식 대조 날짜 문장을 TC-030 문장에 맞춤. 고친 뒤 S1~S5 grep 을 다시 돌렸다: 단계 제목 20 · 39 · 63 · 72 · 88행 오름차순, S2-2 4 / 4 / 7, 운영 규칙 177~182행 여섯 줄, 182행에 `(1) 뒤에만` 과 `--remote` 가 같은 줄. V1~V5(static) 충족 유지 | skip: worktree 라 MCP 미사용. 문서만 고침 | 문서 수정이라 grep 판별자 재확인으로 갈음했다(위 개수가 고치기 전과 같다) | 테스트: 미작성 — 문서만 고침 |

## N. Notes

착수 지점: 742b716

### V5 대응표 (PR 본문에 그대로 옮긴다)

TC 본문 출처는 `context/TASK-0b.md` 2절이다. 체크리스트는 `.planning/epics/open-to-unlock/deploy-checklist.md`(아래 `체크리스트`)이고 양식은 `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md`(아래 `양식`)다. 표의 칸 이름은 두 문서의 골격(아래 「두 산출물 골격」)과 같다. 서명은 사람이 한다. TC-029·030 은 열어보기 단계 운영 배포(5)가 끝난 뒤에 TC-039 는 지침 대조 기록을 확정한 뒤에 한다(테스트 계획 N절 6).

| TC | 관측 항목 | 확인하는 칸 | 서명에 옮겨 적는 값 |
|---|---|---|---|
| 029 | 열어보기 단계 운영 배포 항목에 배포 시각 D 가 있다 | 체크리스트 3.4 `근거 1 배포 시각 D` | D |
| 029 | 같은 항목에 채우기 스크립트의 바꾼 행 수가 있다 | 체크리스트 3.4 `근거 2` | 기록 위치 |
| 029 | 같은 항목에 새 코드가 선 시각이 있다 | 체크리스트 3.4 `근거 3` | 기록 위치 |
| 029 | 개정 약관 운영 배포 항목이 있고 상태가 확인됨이다 | 체크리스트 3.3 `상태` | 기록 위치 |
| 029 | 지침 대조 완료 항목이 있고 상태가 확인됨이다 | 체크리스트 3.1 `상태` | 기록 위치 |
| 029 | 두 항목의 확인 시각이 오프셋이 붙은 ISO 8601 이다 | 체크리스트 3.1 `확인 시각`·3.3 `확인 시각` (형식 규칙은 1절) | 두 확인 시각 |
| 029 | 지침 대조 완료의 확인 시각이 D 보다 앞선다 | 체크리스트 3.1 `확인 시각` 과 3.4 `근거 1 배포 시각 D` | 지침 대조 확인 시각 |
| 029 | 개정 약관 운영 배포의 확인 시각이 D 보다 늦지 않다 | 체크리스트 3.3 `확인 시각` 과 3.4 `근거 1 배포 시각 D` | 개정 약관 확인 시각 |
| 029 | 서명에 체크리스트 위치, D, 두 확인 시각을 적는다 | 위 칸에서 옮겨 적는다(별도 칸 없음) | 체크리스트 위치, D, 두 확인 시각 |
| 030 | 체크리스트 지침 대조 완료 항목의 근거 칸이 가리키는 기록을 연다 | 체크리스트 3.1 `근거` (양식 경로) | 기록 위치 |
| 030 | 대조한 공정위 디지털 콘텐츠 청약철회 지침 조항이 있다 | 양식 `대조한 조항` | 기록 위치 |
| 030 | 고지 요건 판정(충족·미충족)이 있다 | 양식 `고지 요건` 행의 `판정` 칸 | 기록 위치 |
| 030 | 시험 사용 요건 판정(충족·미충족)이 있다 | 양식 `시험 사용 요건` 행의 `판정` 칸 | 기록 위치 |
| 030 | 대조 날짜가 있다 | 양식 `대조 날짜` | 대조 날짜 |
| 030 | 대조 날짜가 D 보다 앞선다. 날짜만 적혔으면 D 의 KST 날짜보다 이르거나 같고 같은 날이면 체크리스트의 지침 대조 완료 확인 시각이 D 보다 앞선다 | 양식 `대조 날짜` 와 체크리스트 3.4 `근거 1 배포 시각 D`. 같은 날이면 체크리스트 3.1 `확인 시각` 도 | 기록 위치, 대조 날짜, D |
| 039 | 대조 기록에 고지 요건이나 시험 사용 요건이 미충족으로 적혀 있다 | 양식 `고지 요건`·`시험 사용 요건` 행의 `판정` 칸 | 대조 판정 |
| 039 | 미충족이면 체크리스트에 보강안 준비 항목이 있고 근거 칸이 그 요건을 메우는 CR 이나 새 에픽을 가리킨다 | 체크리스트 3.2 `근거` | 항목 상태 |
| 039 | 열어보기 단계 운영 배포 항목에 D 가 적혀 있으면 D 가 보강안 준비 항목의 확인 시각보다 뒤다 | 체크리스트 3.4 `근거 1 배포 시각 D` 와 3.2 `확인 시각` | 확인 시각, D(있으면) |
| 039 | 보강안 준비 항목이 확인됨이 아니면 열어보기 단계 운영 배포 항목도 확인됨이 아니다 | 체크리스트 3.2 `상태` 와 3.4 `상태` | 항목 상태 |
| 039 | 두 요건이 모두 충족이면 보강안 준비 항목이 해당 없음으로 적혀 있다 | 양식 두 `판정` 칸과 체크리스트 3.2 `상태` | 대조 판정, 항목 상태 |

TC-029 본문이 "대조 미충족 요건의 보강안 준비 항목은 TC-039 가 본다" 고 적었으므로 029 행에는 3.2 를 넣지 않았다. 양식의 `대조한 사람` 칸은 세 TC 의 관측 항목에 없고 task V4 만 요구한다. 그래서 표에 행이 없다.

### 두 산출물 골격

아래가 batch 1·2 에서 파일에 쓸 전문이다. 칸 이름과 고정 문구는 4절 grep 이 찾는 글자와 같다. 문장을 다듬을 때도 이 글자는 바꾸지 않는다. 바깥 울타리는 `~~~~` 이고 안쪽 울타리는 일반 코드 울타리다.

#### batch 1: `measurements/ftc-guideline-review.md`

~~~~markdown
# 공정위 디지털 콘텐츠 청약철회 지침 대조 기록

열어보기 단계(열어보기를 누르는 때 리포트 제공이 시작되고 그 뒤 청약철회를 할 수 없는 구조)가 지침의 요건을 갖췄는지 운영자가 대조해 남기는 기록이다. REQ-open-to-unlock-017·018·019 의 근거가 된다. 이 파일은 양식이다. 판정과 날짜는 운영자가 대조를 마친 뒤에 채운다.

## 1. 쓰는 법

- 판정 칸에는 `충족` 또는 `미충족` 둘 중 하나만 적는다.
- 대조 날짜는 `YYYY-MM-DD`(KST)로 적는다. 열어보기 단계 운영 배포 시각 D 보다 앞서야 한다. D 와 같은 날이면 배포 체크리스트의 지침 대조 완료 확인 시각이 D 보다 앞서야 한다.
- 미충족이 하나라도 있으면 체크리스트의 `대조 미충족 요건의 보강안 준비` 항목이 `확인됨` 이 될 때까지 열어보기 단계를 운영에 배포하지 않는다(REQ-open-to-unlock-019).
- 대조를 마치면 체크리스트 3.1 `지침 대조 완료` 의 근거 칸에 이 파일 경로와 대조 날짜를 옮긴다.

## 2. 대조한 지침

| 칸 | 값 |
|---|---|
| 지침 이름과 판(개정일) | |
| 대조한 조항 | |

## 3. 요건별 판정

| 요건 | 판정 (충족 또는 미충족) | 근거 |
|---|---|---|
| 고지 요건 | | |
| 시험 사용 요건 | | |

- 고지 요건의 근거에는 열기 전 안내 문구와 약관 문장의 위치를 적는다.
- 시험 사용 요건의 근거에는 열기 전 목차 공개를 확인한 위치를 적는다.

## 4. 대조 날짜와 대조한 사람

| 칸 | 값 |
|---|---|
| 대조 날짜 | |
| 대조한 사람 | |

## 5. 체크리스트 연결

- 배포 체크리스트: `.planning/epics/open-to-unlock/deploy-checklist.md` 의 3.1 `지침 대조 완료`
~~~~

#### batch 2: `deploy-checklist.md`

~~~~markdown
# open-to-unlock 열어보기 배포 체크리스트

운영자가 위에서 아래로 따라가며 칸을 채운다. ADR-0003 2절의 배포 순서와 6절 끝의 체크리스트 꼴을 옮겼다. payment-launch 의 운영 첫 실결제 체크리스트(`.planning/epics/payment-launch/tasks/TASK-6.md`)는 이미 끝났고 이 문서가 고치지 않는다.

## 1. 쓰는 법

- 운영 D1 반영(`d1:remote`)과 운영 배포(`cf:deploy`)는 사용자 승인을 받은 뒤에 한다.
- `wrangler` 와 `corepack pnpm` 명령은 `apps/web` 에서 실행한다. 스크립트 경로는 저장소 뿌리 기준이다.
- 시각은 오프셋이 붙은 ISO 8601 로 적는다(`2026-11-02T10:00:00+09:00`).
- 상태 칸에는 `확인됨`, `해당 없음`, `미확인` 셋 중 하나만 적는다. 처음에는 모두 `미확인` 이다.
- 접근 토큰과 비밀 값은 적지 않는다.
- 단계의 끝난 시각 칸이 비어 있으면 다음 단계로 가지 않는다.

## 2. 배포 순서

(1) 에서 (5) 까지 이 순서로만 한다.

### (1) 운영 D1 에 마이그레이션 0005 적용

`apps/web/migrations/0005_open_step_columns.sql` 이 `purchases` 에 `opened_at`, `refund_claimed_at`, `refund_inquiry_at` 세 열을 더한다. 옛 코드는 새 열을 읽지 않아 그대로 돈다.

```text
npx wrangler d1 migrations list crossfate-db --remote
npx wrangler d1 time-travel info crossfate-db
corepack pnpm d1:remote
npx wrangler d1 execute crossfate-db --remote --command "pragma table_info(purchases)"
```

| 칸 | 값 |
|---|---|
| time-travel 북마크 | |
| 새 열 세 개가 보였는가 | |
| 끝난 시각 | |

### (2) 약관 절만 담은 배포

배포할 커밋은 TASK-7 머지 커밋과 같거나 그 뒤이고 TASK-2·TASK-4 머지 커밋보다 앞인 main 커밋이다. 결과·궁합 페이지와 열어보기 route handler 는 아직 바뀌지 않은 채 약관 절만 운영에 선다. (4)·(5) 와 같은 배포에 넣지 않는다. 같은 배포면 약관이 운영에 서는 시각이 D 보다 늦어 AC-open-to-unlock-021 의 "배포 시각보다 늦지 않다" 를 어긴다.

```text
git merge-base --is-ancestor <TASK-7 머지 sha> <배포 sha>
git merge-base --is-ancestor <TASK-2 머지 sha> <배포 sha>
git merge-base --is-ancestor <TASK-4 머지 sha> <배포 sha>
corepack pnpm cf:deploy
```

첫째 명령은 종료 코드 0 이고 둘째와 셋째는 1 이어야 한다. 배포 뒤 운영 도메인의 환불 정책 페이지(`/legal/refund`, ko)에서 `유료 리포트 열어보기와 환불` 절과 그 아래 세 문장을 확인한다(AC-open-to-unlock-020). 이 확인은 (4) 보다 먼저 끝낸다. 운영에 선 시각과 확인 결과는 3.3 에 적는다.

| 칸 | 값 |
|---|---|
| 배포 sha | |
| TASK-7·TASK-2·TASK-4 머지 sha | |
| 세 명령의 종료 코드 | |
| 끝난 시각 | |

### (3) 지침 대조 완료와 보강안 준비 확인

명령은 없다. `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 가 채워졌는지 보고 3.1 과 3.2 를 적는다. 3.1 이 `확인됨` 이 아니거나 3.2 가 `확인됨` 도 `해당 없음` 도 아니면 (4) 로 가지 않는다. 열어보기 단계 운영 배포는 보강안이 갖춰질 때까지 미룬다.

| 칸 | 값 |
|---|---|
| 지침 대조 기록의 판정 (고지 요건 / 시험 사용 요건) | |
| 끝난 시각 | |

### (4) 배포 시각 D 를 정하고 열람 시각 채우기

시작 조건은 (1)·(2)·(3) 의 끝난 시각이 적혀 있고 3.1 이 `확인됨` 이고 3.2 가 `확인됨` 또는 `해당 없음` 이며 3.3 이 `확인됨` 인 것이다. 운영자가 지금 시각을 D 로 정해 3.4 의 `근거 1 배포 시각 D` 칸에 먼저 적은 뒤 명령에 넣는다. D 는 이 명령을 실행하기 직전의 시각이다.

```text
apps/web/scripts/ops/backfill-opened-at.ts --deployed-at <D>
```

`.ts` 를 터미널에서 돌리는 방법은 구현 task(TASK-6)가 정한 대로 한다. 결제가 확인됐고(`settled = 1`) `paid_at` 이 D 보다 앞서며 `opened_at` 이 비어 있고 `product_id` 가 `luck-deep`·`match-deep` 인 행의 `opened_at` 에 D 가 들어간다. 테스트 결제와 실구매를 구분하지 않는다. 같은 D 로 다시 돌려도 더 바뀌는 행이 없다. 출력의 바꾼 행 수는 3.4 의 `근거 2` 칸에 적는다.

| 칸 | 값 |
|---|---|
| 출력 첫 줄의 D 가 3.4 의 D 와 같은가 | |
| 종료 코드 | |
| 끝난 시각 | |

### (5) 열어보기 코드 배포

(4) 를 마친 같은 터미널에서 곧바로 한다. (4) 와 (5) 사이에는 옛 코드가 돌고 그 사이 옛 코드가 확인한 결제는 `paid_at` 이 D 뒤라 채워지지 않는다. 배포할 커밋은 TASK-2~6 이 모두 머지된 main 커밋이다.

```text
git merge-base --is-ancestor <TASK-N 머지 sha> <배포 sha>
corepack pnpm cf:deploy
```

첫째 명령은 N 이 2·3·4·5·6 일 때 각각 종료 코드 0 이어야 한다. 운영에 선 시각은 3.4 의 `근거 3` 칸에 적는다.

| 칸 | 값 |
|---|---|
| 배포 sha | |
| TASK-2~6 머지 sha | |
| 다섯 명령의 종료 코드 | |
| 끝난 시각 | |

## 3. 네 항목

항목마다 칸은 상태, 확인 시각, 근거 셋이다. 열어보기 단계 운영 배포의 근거는 네 칸으로 나눈다.

### 3.1 지침 대조 완료

근거는 지침 대조 기록의 위치와 대조 날짜다. 확인 시각은 D 보다 앞서야 한다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 | `.planning/epics/open-to-unlock/measurements/ftc-guideline-review.md` 대조 날짜: |

### 3.2 대조 미충족 요건의 보강안 준비

고지 요건과 시험 사용 요건이 모두 충족이면 `해당 없음` 이다. 미충족이 있으면 근거에 그 요건을 메우는 CR 이나 새 에픽을 적고 그 보강안이 열어보기 단계와 함께 운영에 나갈 수 있음을 확인한 시각을 확인 시각에 적는다. 확인 시각은 D 보다 앞서야 한다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 | |

### 3.3 개정 약관 운영 배포

근거는 (2) 의 배포 sha 와 AC-open-to-unlock-020 확인(운영 환불 정책 페이지의 절과 세 문장을 본 결과와 시각)이다. 확인 시각은 (2) 의 배포가 운영에 선 시각이고 D 보다 늦지 않아야 한다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 | |

### 3.4 열어보기 단계 운영 배포

- 근거 네 칸을 모두 채우고 아래 조회를 마친 뒤에 `확인됨` 으로 적는다.
- 3.2 가 `확인됨` 도 `해당 없음` 도 아니면 이 항목을 `확인됨` 으로 적지 않는다.
- 확인 시각은 근거 네 칸을 모두 채운 시각이다.

| 칸 | 값 |
|---|---|
| 상태 | 미확인 |
| 확인 시각 | |
| 근거 1 배포 시각 D | |
| 근거 2 (4) 가 바꾼 행 수 | |
| 근거 3 (5) 가 운영에 선 시각 | |
| 근거 4 `paid_at` 이 D 와 근거 3 의 시각 사이이고 `opened_at` 이 빈 행 수 | |

근거 4 를 세는 읽기 전용 조회다. select 한 문장만 쓴다. `<D>` 와 `<근거 3>` 에는 위 칸의 값을 그대로 넣는다.

```text
npx wrangler d1 execute crossfate-db --remote --command "select count(*) as gap_rows from purchases where settled = 1 and product_id in ('luck-deep', 'match-deep') and opened_at is null and julianday(paid_at) >= julianday('<D>') and julianday(paid_at) <= julianday('<근거 3>')"
```

구간은 양 끝을 포함한다. `paid_at` 이 D 와 같은 행은 (4) 의 채우기에 들지 않아 새 코드가 서기 전에 열람 시각 없이 남는다. 0 이 아니어도 수를 그대로 적는다. 이 문서는 그 행의 처리를 정하지 않는다.

D 변경 이력이다. (4) 를 새 D' 로 다시 실행할 때마다 한 줄을 더한다.

| 이전 D | 새 D' | 사유 | D' 로 바꾼 행 수 |
|---|---|---|---|
| | | | |

## 4. 운영 규칙

1. (5) 가 실패하거나 미뤄지면 (4) 를 새 D' 로 다시 실행하고 3.4 의 `근거 1 배포 시각 D` 를 D' 로 고친다. 옛 D 는 D 변경 이력에 남긴다. D 와 D' 사이에 확인된 기록만 D' 로 채워지고 이미 D 로 채운 행은 바뀌지 않는다.
2. 롤백은 (2) 만 되돌린다. 마이그레이션 0005 가 더한 열은 지우지 않는다.
3. (5) 뒤에는 롤백하지 않고 앞으로 고친다. 운영 결제가 열려 있어 옛 코드로 돌아가면 D 뒤에 확인된 실구매에 열람 시각 없이 본문이 나간다(REQ-open-to-unlock-009).
4. (4) 가 채운 열람 시각은 어느 경우에도 지우지 않는다.
5. 매달 대조 도구 `apps/web/scripts/ops/unopened-rate.ts` 와 `apps/web/scripts/ops/refunded-after-open.ts` 의 `--deployed-at` 에는 3.4 에 마지막으로 적은 D 를 넣는다. 출력 첫 줄의 D 가 같은지 5절 표에 적는다. 다르면 그 출력을 쓰지 않는다.
6. 환불 스크립트 새 판(`scripts/ops/refund.mjs`, TASK-5)은 (1) 뒤에만 `--remote` 로 쓴다. 새 판이 읽고 쓰는 열이 (1) 전에는 운영 D1 에 없다.

## 5. 매달 대조 기록

| 실행 날짜 | 도구 | 넣은 D | 출력 첫 줄의 D | 같은가 |
|---|---|---|---|---|
| | | | | |
~~~~

골격에서 정한 것 몇 가지를 풀어 둔다.

- 3.1 의 근거 칸에는 양식 경로를 미리 적어 두고 `대조 날짜:` 뒤만 비워 둔다. V4 가 "근거 칸이 이 파일 경로를 가리킨다" 를 요구해서다.
- 단계 표는 단계마다 끝난 시각 칸이 있다. D·바꾼 행 수·(5) 가 선 시각처럼 항목에 속한 값은 단계 표에 복사하지 않고 3.3·3.4 칸에 직접 적게 했다(A6).
- (3) 은 실행할 명령이 없다. task 2절의 "단계마다 실행 명령" 에서 이 단계만 확인 절차로 대신한다.
- 상태 칸의 기본값 `미확인` 은 네 항목 모두 같다. 3.2 는 대조 결과에 따라 `해당 없음` 으로 바뀔 수 있다.
