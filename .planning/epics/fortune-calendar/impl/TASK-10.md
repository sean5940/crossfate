<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-23
last-reviewed: 2026-10-23
status: draft
epic-key: fortune-calendar
task-id: TASK-10
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-10.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-10 배포 체크리스트에 이관·로또 대조·세 단계 배포·개정 방침 대조·운영 항목·배포 뒤 서명 칸을 둔다

## 판정 요약

- 만드는 것: `.planning/epics/fortune-calendar/deploy-checklist.md` 새 파일 하나. open-to-unlock 체크리스트(`.planning/epics/open-to-unlock/deploy-checklist.md`)의 양식을 따라 배포 순서 (0)~(4)와 항목 여덟(상태·확인 시각·근거)과 롤백 규칙과 배포 뒤 서명 칸을 담는다. 상태는 모두 `미확인`이다. 코드·테스트 변경은 없다. 본문 초안은 N절에 있다.
- 지금 판정할 것:
  - V4 와 이 문서의 충돌. task V4 는 `git diff --name-only epic/fortune-calendar` 가 체크리스트 파일 하나만 담는다고 한다. 하네스 출력 계약상 이 구현 문서(`impl/TASK-10.md`)도 같은 브랜치에 커밋된다(같은 에픽 TASK-0a·0b·0d 의 impl 문서가 epic root 에 있다). V4 는 제품 산출물 기준으로 읽는다. diff 는 체크리스트와 impl 문서 둘이다. 원문 위치는 `tasks/TASK-10.md` 4절 V4.
  - 단계 표지 값을 넣는 법과 배포 끝 시각을 읽는 법은 이 task 가 정했다(TASK-0a 대응표 17행이 TASK-10 에 넘긴 확인). 값은 `apps/web` 에서 `npx wrangler secret put FORTUNE_CALENDAR_PHASES` 로 넣는다. `wrangler.jsonc` 에 `vars` 가 없고 `keep_vars: true` 다. `.env.production` 은 빌드 때 번들에 구워지고 커밋이 필요해 쓰지 않는다. 배포 끝 시각은 `secret put` 이 성공으로 끝난 시각이고 `npx wrangler deployments list` 의 가장 늦은 항목과 맞춘다. 근거는 open-to-unlock 체크리스트 2절의 `deployments list` 선례와 `cf:deploy` 가 sha 를 남기지 않는다는 관찰이다.
  - 배포 순서 0 은 필요하다고 정했다(TASK-0a 대응표 21행). `on conflict` 는 `apps/web/lib/db/d1.ts` `recordPurchase` 한 곳이다. 고친 커밋은 `57a6f2f0c4351544b50dfc5bc1300656f5b9f816` 이고 바뀐 파일은 `apps/web/lib/db/d1.ts` 하나다(`git show --stat` 확인). epic root 가 아직 main 에 머지되지 않아 open-to-unlock 약관 가지(P2)와 같은 방법을 쓴다. 운영 main 커밋 R 에서 가지를 따고 그 파일만 가져와 커밋 하나(P0)로 만들어 단계 표지 없이 배포한다.
  - `release.ts` 구현 담당. `apps/web/server/fortune-calendar/release.ts` 머리 주석은 "TASK-10 이 채운다" 와 "TASK-10 이 두 곳(`getCloudflareContext().env` 와 `process.env`)을 다 읽는다" 를 적었다. 이 task 는 문서 전용이고 non-goals 에 코드가 있다. 이 문서는 코드를 고치지 않는다. 메인이 확인한 바로는 구매 저장소·결제 시작 task(TASK-3)의 2절 영향 파일에 `release.ts`(`releasedPhases`·`isPhaseReleased`·`phaseOf`)가 있고 그 task V4 가 `releasedPhases()` 를 단언한다. 그래서 구현 몫은 정해져 있고 머리 주석의 "TASK-10" 은 옛 표기다. 주석은 그 task 가 스텁을 채울 때 함께 바뀐다.
  - 올해 단계 목표일은 2026-12-28 이다. 그날까지 올해 단계 task 가 epic root 에 머지되지 않을 것 같거나 그날 배포하지 못하면 사람에게 출시 순서를 다시 묻는다(PRD N절 A-fortune-calendar-06). 체크리스트에 이 규칙을 그대로 적는다.
  - batch 1개의 분량이 200줄을 넘을 수 있다. 문서 한 파일이라 나누지 않는다(오케스트레이터 지시). 분할 규칙의 예외다.
  - "이번 주 단계 배포 뒤 둘째 월요일 S" 는 "배포 끝 시각 뒤 첫 월요일(KST) 다음 월요일" 로 읽었다. 원문(`context/TASK-0b.md` TC-053 전제와 ADR-0008 2절 매주 월요일 줄)은 "둘째 월요일" 만 적었다.
