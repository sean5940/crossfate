<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-23
last-reviewed: 2026-10-23
status: done
epic-key: fortune-calendar
task-id: TASK-10
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: low
implements: [REQ-fortune-calendar-015, REQ-fortune-calendar-034, NFR-fortune-calendar-03, NFR-fortune-calendar-04]
tested-by: [TC-fortune-calendar-019, TC-fortune-calendar-042, TC-fortune-calendar-052, TC-fortune-calendar-053]
decided-by: [ADR-0008]
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-fortune-calendar-TASK-10-8e5150167681
---

# TASK-10: 배포 체크리스트에 이관·로또 대조·세 단계 배포·개정 방침 대조·운영 항목·배포 뒤 서명 칸을 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): REQ-fortune-calendar-015(로또 번호 운영 배포 전 표시·광고 대조 기록과 금지 표현 목록), 034(그룹 궁합 운영 배포 전 개인정보처리방침 대조 기록), NFR-fortune-calendar-03(2027년판 배포가 새해 0시보다 앞섬), 04(매주 월요일 집계). ADR-0008 2절 배포 순서·배포 체크리스트·롤백.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 체크리스트 하나를 따라 (기존 `on conflict (product_id, target_id)` SQL 을 고친 코드의 먼저 배포 →) 이관 0006 적용 → 이번 주 단계(로또 대조 확인 뒤) → 올해 단계(2027-01-01 00:00 KST 전, 목표일 2026-12-28) → 그룹 단계(방침 대조 확인 뒤) 순서로 배포하고, 항목마다 상태·확인 시각·근거를 남긴다. device_manual TC 넷의 서명이 이 칸을 근거로 한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `.planning/epics/fortune-calendar/deploy-checklist.md`(ADR-0008 2절 가정 위치. TASK-0a 대응표가 다른 위치를 정했으면 그곳). 항목: 이관 0006 운영 적용 | 로또 표시·광고 대조 | 이번 주 단계 운영 배포 | 올해 단계 운영 배포 | 개인정보처리방침 대조 | 그룹 단계 운영 배포 | 운영 항목(주마다 한 줄) | 배포 뒤 서명. 칸: 상태(`확인됨 | 해당 없음 | 미확인`), 확인 시각(ISO 8601 + 오프셋), 근거. 항목별 근거 칸의 내용은 ADR-0008 2절 배포 체크리스트 줄 그대로다(이관 0006 운영 적용의 적용 시각·적용 전후 `purchases` 행 수(전체·상품별)·배포 순서 0 이 필요했는지와 그 배포 커밋 sha, 로또 대조의 사건·의결 번호와 조항·사례별 문제 표현·금지 표현 목록·대조 날짜와 `LOTTO_BANNED_PHRASES_KO` 커밋·TC-fortune-calendar-083 결과, 방침 대조의 흐름별 판정 일곱과 미충족 시 고친 방침 배포 시각 등).
  - 같은 파일에 배포 순서 0~4(ADR-0008 2절), 각 단계의 `FORTUNE_CALENDAR_PHASES` 값, 단계 배포 조건, 롤백 규칙(이관은 되돌리지 않고 다시 만든 `purchases` 를 옛 표 제약으로 되돌리지 않음, 그 단계 상품 결제 확인이 한 건이라도 있으면 표지를 빼지 않음)을 적는다. 배포 순서 0 은 TASK-0a 대응표가 기존 SQL 에서 `on conflict (product_id, target_id)` 를 찾은 경우의 단계다. 계획 세션이 본 Source 에서는 `apps/web/lib/db/d1.ts` 의 `recordPurchase` 가 그 꼴이라 TASK-0a 가 두 스키마에서 도는 꼴로 고친 커밋을 이관 적용 전에 운영에 배포하는 단계로 적는다.
