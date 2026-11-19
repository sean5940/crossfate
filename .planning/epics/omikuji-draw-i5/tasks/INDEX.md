<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: omikuji-draw-i5
input-docs:
  - .planning/epics/omikuji-draw-i5/brief.md
related:
  - .planning/epics/omikuji-draw-i5/context/TASK-0a.md
  - .planning/epics/omikuji-draw-i5/context/TASK-0d.md
  - .planning/epics/omikuji-draw-i5/context/TASK-1.md
  - .planning/epics/omikuji-draw-i5/context/TASK-2.md
supersedes: null
superseded-by: null
---

# omikuji-draw-i5 — Task Index

## 1. 개요

흔들어 뽑는 운세의 다섯 번째 증분이다(lite 경로, ADR-0028). 새 기능·새 화면·새 이벤트 없이 앞 증분(omikuji-draw-i4)이 남긴 발견을 닫는다. 옮긴 UX Key 의 옛 문자열이 소스에 남지 않음을 필수 게이트 시험이 막고, 흉 끝맺음 검사는 위반 풀을 넘기는 양성 대조와 걷혀요 0편 기준으로 세우며, 저장 실패 안내는 항상 DOM 에 있는 `aria-live` 문단 한 자리(`ux.omikuji_draw_i5.02.save_status`)에만 쓰고, 소리는 켜짐이 저장된 브라우저의 시작 누름에서 요소마다 한 번 풀어 첫 효과음이 거부되지 않게 한다. 지표 이벤트는 앞 증분 규격 그대로이고 개인 값 부재를 시험이 두 겹으로 막는다(ADR-0046, UXDR-0038). 수묵화·소리 너비·첫 효과음은 실기기 서명이다. 배포는 운영자 몫이다(release.json `target: none`).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0046 6절 시그니처 전문, 심볼별 task 배정, 확인 항목 여섯과 S4a 가 본 값), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 1·4·5절, TC-001~009 원문, 옛 Key 이름 바꾸기 목록), [context/TASK-1.md](../context/TASK-1.md)(ADR 2.1·2.2·2.3·2.5·2.6, TC-010), [context/TASK-2.md](../context/TASK-2.md)(ADR 2.4, TC-011·012)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync omikuji-draw-i5     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify omikuji-draw-i5   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0046 6절 새 심볼을 스텁으로 두고 여러 task 와 시험이 함께 쓰는 값(`uxKeyI5`·`hyungPoolWithClosings`)은 실제로 채우며, ADR N절 확인 항목 여섯을 Source 에서 확인해 적는다 | done | _N/A_ | 4 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 자동 TC 열을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 두며, 앞 증분 인수 시험의 저장 상태 문단 Key 이름을 i5 로 바꾼다 | done | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·공용 값·인수 테스트·옛 인수 시험 Key 이름 바꾸기)가 epic root 에 머지된 것을 확인하는 머지 게이트 | done | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 옮긴 UX Key 목록을 채우고 소스 훑기 시험을 두며, 흉 끝맺음 기준을 걷혀요 0편으로 조이고 양성 대조 시험을 두며, 저장 상태 문단을 i5 Key 의 늘 있는 한 자리로 고치고, 이벤트 규격·수묵화 파일이 지켜지는지 확인한다 | todo | TASK-0m | 8 |
| [TASK-2](./TASK-2.md) | 소리 `unlock` 을 요소마다 한 번만 풀게 하고 켜짐이 저장된 브라우저의 「흔들기 시작」·「꾹 눌러서 뽑기」 누름 첫 줄에서 소리를 풀어 첫 효과음이 거부되지 않게 한다 | todo | TASK-0m | 7 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (uxKeyI5·MOVED_UX_KEYS 스텁·hyungPoolWithClosings·확인 기록)
  ↓