- 남은 위험:
  - 단계 표지 값이 코드에 닿는지는 이 문서가 확인하지 못한다. 체크리스트의 화면 확인 칸이 안 보이면 `확인됨` 으로 적지 않고 엔지니어에게 넘기게 했다.
  - `weekly-revisit.ts` 와 `revisit-mondays.ts` 는 지금 스텁이다(TASK-9 가 채운다). 운영 D1 을 고르는 인자는 맞춤 칸으로 둔다.
  - D1 이 이관 파일 하나를 한 트랜잭션으로 적용하는지는 저장소 안에 근거가 없다(TASK-0a 대응표 24행). 적용 전 time-travel 북마크와 행 수 대조가 이 위험을 받는다.
  - `verify_gate_mapping.py fortune-calendar TASK-10` 이 `GATE_MAPPING=skipped`(형식 밖: task 「검증 기준」에서 V 항목을 못 읽음)로 끝났다. 판정을 안 한 것이라 통과로 세지 않고 4절 V1~V4 의 게이트 값(static·device)을 손으로 확인했다.
  - 로또 대조·방침 대조·올해 마감·서명 칸은 운영자가 배포 전후에 채운다. 이 task 의 diff 만으로는 그 내용이 맞는지 알 수 없다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `weekly-revisit.ts`·`revisit-mondays.ts` 의 운영 D1 선택 인자 | 열람 기록·재열람 집계 task 의 머지 | 그 task 머리말이 확정한 인자로 체크리스트 맞춤 칸을 고친다 |

## 1. 가정·전제

- A1: 이 task 는 문서 전용이다. 만드는 파일은 `.planning/epics/fortune-calendar/deploy-checklist.md` 하나다(위치는 TASK-0a 대응표 18행). 코드·테스트·마이그레이션은 건드리지 않는다.
- A2: 양식과 문체는 open-to-unlock 체크리스트를 따른다. 그 파일은 고치지 않는다. 이 에픽과 맞지 않는 부분(지침 대조·D·열어보기)은 옮기지 않는다.
- A3: 배포 순서는 ADR-0008 2절의 (0)~(4)다. (0) 이 (1) 보다 먼저인 까닭은 다시 만든 `purchases` 에 `(product_id, target_id)` 와 맞는 유일 제약이 없어서다. 고치지 않은 옛 코드는 이관 직후 luck-deep·match-deep 결제 확인에서 SQL 오류를 낸다.
- A4: (0) 은 단계 표지가 없는 배포다. R 을 정하는 법은 open-to-unlock 체크리스트 2절 「운영 배포 기록과 뿌리 R」을 옮긴다. sha 는 사람이 적고 `git merge-base --is-ancestor R origin/main` 종료 코드 0 을 본다. 짐작해 적지 않는다.
- A5: 단계 표지 값은 Worker 바인딩으로 넣는다. 값 변천은 `week` 다음 `week,year` 다음 `week,year,group` 이다. 단계 하나를 여는 차례는 네 걸음이다.
  - (a) 그때의 main 머리 H 를 체크아웃한 깨끗한 작업트리에서 `corepack pnpm cf:deploy`. 표지는 직전 값 그대로라 새 단계는 닫혀 있다.
  - (b) `npx wrangler secret put FORTUNE_CALENDAR_PHASES` 로 새 값을 입력한다. 이 명령이 새 버전을 배포한다. 성공으로 끝난 시각이 그 단계의 배포 끝 시각이다.
  - (c) `npx wrangler deployments list` 에서 생성 시각이 가장 늦은 항목을 적는다. 그 시각이 (b) 시각과 몇 분 안으로 맞는지 본다. 새 항목이 없으면 같은 H 로 `cf:deploy` 를 다시 돌리고 그 끝 시각을 쓴다.
  - (d) 운영 `ko` 화면에서 새 단계 자리를 본다. 이번 주는 궁합 페이지 맨 앞 이번 주 영역이다. 올해는 결과 페이지 `03.year_area` 올해 영역과 올해 상세 자리다. 그룹은 결과 페이지 그룹 자리다.
