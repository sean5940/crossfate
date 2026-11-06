<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-29
last-reviewed: 2026-10-29
status: done
epic-key: global-launch
task-id: TASK-11
deps: [TASK-0m, TASK-5, TASK-10]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-global-launch-004, NFR-global-launch-01, NFR-global-launch-02]
tested-by: [TC-global-launch-007, TC-global-launch-008, TC-global-launch-012, TC-global-launch-039, TC-global-launch-043, TC-global-launch-044, TC-global-launch-051]
decided-by: [ADR-0015]
input-docs:
  - .planning/epics/global-launch/brief.md
  - .planning/epics/global-launch/context/TASK-11.md
  - .planning/epics/global-launch/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-global-launch-TASK-11-d460dcafeaaf
---

# TASK-11: 영어판 배포 체크리스트와 배포 준비 판정, 연기 테스트의 EU·영국 모드를 두어 검증 배포의 사람 확인과 영어판 켜기·90일 지표를 기록할 자리를 만든다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0015 2절 배포 순서 1~6·「90일 지표」·「롤백」·「체크리스트 자리」와 6절 `scripts/smoke.mjs --eu-uk`·`launch-checklist.ts`·`deploy-checklist.md`(원문 `context/TASK-11.md`). REQ-global-launch-004, NFR-global-launch-01(배포본 확인), NFR-global-launch-02(90일 셈 기록).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 체크리스트 한 장을 따라 이관 → 스위치 끈 코드 배포 → 검증 배포(연기 테스트 `--eu-uk` 와 결제창 사람 확인) → 가맹·운영 채널 키 → 모델 검수·훑어봄·약관 확인 → 스위치 켠 배포 → 90일 셈을 차례로 하고 기록한다. `checkLaunchReadiness` 가 앞 일곱 항목이 확인됨이고 켜기 시각보다 앞설 때만 ready 다. device_manual TC 여섯의 서명 근거 칸이 체크리스트에 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/scripts/lib/launch-checklist.ts`: `ChecklistStatus`·`ChecklistItem`·`GlobalLaunchChecklistItem`·`GLOBAL_LAUNCH_CHECKLIST_ITEMS`·`parseLaunchChecklist`(시각은 ADR-0001 `parseIsoWithOffset`)·`checkLaunchReadiness`(같은 시각은 앞서지 않는다, 실행기 시간대에 기대지 않는다).
  - `scripts/smoke.mjs`(위치·인자 꼴은 TASK-0a 대응표. 다르면 기존 꼴에 `--eu-uk` 만 더한다): 38개 × en·ko × 결과·궁합·두 결제 화면을 `x-crossfate-test-country` 로 요청하고 `payButtonCount` 와 같은 선택자로 센 수, 대조 US(en)·KR(ko), 끝 두 줄과 종료 코드. `--result-id`·`--match-id` 를 빼면 검증 배포의 픽스처 생성 경로로 만든다. 같은 로케일 없는 주소를 두 Accept-Language 로 연속 요청해 이동이 다른지 보는 비파괴 확인(ADR-0014 3절 리스크)과 로케일 en 첫 화면 200·`lang="en"` 확인(배포 순서 6 뒤)을 같은 스크립트의 다른 모드로 둔다.
  - `.planning/epics/global-launch/deploy-checklist.md`: 6절 표 칸(항목 | 상태 | 확인 시각 | 근거)과 아홉 항목, 각 근거 칸에 적을 것, 배포 순서 1~6·롤백·90일 셈 절차, 배포 전 확인 셋(`ALLOW_TEST_COUNTRY` 없음·운영 채널 키 등록·`git diff --quiet <검수 커밋> <배포 커밋> -- apps/web/i18n`). 모델 검수 대상 목록(`apps/web/i18n/en/*.json`, `GLOBAL.en.json`·`global-en-clauses.json`, 무료 결과·궁합·리포트 영어 문장 원천(TASK-7 PR 이 적은 파일), 화면 명세 3절 표). device_manual TC 008·012·039·043·044·051 의 서명에 적을 값(미리보기 주소·커밋 sha·끝 두 줄·셈한 날 등)을 행마다 적는다. 상태는 모두 `미확인` 으로 시작한다.