TASK-0d (TC 001~009 인수 테스트, env 시험, 저장 상태 문단 Key 이름 바꾸기)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (Key 목록·흉 기준·저장 상태 문단·소스 훑기 시험)  ‖  TASK-2 (소리 unlock 한 번·시작 누름 첫 줄)
```

- TASK-0m 다음 줄에 둘이 나란히 선다. TASK-0m 뒤 사슬은 하나다(TASK-0m → TASK-1·2). 두 구현 task 는 서로 기대지 않는다.
- 같은 파일을 두 구현 task 가 고치지 않게 나눴다. TASK-1: `ux-key.ts`·`OmikujiSaveButton.tsx`·`server/omikuji/verses.ts`·비인수 시험 `omikuji-i5.test.ts`·`omikuji-i4.test.ts`·`omikuji-i4-verses.test.ts`. TASK-2: `sound.ts`·`OmikujiDrawPanel.tsx`·비인수 시험 `omikuji-i5-sound.test.ts`와 `components/omikuji/__tests__/sound.test.ts`·`draw-panel-sound-slot.test.tsx`. ADR 6절은 세 `it` 을 `omikuji-i5.test.ts` 한 파일에 적었지만 병렬 task 가 같은 파일을 고치지 않게 소리 `it` 을 다른 파일로 나눴다(이름은 그대로).
- 여러 task 가 함께 쓰는 값(`uxKeyI5`, `hyungPoolWithClosings`)은 TASK-0a 가 실제로 둔다(`plan-qa-07`). `MOVED_UX_KEYS` 는 TASK-0a 가 빈 배열 스텁으로 두어 TC-001 이 assertion 으로 red 가 되게 하고 TASK-1 이 채운다.
- 인수 시험이 읽는 저장 상태 문단 Key 를 TASK-1 이 옮기므로 그 이름 바꾸기는 QA 소유 경로라 TASK-0d 가 앞서 한다(sdlc-plan 처리 절차 4). 그 시험은 TASK-1 머지 전까지 CIC-0002(비필수)에서 red 다.
- 소리(REQ-004)만 should 다. 기한에 걸리면 TASK-2 를 `dropped` 로 두고 AC-004·005 를 미룸 기록으로 뺀다. TC-006 은 그때 다른 task 로 옮긴다. must AC 넷(001·002·007·008)은 TASK-1 이 덮는다.

### TC 와 파일 배치

TASK-0d(QA)가 자동 TC 열(001~009)을 모두 쓴다(N절 「lite 에서 바꾼 것」). 모든 파일은 `test/acceptance/omikuji-draw-i5/` 아래다. 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채우는 값만 견준다.

| task | tested-by TC | oracle | 파일(작성 task) | 파일 머리 공통 단언 |
|---|---|---|---|---|
| TASK-1 | 001·002 | integration | `task1-keys-verses.test.ts`(0d) | `uxKeyI4`(앞 증분)·`HYUNG_CLOSING_MAX_SAME`·`hyungPoolWithClosings`(TASK-0a) |
| TASK-1 | 003 | widget | `task1-save-status.test.tsx`(0d) | 저장 상태 문구는 테스트 안 독립 상수 |
| TASK-1 | 007·008·009(모두 baseline green) | widget | `task1-events.test.tsx`(0d) | `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES`(앞 증분) |
| TASK-1 | 010 | device_manual | 없음(S5 서명) | - |
| TASK-2 | 004(baseline green)·005 | widget | `task2-sound.test.tsx`(0d) | `SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`(앞 증분) |
| TASK-2 | 006(baseline green) | widget | `task2-draw-event.test.tsx`(0d) | `ANALYTICS_EVENT_PARAMS.omikuji_draw`(앞 증분) |
| TASK-2 | 011·012 | device_manual | 없음(S5 서명) | - |
| (env) | 없음 | - | `env.test.ts`·`env.test.tsx`(0d) | 없음 |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-omikuji-draw-i5-001(옛 UX Key), REQ-002(흉 끝맺음 시험) | TASK-1(TC-001·002, V4 필수 게이트 시험) |
| REQ-003(수묵화 서명, should) | TASK-1(TC-010, V7) |
| REQ-004(소리 켜기 전후·첫 효과음, should), UX-omikuji-draw-i5-01 | TASK-2(TC-004·005·011·012) |
| REQ-005(저장 실패 안내 한 자리, should), UX-omikuji-draw-i5-02 | TASK-1(TC-003) |
| REQ-006(이벤트 규격), UX-omikuji-draw-i5-03 | TASK-1(TC-007·008·009), TASK-2(TC-006) |
| AC-omikuji-draw-i5-001~008 | 위 TC 가 `verifies` 로 잇는 task V. AC-001 은 TC-001, AC-002 는 TC-002, AC-003 은 TC-010, AC-004 는 TC-004·011, AC-005 는 TC-005·012, AC-006 은 TC-003, AC-007 은 TC-006·007·009, AC-008 은 TC-008. must AC 넷(001·002·007·008)이 모두 task V 에 있다 |
| EVT-omikuji-draw-i5-01~08(`observes`) | 01 은 TC-006·008(TASK-2·1), 02 는 TC-007·008, 03 은 TC-003·007·008, 04 는 TC-008, 05~08 은 TC-009(모두 TASK-1). 작성은 진입 웨이브 TASK-0d |

테스트 계획의 TC 열둘(001~012)이 모두 어느 task 의 V 에 있다. 자동 TC 열은 모두 TASK-0d 의 `authors` 에만 들고, device_manual 셋(010·011·012)은 `authors` 없이 TASK-1·2 의 `tested-by` 에서 서명을 기다린다. `baseline: green` 은 TC-004·006·007·008·009 다섯이다. PRD REQ 여섯은 모두 scope in 이고 각각 구현 task 의 `implements` 에 있다. 화면 명세 셋도 구현 task 의 `implements` 에 있다. PRD 에 NFR 이 없다. PRD 6절(영어판 뽑기, 흉 불태우기, 흉 풀이 틀 전체 재작성)을 구현하는 task 는 없다.

## N. Notes

- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. questions.md 에 질문이 없고 `[S3]` 질문도 없다.
- lite 에서 바꾼 것:
  - TASK-0b 를 두지 않는 것은 lite 그대로다. 단 lite 는 TASK-0a(엔지니어)가 인수 테스트를 쓰게 하는데 이 저장소의 인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)는 Product `pipeline.yaml` `owns.qa.source` 에 들어 엔지니어 PR 이 쓰면 `foreign_owned` 다(앞 증분 선례). 그래서 진입 웨이브의 QA task TASK-0d(deps 0a)가 `authors` 로 자동 TC 열을 가진다(`plan-qa-03`). 스물을 넘지 않아 TASK-0p 로 나누지 않는다.
  - 앞 증분 시험 정리(저장 상태 문단 Key 이름 바꾸기, `derived: true`)는 별도 task 로 두지 않고 TASK-0d 에 묶었다. 정리 대상이 QA 소유 인수 시험이고 lite 는 게이트 task 를 뺀 묶음을 다섯까지만 허용한다(0a·0d·1·2). ADR 은 「같은 변경」 이라 적었지만 소유 경로 때문에 앞 task 로 옮겼다.
  - 구현 task 가 둘이다(lite 기준 1~2). TASK-1(Key·흉 기준·저장 문단·이벤트 보존)과 TASK-2(소리)는 서로 다른 파일을 고쳐 나란히 돈다.
- TASK-0a 의 V 에 「인수 테스트를 CI 필수 체크에서 빼는 명령」 을 둔 자리(`plan-infra-07`): 필수 체크 CIC-0001 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다(ADR-0046 7절). vitest 꼴이 ADR-0009 의 `--exclude-tags acceptance` 와 같은 뜻이다. TASK-0a V1 이 그 다섯 명령이 green 인지 본다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001(다섯 명령)·CIC-0002(JSON 리포터와 `ultra-acceptance-report` 업로드)가 이미 있고 ADR-0046 7절은 새 job·새 CIC 를 두지 않는다.
- TASK-0d 를 만든 까닭: 테스트 계획이 integration 층을 TC 둘(001·002)에 배정했다(`plan-qa-05`). 공유 설정 파일을 두지 않는 저장소라 env 시험으로 환경을 확인한다.
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3, `--restricted` 라 링크 대상도 열 수 없다). 입력 사본에 `settings/local-gates.json` 이 없어 정본의 `gates` 를 직접 대조하지 못했다. ADR-0046 7절이 CIC-0001 다섯 명령이 `ultra.config.json` `gates` 와 순서·글자가 같다고 적었고 모든 task V 의 CIC-0001 명령은 그 다섯 줄이다. task V 가 쓰는 명령 접두는 `corepack pnpm test`·`corepack pnpm typecheck`·`git diff`·`rg`·`gh pr list`·`bash ~/.ai-config/scripts/ultra/gate_verify.sh`·`python3 ~/.ai-config/scripts/sdlc/ui_lint.py` 로 앞 증분과 같다. 정본 allowlist 가 `rg` 를 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보이고 워커는 그 V 를 Grep 도구로 대신 본다. 테스트 계획의 TC 는 에뮬레이터·로컬 서버·특별한 빌드를 요구하지 않아(저장소는 메모리 세계, 오디오·GA4·클립보드·캔버스는 대역) `tc_runners` 의 `wrap`·`prepare` 를 새로 둘 일이 없다. 새 외부 도구가 없어 등록부(integrations.md)에서 옮길 절차도 없다(Cloudflare Workers·D1·GA4 는 기존 그대로이고 이관을 더하지 않는다).
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크)는 두지 않았다. release.json `target` 이 `none` 이라 해당 없다(`plan-infra-08`). 동의 배너·`trackEvent` 는 epic-20261102(ADR-0024)가, 검색 노출 파일은 seo-geo-aeo(ADR-0009)가 운영에 두었다. 이벤트 TC(`observes`)는 진입 웨이브 TASK-0d 가 쓴다(`plan-qa-06`).
- 렌더 스냅숏: 이 에픽 테스트 계획에 골든이 없고(4절) 화면 배치·문구·그림을 바꾸지 않아 다시 뽑을 앞 에픽 스냅숏이 없다. 저장 상태 문단의 `empty:hidden` 을 걷는 변경이 결과 화면 렌더 HTML 을 바꾸지만 이 저장소에 그 화면의 `__golden__` 스냅숏은 없다(TASK-1 이 확인해 있으면 같은 PR 에서 다시 뽑고 `owns.qa.snapshots` 가 없으면 `needs_human` 으로 멈춘다).
- S4a 가 Source 에서 본 것 가운데 ADR 가정과 다르거나 확인된 것(자세한 값은 `context/TASK-0a.md` 4절):
  - `ux.omikuji_draw.01.hold_button` 이 글자째 남은 곳은 없다. 첫 증분 시험은 hold 단추 Key 를 `ux.omikuji_draw_i4.01.hold_draw` 로 이미 옮겼다. `test/acceptance/omikuji-draw-i2/` 에는 hold 단추 Key 문자열이 없어 TC-001 (2)(그 디렉터리에 현재 Key 가 1번 이상)가 그대로는 설 수 없다. TASK-0d 가 범위를 인수 시험·헬퍼 전체로 넓힌다(`context/TASK-0d.md` 2절 S4a 주).
  - 저장 상태 문단은 이미 `OmikujiSaveButton.tsx` 에 있고 Key 만 i3 이며 `empty:hidden`(`display: none`)이 있어 ADR 의 「숨기지 않는다」 와 어긋난다. 문서가 `OmikujiResultActions` 에 있다고 적었지만 실제는 `OmikujiSaveButton.tsx` 다.
  - `HYUNG_CLOSING_CLEAR_MAX` 는 2 이고 이 값을 `toBe(2)` 로 견주는 기존 비인수 시험이 있다. `pool` 인자와 `validateOmikujiVerses` 연결은 이미 있다. 풀에 「걷혀요」 가 0편이다.
  - `unlock()` 과 두 누름 처리기의 `unlock` 호출은 이미 있다. 빠진 것은 풀린 요소를 기억하는 한 번 규칙이다. 그래서 TC-005 는 (다)(두 번째 누름이 재생을 되풀이하지 않음)에서 red 다.
  - `stubGtag()` 는 없다. 인수 시험은 앞 증분과 같이 ADR-0024 `installGtagProbe` 를 쓴다. `stubAudio()` 는 `muted` 를 모르고 모든 `play()` 를 센다. TC-004·005 는 계획대로 `stubAudio` 를 쓰지 않고 자체 소리 대역을 쓴다.
- 사람 대기:
  - device_manual TC 셋(010·011·012)의 S5 서명. HTTPS 미리보기 배포나 로컬 운영 빌드에서 iPhone 과 Android 폰 각 한 대(010 은 카카오톡 앱 내 브라우저 포함)로 본다. 이 서명이 ADR-0046 2.7 배포 전 ② 를 겸한다. 서명이 반려돼 그림을 다시 그려야 하면 새 질문이다.
  - 운영 배포: ADR-0046 2.7 체크리스트(ADR-0044 2.7·ADR-0042 2.10 을 이어받음)로 운영자가 한다(S6 는 열리지 않는다). 처리방침 새 판 시행일(2026-11-25) 이후에 앞 증분 코드와 함께 나간다. 체크리스트 파일(`deploy-checklist.md`)을 만드는 task 는 두지 않았다(TC·AC 가 없고 앞 lite 에픽 선례와 같다).
- 상류 확인 요청:
  1. (PO·사람) ADR-0046 N절은 확인 항목 여섯을 「첫 task 가 이 절에 적는다」 고 했지만 S4b 는 Product 를 쓰지 못한다. TASK-0a 의 확인 기록은 `impl/TASK-0a.md` 와 PR 본문에 남는다. ADR N절로 옮기는 일은 PO·사람 몫이다.
  2. (QA·S3) 테스트 계획 TC-001 (2) 는 `test/acceptance/omikuji-draw-i2/` 에 현재 hold Key 문자열이 있다고 가정하지만 Source 에는 없다. TASK-0d 가 대상 범위를 넓혀 시험을 쓴다. 테스트 계획 문장을 고치는 일은 S3 몫이다.
  3. (엔지니어·S3) release.json 의 `adr` 칸이 임시 번호 `ADR-9001`/ADR 본문의 `ADR-0046` 과 같이 바뀌어야 한다. `target: none` 이라 S4 판정에는 영향이 없다.
  4. (엔지니어·S3) ADR 6절은 필수 게이트 시험 세 `it` 을 `omikuji-i5.test.ts` 한 파일에 적었다. 병렬 task 가 같은 파일을 고치지 않게 소리 `it` 을 `omikuji-i5-sound.test.ts` 로 나눴다. 이름은 그대로다.
  5. (PO·S2) PRD AC-007 은 `omikuji_draw` 매개변수를 셋으로 적었지만 정본 분석 명세와 criteria.json 은 `visit` 을 더해 넷이다. 이 계획은 ADR-0046 2.6 과 테스트 계획을 따라 「셋이 모두 있고 키 집합이 넷 안」 으로 두었다.
- 남은 위험:
  - TASK-0d 가 저장 상태 문단 Key 이름을 바꾼 순간부터 TASK-1 이 머지되기까지 앞 증분 시험 둘이 CIC-0002(비필수)에서 red 다.
  - TASK-2 는 should 다. 소리에서 막히면 재계획으로 `dropped` 로 두고 AC-004·005 를 미룸 기록으로 뺀다.
  - 대역 시험은 실제 브라우저의 소리·iOS 사용자 동작 제한·너비를 보지 못한다. TC-010~012 서명이 본다.
  - 소스 훑기 시험은 생성 파일·문서에 남은 옛 문자열을 보지 못한다(훑는 범위는 `.ts`·`.tsx`·`.mts` 소스와 시험 파일).