- A6: 롤백은 ADR-0008 2절 그대로다. 이관은 되돌리지 않는다. 다시 만든 `purchases` 를 옛 표 제약으로 되돌리지 않는다. 단계를 연 뒤 그 단계 상품(`week-deep`·`year-deep`·`group-deep`)의 결제 확인이 한 건이라도 있으면 표지를 빼지 않고 앞으로 고친다. 확인 조회는 `npx wrangler d1 execute crossfate-db --remote --command "select count(*) from purchases where product_id = '<상품 id>' and settled = 1"` 다. 결제 확인 전이면 `secret put` 으로 그 단계를 뺀 값을 넣어 되돌린다. 전부 빼려면 `npx wrangler secret delete FORTUNE_CALENDAR_PHASES` 를 쓴다. 값이 없으면 어느 단계도 열리지 않는다.
- A7: 새 화면이나 뷰를 띄우는 task 가 아니라서 컨테이너 대안 검토는 해당 없음이다.
- A8: 운영 배포와 운영 D1 반영은 사용자 승인 뒤에 한다(AGENTS.md 배포 규칙). 체크리스트 쓰는 법 절에 옮긴다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.planning/epics/fortune-calendar/deploy-checklist.md` | 신규 | 이 task 의 산출물. TASK-0a 대응표 18행이 정한 위치이고 지금은 없다 | read |
| `.planning/epics/open-to-unlock/deploy-checklist.md` | 변경 없음(본보기) | 양식·문체·R 찾는 법의 본보기. 읽기만 한다 | read |
| `apps/web/lib/db/d1.ts` | 변경 없음(참조) | 배포 순서 0 의 대상. 마지막 변경 커밋이 `57a6f2f` 임을 `git log` 로 확인했다 | read |
| `apps/web/migrations/0006_fortune_calendar.sql` | 변경 없음(참조) | 체크리스트 (1) 이 적용하는 이관. 실재 확인 | read |
| `apps/web/server/fortune-calendar/release.ts` | 변경 없음(참조) | 단계 표지를 읽는 모듈. 지금 스텁 | read |
| `apps/web/server/fortune-calendar/lotto-copy.ts` | 변경 없음(참조) | `LOTTO_BANNED_PHRASES_KO` 가 있는 곳(7행). 로또 대조 근거 칸이 가리킨다 | read |
| `integration_test/acceptance/fortune-calendar/lotto-copy-ban.test.ts` | 변경 없음(참조) | TC-fortune-calendar-083 파일. 로또 대조 근거 칸이 가리킨다 | read |
| `apps/web/scripts/ops/weekly-revisit.ts` | 변경 없음(참조) | 운영 항목의 명령. 지금 스텁 | read |
| `apps/web/scripts/ops/revisit-mondays.ts` | 변경 없음(참조) | 운영 항목의 명령. 지금 스텁이고 머리말에 인자와 종료 코드가 있다 | read |

**손대지 말 것**: payment-launch·open-to-unlock 의 체크리스트와 측정 기록 파일. 코드·테스트·마이그레이션 전부. `LOTTO_BANNED_PHRASES_KO` 의 내용(대조 결과 반영은 대조 기록 뒤 따로 바꾸는 커밋이다). 개인정보처리방침 문장.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 배포 체크리스트 신규 작성 | `.planning/epics/fortune-calendar/deploy-checklist.md` | static: 파일을 읽어 항목 여덟·세 칸·`미확인`·하위 칸·배포 순서 (0)~(4)·롤백을 대조한다. 이 batch 는 결함 종류 다섯을 새로 쓰거나 고치지 않아 테스트 파일이 없다. 끝에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` |

batch 1개(커밋 하나 한 책임: 체크리스트 작성)다. 분량 예외는 판정 요약에 적었다.

verification_commands:

```text
bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar
```

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | 체크리스트를 읽어 항목 여덟의 이름과 순서와 세 칸과 상태 `미확인` 과 이관·로또·방침 하위 칸을 하나씩 대조한다 | 체크리스트 파일에 위 항목 여덟이 이 순서로 있고 항목마다 상태·확인 시각·근거 세 칸이 있으며 상태가 모두 `미확인` 이다. 이관 0006 운영 적용 항목의 근거 칸에 적용 시각·적용 전후 `purchases` 행 수(전체·상품별)·배포 순서 0 필요 여부와 그 배포 커밋 sha 하위 칸이 있다. 로또 대조와 방침 대조 항목의 근거 칸에 ADR-0008 2절이 적은 하위 칸이 모두 있다(방침 대조의 흐름별 판정 일곱: 본인 입력 REQ-fortune-calendar-023, 보관, 나가기 삭제와 남은 판 028·050·063, 결과 지우기 030·053, 그룹 지우기와 남은 판 029·052·054·062, 멤버 0명 그룹 지우기 065, 멤버 아닌 브라우저 노출 범위 049). <!-- style-exempt: V 원문 인용 --> |
| V2 | 1 | static | 배포 순서 절을 읽어 (0)~(4) 순서와 (0) 이 앞서는 까닭과 단계별 값과 단계 조건과 목표일 규칙과 롤백 규칙의 문구를 대조한다 | 파일의 배포 순서가 (0) 기존 충돌 대상 SQL 을 고친 커밋의 단계 표지 없는 운영 배포 -> (1) 이관 0006 적용과 적용 전후 `select count(*) from purchases`·상품별 행 수 대조 -> `FORTUNE_CALENDAR_PHASES=week` -> `week,year` -> `week,year,group` 이고, (0) 이 (1) 보다 먼저여야 하는 까닭(고치지 않은 옛 코드는 이관 직후 luck-deep·match-deep 결제 확인에서 SQL 오류)을 적으며, 이번 주 단계 조건(로또 대조 확인됨, 목록과 상수 같음, TC-fortune-calendar-083 green), 올해 단계 마감(2027-01-01T00:00:00+09:00 앞, 목표일 2026-12-28 과 그날 사람에게 다시 묻는 규칙), 그룹 단계 조건(방침 대조 확인됨, 미충족이면 고친 방침이 늦지 않게), 롤백 규칙을 담는다. <!-- style-exempt: V 원문 인용 --> |
| V3 | 1 | device | PR 본문 대응표(메인이 쓴다)에 TC 관측 항목과 체크리스트 칸과 서명 값이 있다. 초안은 N절 「V3 대응표 초안」이다. 네 TC 의 서명은 배포 뒤 사람이 남긴다 | device_manual TC-fortune-calendar-019·042·052·053 의 관측 항목마다 체크리스트의 어느 칸으로 확인하는지와 서명에 적을 값(커밋 sha·배포 끝 시각·대조 날짜·`revisit-mondays` 끝 JSON 줄)의 대응표가 PR 본문에 있다. 네 TC 의 서명은 배포 뒤 사람이 `sdlc sign` 으로 남기고 그때까지 S5 는 사람이 만든 면제로 넘긴다(PRD N절 Q-fortune-calendar-48). |
| V4 | 1 | static | `git diff --name-only origin/epic/fortune-calendar` 의 제품 산출물이 체크리스트 하나뿐인지 본다. impl 문서가 함께 나오는 것은 출력 계약이라 제외한다 | `git diff --name-only epic/fortune-calendar` 가 체크리스트 파일 하나만 담는다. |

## 5. 리스크·트레이드오프

- 리스크: `secret put` 으로 단계를 열어도 `release.ts` 가 값을 못 읽으면 단계가 열리지 않는다. 지금은 스텁이다. 대응은 단계마다 (d) 화면 확인을 `확인됨` 의 조건으로 두는 것이다. 안 보이면 엔지니어에게 넘긴다.
- 리스크: R 을 짐작으로 정하면 P0 가 운영에서 되돌려지는 변경을 만든다(open-to-unlock 약관 가지와 같다). 대응은 R 을 사람이 sha 로 적고 `git merge-base --is-ancestor R origin/main` 종료 코드 0 과 `deployments list` 시각 대조를 거치는 것이다. 못 정하면 멈춘다.
- 리스크: 이관 한 트랜잭션 가정(대응표 24행)이 틀리면 중간 실패에서 `purchases` 가 반쯤 바뀐다. 대응은 적용 전 time-travel 북마크와 적용 전후 행 수 대조 칸이다.
- 리스크: 올해 단계 마감(2027-01-01T00:00:00+09:00)을 넘기면 NFR-fortune-calendar-03 을 어긴다. 대응은 목표일 2026-12-28 과 사람에게 다시 묻는 규칙이다. 시각 비교는 오프셋을 `+09:00` 으로 맞춘 글자 순서로 한다.
- 리스크: 단계를 연 뒤 표지를 빼면 산 기간 상세 자리가 안 그려진다(REQ-fortune-calendar-008·019·047). 대응은 그 단계 상품 결제 확인 조회와 "한 건이라도 있으면 앞으로 고친다" 규칙이다.
- 트레이드오프: batch 1개는 200줄을 넘을 수 있다. 문서 한 파일의 절반만 커밋하면 읽을 수 없는 체크리스트가 남아서 나누지 않는다.
- graphify skip 사유: 신규 문서 파일뿐이고 export 된 공용 심볼 수정이 없다. worktree 에서는 graphify MCP 를 쓰지 않는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static 파일 대조(항목 여덟 순서·세 칸·미확인·이관/로또/방침 하위 칸) <br> V2 충족 · static 파일 대조(배포 순서 (0)~(4)·까닭·단계 조건·마감·롤백) <br> V3 대기 · device(PR 본문 대응표는 메인이 씀) <br> V4 충족 · static git diff(제품 산출물은 체크리스트 하나) <br> 게이트: gate_verify.sh 결과는 보고 참조 | skip: 신규 문서 파일뿐이고 export 심볼 변경 없음 | 안 돌림: 코드 변경이 없어 되돌릴 판별자가 없음 | 테스트: 새 테스트 없음(문서 전용) <br> 주석 문체: 직역·의인화·자리 0건 |

