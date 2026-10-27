<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-24
status: done
epic-key: fortune-calendar
task-id: TASK-6
deps: [TASK-0m, TASK-4, TASK-5, TASK-19]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-fortune-calendar-003, REQ-fortune-calendar-006, REQ-fortune-calendar-007, REQ-fortune-calendar-008, REQ-fortune-calendar-009, REQ-fortune-calendar-013, REQ-fortune-calendar-014, REQ-fortune-calendar-039, REQ-fortune-calendar-040, REQ-fortune-calendar-041, REQ-fortune-calendar-044, UX-fortune-calendar-01]
tested-by: [TC-fortune-calendar-001, TC-fortune-calendar-003, TC-fortune-calendar-007, TC-fortune-calendar-008, TC-fortune-calendar-009, TC-fortune-calendar-010, TC-fortune-calendar-011, TC-fortune-calendar-013, TC-fortune-calendar-016, TC-fortune-calendar-048, TC-fortune-calendar-057]
decided-by: [ADR-0005, ADR-0006, ADR-0008, UXDR-0005]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-5.md
related: []
supersedes: null
superseded-by: null
evidence: verify-fortune-calendar-TASK-6-3116f2800057
---

# TASK-6: 한국어 궁합 페이지 맨 앞에 이번 주 영역·이번 주 상세 자리·지난 주 목록을, 6축 점수 바로 앞에 그해 궁합 문장을 조립한다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-003(맨 앞 무료 한 줄), 006(산 주에 구매 버튼 없음), 007·008(어느 브라우저에서나, 지난 뒤에도 같은 상세), 009(산 주만 연다), 013(같은 주면 같은 콘텐츠), 014(열기 전 상태와 환불 판정), 039(다음 월요일 안내), 040(홈 화면 추가 안내, 궁합 쪽), 041(한국어가 아니면 지금 그대로, 궁합 쪽), 044(그해 궁합 문장, 6축·match-deep 그대로). UX-fortune-calendar-01. ADR-0006 2절 페이지 조립, ADR-0008 2절 단계 표지 `week`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 한국어 궁합 페이지를 연 사람이 기존 궁합 내용보다 먼저 이번 주 한 줄 운세와 다음 월요일 안내를 보고, 이번 주 상세를 사지 않았으면 구매 버튼, 결제 확인 뒤면 열기 전 표시와 열어보기, 연 뒤면 상세 풀이·데이트 코스·로또 다섯 줄을 본다. 지난 주에 산 상세는 지난 주 목록에서 골라 같은 문자열로 다시 본다. 6축 점수 바로 앞에 그해 궁합 문장이 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/app/[locale]/match/[id]/page.tsx`: 한국어이고 `isPhaseReleased('week')` 이면 `now = getNow()` 로 `getMatchWeekView(id, now, { week, paid })` 를 부르고 `WeekArea` → `PeriodDeepArea`(current) → `PastPeriodList` → (selected) `PeriodDeepArea` 를 기존 궁합 내용 앞에, `YearMatchLine` 을 6축 점수 바로 앞 형제로 둔다. 아니면 두 함수를 부르지 않고 지금 렌더 그대로다. 구매 버튼 `buyHref` 는 TASK-7 이 여는 이번 주 상세 결제 화면 주소다(이 task 는 그 주소 꼴만 쓴다).
  - `apps/web/app/[locale]/match/[id]/opengraph-image.tsx`: 바꾸지 않는다. 이 에픽 본문 함수를 import 하지 않는 것을 확인한다.
- 명시적 제외 (non-goals): 서버 액션·결제 복귀·결제 화면(TASK-7), 열람 기록 호출(TASK-9), 결과 페이지(TASK-8), match-deep 자리(ADR-0001 대로 그대로).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 궁합 페이지 테스트(기준 시각 2026-09-06 고정, 단계 닫힘 기본 환경이라 새 자리가 기대값에 끼지 않는다), TC-fortune-calendar-025·050 골든, open-to-unlock 의 match-deep 리포트 자리.

## 3. 의존성