- 명시적 제외 (non-goals): 대조 자체와 운영 배포 실행(운영자가 한다), `LOTTO_BANNED_PHRASES_KO` 의 대조 결과 반영(대조 기록 뒤 따로 바꾸는 커밋), 개인정보처리방침 문장 수정, 코드.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): payment-launch·open-to-unlock 의 체크리스트·측정 기록 파일(이 task 는 이 에픽 파일만 만든다).

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 배포 순서 0 의 필요 여부와 고친 커밋은 TASK-0a 대응표(기존 `on conflict (product_id, target_id)` 사용 행)를 따른다. 배포 도구가 환경 값을 넣는 방법과 운영 배포 기록에서 배포 끝 시각을 읽는 방법은 TASK-0a 대응표를 따른다. 대응표에 없으면 체크리스트에 `TBD: <이유>` 로 두지 않고 이 task 를 blocked 로 둔다(운영자가 서명 근거를 찾을 수 없다).

## 4. 검증 기준

- [ ] V1 [static]: 체크리스트 파일에 위 항목 여덟이 이 순서로 있고 항목마다 상태·확인 시각·근거 세 칸이 있으며 상태가 모두 `미확인` 이다. 이관 0006 운영 적용 항목의 근거 칸에 적용 시각·적용 전후 `purchases` 행 수(전체·상품별)·배포 순서 0 필요 여부와 그 배포 커밋 sha 하위 칸이 있다. 로또 대조와 방침 대조 항목의 근거 칸에 ADR-0008 2절이 적은 하위 칸이 모두 있다(방침 대조의 흐름별 판정 일곱: 본인 입력 REQ-fortune-calendar-023, 보관, 나가기 삭제와 남은 판 028·050·063, 결과 지우기 030·053, 그룹 지우기와 남은 판 029·052·054·062, 멤버 0명 그룹 지우기 065, 멤버 아닌 브라우저 노출 범위 049).
- [ ] V2 [static]: 파일의 배포 순서가 (0) 기존 충돌 대상 SQL 을 고친 커밋의 단계 표지 없는 운영 배포 → (1) 이관 0006 적용과 적용 전후 `select count(*) from purchases`·상품별 행 수 대조 → `FORTUNE_CALENDAR_PHASES=week` → `week,year` → `week,year,group` 이고, (0) 이 (1) 보다 먼저여야 하는 까닭(고치지 않은 옛 코드는 이관 직후 luck-deep·match-deep 결제 확인에서 SQL 오류)을 적으며, 이번 주 단계 조건(로또 대조 확인됨, 목록과 상수 같음, TC-fortune-calendar-083 green), 올해 단계 마감(2027-01-01T00:00:00+09:00 앞, 목표일 2026-12-28 과 그날 사람에게 다시 묻는 규칙), 그룹 단계 조건(방침 대조 확인됨, 미충족이면 고친 방침이 늦지 않게), 롤백 규칙을 담는다.
- [ ] V3 [device]: device_manual TC-fortune-calendar-019·042·052·053 의 관측 항목마다 체크리스트의 어느 칸으로 확인하는지와 서명에 적을 값(커밋 sha·배포 끝 시각·대조 날짜·`revisit-mondays` 끝 JSON 줄)의 대응표가 PR 본문에 있다. 네 TC 의 서명은 배포 뒤 사람이 `sdlc sign` 으로 남기고 그때까지 S5 는 사람이 만든 면제로 넘긴다(PRD N절 Q-fortune-calendar-48).
- [ ] V4 [static]: `git diff --name-only epic/fortune-calendar` 가 체크리스트 파일 하나만 담는다.

## N. Notes

- 코드 변경이 없어 CIC-0001 명령은 V 로 두지 않았다. PR 의 CIC-0001 필수 체크는 그대로 green 이어야 한다.
- 이번 주 단계 배포가 끝난 시각이 NFR-fortune-calendar-04 의 "REQ-fortune-calendar-036 을 담은 운영 배포" 다(ADR-0008 2절 배포 순서 2). 그 줄을 체크리스트 운영 항목 머리에 적는다.