## N. Notes

### 체크리스트 본문 초안

워커는 아래 초안을 `deploy-checklist.md` 로 옮긴다. `<...>` 는 운영자가 채우는 자리다. 상태 칸은 모두 `미확인`으로 두고 확인 시각 칸은 비운다. 3.1~3.8 의 괄호 줄은 요약이다. 워커는 open-to-unlock 체크리스트 3절처럼 `| 칸 | 값 |` 표로 풀어 쓴다. 초안이 가리키는 경로(`d1.ts`·`0006_fortune_calendar.sql`·`release.ts`·`lotto-copy.ts`·`lotto-copy-ban.test.ts`)는 이 worktree 에서 실재를 확인했다.

~~~~markdown
# fortune-calendar 배포 체크리스트

운영자가 위에서 아래로 따라가며 칸을 채운다. ADR-0008 2절의 배포 순서와 배포 체크리스트와 롤백을 옮겼다. 양식은 `.planning/epics/open-to-unlock/deploy-checklist.md` 를 따랐고 그 파일은 고치지 않는다.

## 1. 쓰는 법

- 운영 D1 반영(`d1:remote`)과 운영 배포(`cf:deploy`, `secret put`)는 사용자 승인을 받은 뒤에 한다.
- `wrangler` 와 `corepack pnpm` 명령은 `apps/web` 에서 실행한다. 스크립트 경로는 저장소 뿌리 기준이다.
- 시각은 초까지 오프셋이 붙은 ISO 8601 로 적는다(`2026-12-28T10:00:00+09:00`). 시각끼리 견줄 때는 오프셋을 `+09:00` 으로 맞춘 뒤 글자 순서로 본다.
- 상태 칸에는 `확인됨`, `해당 없음`, `미확인` 셋 중 하나만 적는다. 처음에는 모두 `미확인` 이다.
- 접근 토큰과 비밀 값은 적지 않는다. 단계 이름(`week`·`year`·`group`)은 비밀이 아니라 적는다.
- `cf:deploy` 는 그 명령을 부른 작업트리를 빌드해 올리고 sha 를 남기지 않는다. 배포 커밋 sha 는 배포한 작업트리의 `git rev-parse HEAD` 를 사람이 적는다. 작업트리는 `git status --porcelain` 이 빈 출력이어야 한다.
- 커밋 이름이다. R 은 배포 직전에 운영에 서 있는 main 커밋이다. P0 는 R 위에 `d1.ts` 하나만 가져온 (0) 의 배포 커밋이다. H 는 단계 배포에 쓰는 그때의 main 머리 커밋이다.

## 2. 배포 순서

(0) 에서 (4) 까지 이 순서로만 한다. 각 단계의 끝난 시각 칸이 비어 있으면 다음 단계로 가지 않는다.

### (0) 기존 충돌 대상 SQL 을 고친 배포 (단계 표지 없음)

필요하다. TASK-0a 대응표 21행: `on conflict (product_id, target_id)` 는 `apps/web/lib/db/d1.ts` 의 `recordPurchase` 한 곳이다. 고친 커밋은 `57a6f2f0c4351544b50dfc5bc1300656f5b9f816` 이고 바꾼 파일은 `apps/web/lib/db/d1.ts` 하나다.

(0) 이 (1) 보다 먼저인 까닭: (1) 이 다시 만드는 `purchases` 에는 `(product_id, target_id)` 와 맞는 유일 제약이 없다. 고치지 않은 옛 코드는 이관 직후 luck-deep·match-deep 결제 확인에서 SQL 오류를 낸다.

epic root 가 main 에 머지되기 전이면 R 에서 가지를 따고 그 파일만 가져와 커밋 하나(P0)로 만든다.

#### 운영 배포 기록과 뿌리 R

(open-to-unlock 체크리스트 2절 「운영 배포 기록과 뿌리 R」을 옮겨 적는다. R 은 사람이 배포 직전에 sha 로 적는다. `git fetch origin` 뒤 `git merge-base --is-ancestor R origin/main` 종료 코드 0 을 본다. 짐작해 적지 않고 못 정하면 멈춘다. `npx wrangler deployments list` 에서 생성 시각이 가장 늦은 항목이 R 을 낸 배포와 몇 분 안으로 맞는지 본다.)

#### 가지와 커밋

```text
git switch -c <가지 이름> R
git checkout 57a6f2f0c4351544b50dfc5bc1300656f5b9f816 -- apps/web/lib/db/d1.ts
git status --short
git commit -m "<메시지에 57a6f2f 전체 sha>"
```