- 선행 task: TASK-0m, TASK-4(`getMatchWeekView`·열어보기 route), TASK-5(컴포넌트·문구), TASK-19(Q-fortune-calendar-57 답대로 고친 TC-fortune-calendar-010)
- 외부 자원·결정: TC-fortune-calendar-016 의 환불 스크립트가 세 상품 id 를 받는 것은 TASK-0a 가 진입점에 더한 값을 쓴다. TC-fortune-calendar-008 의 D1·파일 구매 저장소 갈래는 TASK-0a 의 이관 0006(유일 색인 `purchases_period_uq`)과 TASK-3 의 세 구현을 쓴다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-001·003·048·057 이 통과한다. 이번 주 영역이 기존 궁합 내용의 첫 블록보다 앞이고, 한 줄 운세가 함수 값과 같으며, 다음 월요일 안내 날짜가 맞고, 그해 문장이 6축 점수 바로 앞이며 6축 점수 outerHTML 과 match-deep 본문이 두 해와 단계 닫힌 렌더에서 같다.
- [ ] V2 [integration]: 같은 명령에서 TC-fortune-calendar-007·009·010·011·013 이 통과한다. 산 주 구매 버튼 없음과 환불 뒤 다시 보임, 세션 P·O 의 같은 상세 문자열, 열기 직후 스냅숏 JSON(상세 풀이·데이트 코스 문자열과 로또 `LottoLine` 숫자 배열. 숫자를 `formatLottoLine` 한 글자가 렌더한 로또 다섯 줄과 같다, ADR-0006 2절 스냅숏 꼴), 지난 주 목록과 `?week=` 고른 자리의 문자열, 다른 주·match-deep·다른 궁합 비노출, 네 렌더의 로또 다섯 줄이 같다.
- [ ] V3 [integration]: 같은 명령에서 TC-fortune-calendar-008·016 이 통과한다. 메모리·D1·파일 세 구매 저장소에서 결제 확인 구매가 있으면 `already_bought`·결제 요청 0, 결제 확인 전 행만 있으면 같은 행 id 로 결제 요청 한 번(`reused`), 환불된 행만 있으면 새 행으로 결제 요청 한 번이고 확인 뒤 궁합 페이지의 이번 주 상세 자리가 열기 전 표시다. 열기 전 자리의 문서 순서와 문구, 열어보기 200 두 번과 열람 시각 불변, 연 구매 환불 거절·새 저장소의 열지 않은 구매 1,000원 전액, 환불 처리 중 409 다.
- [ ] V4 [static]: 새 비인수 단위 테스트가 한국어가 아닌 로캘과 `week` 단계가 닫힌 경우 궁합 페이지 렌더 동안 `getMatchWeekView` 호출이 0회임을 `vi.spyOn` 으로 확인하고 통과한다. `rg -n "fortune-calendar" apps/web/app/[locale]/match/[id]/opengraph-image.tsx` 출력이 0줄이다.
- [ ] V5 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). 같은 실행에서 기존 궁합 페이지 테스트의 통과 수가 착수 전과 같다.

## N. Notes

- TC-fortune-calendar-004·014(보호 경로 누출, 결제 화면과 지역 입력)와 TC-fortune-calendar-017(같은 주를 거의 같이 시작한 두 결제, 기존 `confirmPayment` 의 승인 전 확인)은 서버 액션·결제 복귀·결제 화면까지 봐야 끝나므로 TASK-7 의 V 다.
- 페이지는 요청마다 `getNow()` 를 한 번만 부르고 그 값을 뷰 함수에 넘긴다(ADR-0005 2절 기준 시각).
- 2026-10-24 S4a 다시 돌기: 아래 blocked 사유의 질문은 `[S3]` 표지 질문 Q-fortune-calendar-57 로 답이 났다(테스트 계획을 고치고 설계는 그대로). 스냅숏은 `PeriodDeepBody` JSON 이고 로또는 숫자 배열이며 글자를 스냅숏에 담지 않는다. 인수 테스트 고침은 QA task TASK-19 가 맡고 이 task 는 그 뒤에 선다. 이 task 의 구현은 스냅숏에 화면 글자를 더하지 않는다.

### blocked 사유 (2026-10-24)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: TC-fortune-calendar-010 의 131줄 단언(스냅숏 JSON 에 화면 로또 글자 포함)이 설계의 숫자 배열 스냅숏과 맞지 않아 사람 판정이 필요합니다. · 세션 f02a34e4-ceae-48ca-9097-449bfebbf6f2 · 기록: ultra_run_one (2026-10-24)

### blocked 사유 (2026-10-24)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #136 · head 57ed3d9 · tests: {"assigned": ["TC-fortune-calendar-001", "TC-fortune-calendar-003", "TC-fortune-calendar-007", "TC-fortune-calendar-008", "TC-fortune-calendar-009", "TC-fortune-calendar-010", "TC-fortune-calendar-011", "TC-fortune-calendar-013", "TC-fortune-calendar-016", "TC-fortune-calendar-048", "TC-fortune-calendar-057"], "counts": {"TC-fortune-calendar-001": {"run": 1, "skipped": 0}, "TC-fortune-calendar-002… · 검증: sdlc_task_verify (2026-10-24)