- 명시적 제외 (non-goals): 실제 배포·이관 적용·시크릿 등록·모델 검수(사람), `wrangler` 원격 명령, `.github/**`(ADR-0015 7절 새 job 없음), CI 환경 값(`GLOBAL_LAUNCH`·`ALLOW_TEST_COUNTRY`·`PORTONE_EXIMBAY_CHANNEL_KEY` 를 job 에 넣지 않는다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 기존 `smoke.mjs` 모드의 인자와 출력, open-to-unlock `deploy-checklist.md`.

## 3. 의존성

- 선행 task: TASK-0m, TASK-5(`count-purchases-by-channel` 진입점 경로를 체크리스트 90일 행에 적는다), TASK-10(결제 화면·안내 자리 마크업과 `payButtonCount` 선택자를 연기 테스트가 쓴다)
- 외부 자원·결정: 엑심베이 가맹 승인(A-global-launch-01)과 운영 채널 키, 검증 배포용 미리보기 환경(ADR-0015 3절 Negative)은 사람 몫이다. 이 task 는 기록 자리와 도구만 만든다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/global-launch -t "TC-global-launch-007"` 이 `TZ=UTC` 에서 통과한다(픽스처 (a) ready, (b) 같은 시각 `모델 검수` blocking, (c) `운영자 훑어봄` blocking).
- [ ] V2 [static]: `deploy-checklist.md` 를 `parseLaunchChecklist` 로 읽는 단위 테스트가 아홉 항목을 `GLOBAL_LAUNCH_CHECKLIST_ITEMS` 순서로, 모두 `미확인`·`confirmedAt` null 로 읽고 CIC-0001 테스트 명령에서 통과한다. 체크리스트에 device_manual TC 여섯(008·012·039·043·044·051)의 ID 가 근거 칸 설명에 각각 한 번 이상 든다(`rg -c "TC-global-launch-0(08|12|39|43|44|51)" .planning/epics/global-launch/deploy-checklist.md`).
- [ ] V3 [static]: 로컬 `next start`(또는 OpenNext 미리보기)를 `GLOBAL_LAUNCH=on ALLOW_TEST_COUNTRY=1` 로 띄우고 `node scripts/smoke.mjs --base-url <로컬 주소> --eu-uk` 를 돌린 끝 두 줄이 `eu_uk_payment_window_opened=0`·`control_payment_elements_ok=true` 이고 종료 코드 0 이다. 결제 버튼이 있는 페이지를 일부러 EU 로 대조에 넣은 실행이 종료 코드 1 이다. 두 실행 출력을 PR 본문에 적는다.
- [ ] V4 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이고, CIC-0002 명령에서 base 에서 통과하던 테스트가 하나도 실패하지 않는다. `git diff --name-only origin/epic/global-launch...HEAD` 에 `.github/**` 가 없다.

## N. Notes

- 시험 나라 헤더는 운영에서 읽히지 않으므로 EU·영국 연기 테스트는 검증 배포(배포 순서 3)에서만 돈다(ADR-0015 4절 C).
- TC-global-launch-051 의 나라 정보 없음 접속은 검증 배포에서 만들 수 없어 XX·T1 만 사람이 본다(테스트 계획 N절, INDEX N절 상류 확인 요청 3). 체크리스트 「검증 배포 확인」 근거 칸도 XX·T1 두 값으로 적는다.
- device_manual TC 서명 시점: 012·039·043·051 은 검증 배포 뒤, 008 은 영어판 켜기 배포 뒤, 044 는 그 뒤 90일째 날이다. 008·044 는 S5 안에서 서명할 수 없을 수 있어 PO 가 S5 에서 면제(WVR)나 서명 시점을 정한다(INDEX N절 상류 확인 요청 5).

### blocked 사유 (2026-10-30)

멈춘 이유: 독립 검토의 차단 finding 이 반증에서 살아남았다 (`review_block`)
재개 조건: 원장 task_verify_blocked 행과 판정 캐시의 차단을 고친 커밋을 올린 뒤 todo 로 되돌린다
근거: PR #241 · head d937cf1 · review: {"cached": false, "fallback": "same_runtime", "independence": "process-only", "manifest_sha": "d07b1da4ba3e434e430a3544eab4f62528ccfa7347aaef5601a71b720d0889f6", "ok": false, "producer": "claude", "producer_source": "actual", "reason": "review_block", "risk": "high", "runtime": "claude", "slots": ["review/build/s1", "refute/build/ee2977c96a2b"], "survivors": ["TASK-global-launch-11|build-engineer-… · 검증: sdlc_task_verify (2026-10-30)