다른 세션이 쓰는 체크아웃이면 `git worktree add -b <가지 이름> <작업트리 경로> R` 로 따로 만든 작업트리에서 한다. `git status --short` 가 `apps/web/lib/db/d1.ts` 밖의 경로를 내면 커밋하지 않고 멈춘다. `git cherry-pick` 은 쓰지 않는다. 커밋을 만든 뒤 머리가 P0 다.

#### 만든 뒤 빌드와 배포

P0 를 체크아웃한 깨끗한 작업트리에서 CIC-0001 의 다섯 명령을 같은 순서로 돌린다. 종료 코드가 모두 0 이어야 한다.

```text
corepack pnpm install --frozen-lockfile --prefer-offline
corepack pnpm test --exclude '**/acceptance/**'
corepack pnpm typecheck
corepack pnpm --filter @crossfate/web lint
corepack pnpm build
```

배포 전 확인 셋이다. 하나라도 통과하지 못하면 내지 않는다.

1. `npx wrangler deployments list` 가장 늦은 항목이 R 을 읽을 때와 같다.
2. `git merge-base --is-ancestor R P0` 종료 코드가 0 이다.
3. `git diff --name-only R P0` 가 `apps/web/lib/db/d1.ts` 하나뿐이다.

```text
git status --porcelain
git rev-parse HEAD
corepack pnpm cf:deploy
```

`FORTUNE_CALENDAR_PHASES` 는 이 배포에서 건드리지 않는다. 배포 직후 `npx wrangler deployments list` 의 가장 늦은 항목과 배포 끝 시각을 적는다. 운영의 luck-deep·match-deep 결제 확인이 이전처럼 도는지 서버 로그에서 본다.

| 칸 | 값 |
|---|---|
| R sha 와 출처 | |
| P0 sha | |
| CIC-0001 다섯 명령 종료 코드 | |
| 끝난 시각 | |

### (1) 이관 0006 운영 적용

`apps/web/migrations/0006_fortune_calendar.sql` 이 `purchases` 를 다시 만들고 칸과 표를 더한다. (0) 의 끝난 시각이 적혀 있어야 시작한다. 옛 코드는 새 칸과 표를 읽지 않고 luck-deep·match-deep 행의 유일성이 그대로라 그대로 돈다. AGENTS.md 배포 규칙의 순서에 적용 전후 행 수 조회를 끼웠다.

```text
npx wrangler d1 migrations list crossfate-db --remote
npx wrangler d1 time-travel info crossfate-db
npx wrangler d1 execute crossfate-db --remote --command "select count(*) from purchases"
npx wrangler d1 execute crossfate-db --remote --command "select product_id, count(*) from purchases group by product_id order by product_id"
corepack pnpm d1:remote
npx wrangler d1 execute crossfate-db --remote --command "pragma table_info(purchases)"
npx wrangler d1 execute crossfate-db --remote --command "select count(*) from purchases"
npx wrangler d1 execute crossfate-db --remote --command "select product_id, count(*) from purchases group by product_id order by product_id"
```

첫 명령의 대기 목록에 0006 이 있는지 본다. 0006 밖의 이관이 함께 있으면 `d1:remote` 를 돌리지 말고 그 이관이 무엇인지 먼저 확인한다. `pragma table_info` 에 `period_key` 와 `viewer_result_id` 가 보여야 한다. 적용 전후 전체 행 수와 상품별 행 수가 같아야 한다.

### (2) 이번 주 단계 (값 `week`)

시작 조건은 셋이다. 3.2 로또 대조가 `확인됨` 이다. `LOTTO_BANNED_PHRASES_KO`(`apps/web/server/fortune-calendar/lotto-copy.ts`)가 대조 기록의 금지 표현 목록과 같다. 그 배포 빌드에서 TC-fortune-calendar-083(`integration_test/acceptance/fortune-calendar/lotto-copy-ban.test.ts`)이 green 이다. 하나라도 아니면 내지 않는다(REQ-fortune-calendar-015). (1) 의 끝난 시각이 적혀 있어야 한다.

단계 하나를 여는 차례다. 올해와 그룹 단계도 같다.

1. 그때의 main 머리 H 를 체크아웃한 깨끗한 작업트리에서 `corepack pnpm cf:deploy`. 표지는 직전 값 그대로라 새 단계는 아직 닫혀 있다.
2. `npx wrangler secret put FORTUNE_CALENDAR_PHASES` 로 새 값을 프롬프트에 입력한다. 이 명령이 새 버전을 배포한다. 성공으로 끝난 시각이 그 단계의 배포가 끝난 시각이다.
3. `npx wrangler deployments list` 에서 생성 시각이 가장 늦은 항목을 적고 그 시각이 2 의 시각과 몇 분 안으로 맞는지 본다. 새 항목이 없으면 같은 H 로 `cf:deploy` 를 다시 돌리고 그 끝 시각을 쓴다.
4. 운영 `ko` 화면을 브라우저로 열어 새 단계 자리를 본다. 이번 주는 궁합 페이지 맨 앞 이번 주 영역이다. 보이지 않으면 값이 코드에 닿지 않은 것이라 `확인됨` 으로 적지 않고 엔지니어에게 넘긴다.

### (3) 올해 단계 (값 `week,year`)

배포 끝 시각이 2027-01-01T00:00:00+09:00 앞이어야 한다(NFR-fortune-calendar-03, AC-fortune-calendar-044). 목표일은 2026-12-28 이다. 그날까지 올해 단계 task 가 epic root 에 머지되지 않을 것 같거나 그날 배포하지 못하면 사람에게 출시 순서를 다시 묻는다(PRD N절 A-fortune-calendar-06). 위 차례로 값 `week,year` 를 넣는다. 화면 확인은 결과 페이지 `03.year_area` 올해 영역과 올해 상세 자리다.

### (4) 그룹 단계 (값 `week,year,group`)

시작 조건은 3.5 개인정보처리방침 대조가 `확인됨` 인 것이다. 미충족 판정이 있으면 고친 방침의 운영 배포 시각이 이 배포 시각보다 늦지 않아야 한다. 같은 배포에 담거나 먼저 낸다(REQ-fortune-calendar-034, AC-fortune-calendar-034). 위 차례로 값 `week,year,group` 을 넣는다. 화면 확인은 결과 페이지 그룹 자리다.

(2)·(3)·(4) 는 그때의 main 에서 배포한다. 단계 표지가 다음 단계 코드를 닫아 두므로 main 에 다음 단계 코드가 머지돼 있어도 된다.

## 3. 여덟 항목

항목마다 칸은 상태 확인 시각 근거다. 상태는 처음에 모두 `미확인` 이다.

### 3.1 이관 0006 운영 적용
(근거 하위 칸: 적용 시각 | 적용 전 행 수 전체·상품별 | 적용 후 행 수 전체·상품별 | 같은가 | 배포 순서 0 이 필요했는지(필요함, TASK-0a 대응표 21행)와 그 배포 커밋 sha(P0 sha 와 가져온 커밋 57a6f2f0c4351544b50dfc5bc1300656f5b9f816) | time-travel 북마크)

### 3.2 로또 표시·광고 대조
(REQ-fortune-calendar-015. 근거 하위 칸: 대조한 공정위 로또 번호 추천 업체 제재 사례의 사건·의결 번호 | 표시광고법 조항 | 사례별 문제 표현 | 금지 표현 목록 | 대조 날짜(이번 주 단계 배포가 끝난 시각보다 앞섬) | `LOTTO_BANNED_PHRASES_KO` 를 바꾼 커밋 | 목록과 상수가 같은가 | TC-fortune-calendar-083 결과(그 배포 빌드에서 돈 CIC-0002 링크))

### 3.3 이번 주 단계 운영 배포
(근거 하위 칸: 배포 커밋 sha | 배포가 끝난 시각 | 단계 표지 값 `week` | `deployments list` 항목 | 화면 확인)

### 3.4 올해 단계 운영 배포
(근거 하위 칸은 3.3 과 같고 값은 `week,year`. 추가: 2027-01-01T00:00:00+09:00 보다 앞서는가. 목표일 2026-12-28)

### 3.5 개인정보처리방침 대조
(REQ-fortune-calendar-034. 근거 하위 칸: 대조한 방침 조항(운영 `ko` `/legal/privacy`) | 흐름별 판정 일곱 = 본인 입력 REQ-fortune-calendar-023 / 보관 / 나가기 삭제와 남은 판 028·050·063 / 결과 지우기 030·053 / 그룹 지우기와 남은 판 029·052·054·062 / 멤버 0명 그룹 지우기 065 / 멤버 아닌 브라우저 노출 범위 049 | 대조 날짜(그룹 단계 배포보다 앞섬) | 미충족이면 고친 방침 문장과 그 운영 배포 시각(그룹 단계 배포 시각보다 늦지 않음))

### 3.6 그룹 단계 운영 배포
(근거 하위 칸은 3.3 과 같고 값은 `week,year,group`)

### 3.7 운영 항목 (주마다 한 줄)

이번 주 단계 운영 배포가 끝난 시각이 NFR-fortune-calendar-04 의 REQ-fortune-calendar-036 을 담은 운영 배포다.

| 칸 | 값 |
|---|---|
| 그 시각(3.3 의 배포가 끝난 시각) | |
| S (그 시각 뒤 첫 월요일 KST 의 다음 월요일) | |

운영자가 월요일(KST)마다 지난주 월요일을 대상 주로 아래 둘을 돈다. 그날 시작한 주는 아직 진행 중이라 대상 주로 쓰지 않는다.

```text
node apps/web/scripts/ops/weekly-revisit.ts --week <지난주 월요일> --record
node apps/web/scripts/ops/revisit-mondays.ts --since <S>
```

종료 코드는 0 성공(`revisit-mondays` 는 빠진 날 0)과 2 빠진 날 있음과 1 실패다. 운영 D1 을 고르는 인자는 스크립트를 만드는 task(열람 기록·재열람 집계 task) 머리말을 따른다. 이 줄은 그 task 머지 때 맞춤 칸이다.

| 월요일 날짜 | 대상 주 | weekly-revisit 출력 첫 줄 실행 시각 | 종료 코드 | revisit-mondays 빠진 월요일 수와 끝 JSON 줄 |
|---|---|---|---|---|
| | | | | |

### 3.8 배포 뒤 서명
(근거 하위 칸: 이번 주 단계 배포 뒤 둘째 월요일 0시 KST 에 운영 궁합 페이지 이번 주 영역이 새 주로 바뀌는지 본 기기 확인과 그 서명 id(Q-fortune-calendar-48) | TC-fortune-calendar-019 서명 id | 042 서명 id | 052 서명 id | 053 서명 id. 서명은 배포 뒤 사람이 `sdlc sign` 으로 남긴다. 그때까지 S5 는 사람이 만든 면제로 넘긴다.)

## 4. 롤백

(A6 의 내용을 그대로 옮긴다. 조회 명령과 표지를 빼는 명령을 포함한다.)
~~~~

### V3 대응표 초안 (PR 본문용)

| TC | 관측 항목 | 체크리스트 칸 | 서명에 적을 값 |
|---|---|---|---|
| TC-fortune-calendar-019 | 대조한 제재 사례(사건·의결 번호)와 표시광고법 조항과 사례별 문제 표현과 금지 표현 목록과 대조 날짜 | 3.2 근거 칸 | 체크리스트 커밋 sha 와 배포 커밋 sha(3.3)와 대조 날짜와 배포 끝 시각(3.3) |
| TC-fortune-calendar-019 | 대조 날짜가 이번 주 단계 배포가 끝난 시각보다 앞섬 | 3.2 대조 날짜 칸과 3.3 배포가 끝난 시각 칸 | 위와 같음 |
| TC-fortune-calendar-019 | `LOTTO_BANNED_PHRASES_KO` 가 목록과 같고 TC-fortune-calendar-083 이 그 빌드에서 green | 3.2 상수를 바꾼 커밋 칸과 목록 일치 칸과 083 결과 칸 | 083 결과 CIC-0002 링크 |
| TC-fortune-calendar-042 | 대조한 방침 조항과 흐름별 판정 일곱과 대조 날짜가 그룹 단계 배포보다 앞섬 | 3.5 근거 칸과 3.6 배포가 끝난 시각 | 체크리스트 커밋 sha 와 방침 페이지 URL 과 배포 시각들 |
| TC-fortune-calendar-042 | 미충족이면 운영 방침 페이지에 그 흐름 문장이 있고 배포 시각이 그룹 단계 배포 시각보다 늦지 않음 | 3.5 고친 방침 문장과 운영 배포 시각 칸 | 방침 페이지 URL 과 두 배포 시각 |
| TC-fortune-calendar-052 | 올해 단계 배포 끝 시각이 2027-01-01T00:00:00+09:00 보다 앞서고 체크리스트 시각과 같음 | 3.4 배포가 끝난 시각 칸과 `deployments list` 항목 칸 | 배포 커밋 sha 와 배포 기록에서 읽은 끝 시각과 확인 시각 |
| TC-fortune-calendar-052 | 운영 결과 페이지에 올해 영역(`03.year_area`)과 올해 상세 자리가 있음 | 3.4 화면 확인 칸 | 확인 시각 |
| TC-fortune-calendar-053 | S 부터 확인한 날까지 `revisit-mondays` 종료 코드 0 과 빠진 월요일 0 과 월요일마다 한 줄 | 3.7 S 칸과 주마다 줄 표 | S 와 확인한 날과 `revisit-mondays` 끝 JSON 줄과 운영 커밋 sha |
| Q-fortune-calendar-48 | 둘째 월요일 0시 KST 에 이번 주 영역이 새 주로 바뀜(기기 확인) | 3.8 배포 뒤 서명 칸 | 기기 확인 서명 id |

### 작성 시 주의

- 체크리스트 본문은 위 초안을 옮기되 문장을 다듬어도 항목 여덟의 이름·순서·세 칸·하위 칸과 배포 순서 (0)~(4) 문구는 바꾸지 않는다.
- 한자와 이모지를 쓰지 않는다.
