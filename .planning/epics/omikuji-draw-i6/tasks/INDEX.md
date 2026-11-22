<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-21
last-reviewed: 2026-11-21
status: active
epic-key: omikuji-draw-i6
input-docs:
  - .planning/epics/omikuji-draw-i6/brief.md
related:
  - .planning/epics/omikuji-draw-i6/context/TASK-0a.md
  - .planning/epics/omikuji-draw-i6/context/TASK-0d.md
  - .planning/epics/omikuji-draw-i6/context/TASK-1.md
supersedes: null
superseded-by: null
---

# omikuji-draw-i6 — Task Index

## 1. 개요

흔들어 뽑는 운세의 여섯 번째 증분이다(lite 경로, ADR-0028). 새 기능·새 화면·새 이벤트 없이 앞 증분(omikuji-draw-i5)이 남긴 발견 가운데 열린 것 셋을 닫는다. 코드 변경은 하나다: 결과 화면 저장 영역을 「버튼 → 저장 상태 문단 → 저장 안내」 순으로 놓고 부모 간격 규칙과 음수 여백을 걷어, 문단이 비어 있을 때 버튼과 안내 사이를 폭 375·390·1280 에서 8px(허용 1px)로 두며, 실제 브라우저로 재는 측정 스크립트를 둔다(ADR-0048, UXDR-0040). 수묵화·소리 너비·첫 효과음은 코드를 바꾸지 않고 실기기 서명으로 확인한다. 지표 이벤트는 앞 증분 규격 그대로다. 배포는 운영자 몫이다(release.json `target: none`).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0048 6절 시그니처 전문, 심볼별 task 배정, 확인 항목 여섯과 S4a 가 본 값), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 1·4·5절, TC-003~008 원문), [context/TASK-1.md](../context/TASK-1.md)(ADR 2.1~2.4·2.6, 화면 명세 발췌, TC-001·002·009~011 원문)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync omikuji-draw-i6     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify omikuji-draw-i6   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0048 6절 새 심볼을 두되 함께 쓰는 값(`uxKeyI6`·`save-gap.ts` 상수와 여백 함수)은 실제로 채우고 측정 판정 함수는 스텁으로 두며, ADR N절 확인 항목 여섯을 Source 에서 확인해 적는다 | blocked | _N/A_ | 4 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 자동 TC 여덟(001~008)을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 둔다 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·공용 값·인수 테스트)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 저장 영역을 부모 간격·음수 여백 없이 「버튼 → 저장 상태 문단 → 저장 안내」 순으로 고치고 간격 측정 스크립트를 완성하며, 소리·수묵화·이벤트 코드는 바꾸지 않고 시험·서명이 지키는지 확인한다 | todo | TASK-0m | 9 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (uxKeyI6·save-gap.ts 상수·측정 판정 함수 스텁·확인 기록)
  ↓
TASK-0d (TC 001~008 인수 테스트, env 시험)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (저장 영역 구조·측정 스크립트·필수 게이트 시험)
```

- 구현 task 가 하나다(lite 기준 1~2, 화면 하나에 구현 task 하나). 코드 변경이 저장 영역 한 곳과 측정 스크립트 한 곳이라 둘로 나누면 같은 시험 묶음을 두 task 가 나눠 쥔다. TASK-0m 뒤 사슬은 하나(TASK-0m → TASK-1)다.
- 게이트 task 를 뺀 묶음은 셋(0a·0d·1)이라 lite 상한 다섯 안이다.

### TC 와 파일 배치

TASK-0d(QA)가 자동 TC 열(001~008)을 모두 쓴다(N절 「lite 에서 바꾼 것」). 모든 파일은 `test/acceptance/omikuji-draw-i6/` 아래다. 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채우는 값만 견준다.

| task | tested-by TC | oracle | 파일(작성 task) | 파일 머리 공통 단언 |
|---|---|---|---|---|
| TASK-1 | 001 | widget | `task1-save-gap.test.tsx`(0d) | `uxKeyI6`·`SAVE_NOTE_MARGIN_CLASS`·`saveStatusMarginClass`(TASK-0a). 문구는 테스트 안 독립 상수 |
| TASK-1 | 002 | integration | `task1-save-gap-verdict.test.ts`(0d) | `SAVE_GAP_PX`·`saveStatusMarginClass`(TASK-0a), `gapBetween`·`saveGapVerdict`(TASK-0a 스텁, TASK-1 이 채움) |
| TASK-1 | 003(baseline green)·007(baseline green)·008(baseline green) | widget | `task1-share-events.test.tsx`(0d) | `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES`(앞 증분) |
| TASK-1 | 004(baseline green)·005(baseline green) | widget | `task1-sound.test.tsx`(0d) | `SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`(앞 증분) |
| TASK-1 | 006(baseline green) | widget | `task1-draw-event.test.tsx`(0d) | `ANALYTICS_EVENT_PARAMS.omikuji_draw`(앞 증분) |
| TASK-1 | 009·010·011 | device_manual | 없음(배포 뒤 서명, `phase: post_deploy`) | - |
| (env) | 없음 | - | `env.test.ts`·`env.test.tsx`(0d) | 없음 |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-omikuji-draw-i6-001(저장 영역 간격, should), UX-omikuji-draw-i6-02 | TASK-1(TC-001·002·003·007·008, V1~V7) |
| REQ-omikuji-draw-i6-002(수묵화 서명, should) | TASK-1(TC-009, V8) |
| REQ-omikuji-draw-i6-003(소리 켜기 전후·첫 효과음, should), UX-omikuji-draw-i6-01 | TASK-1(TC-004·005·006·010·011, V3·V8) |
| AC-omikuji-draw-i6-001~004 | 위 TC 가 `verifies` 로 잇는 task V. AC-001 은 TC-001·002·003·007·008, AC-002 는 TC-009, AC-003 은 TC-004·010, AC-004 는 TC-005·006·007·011. 네 AC 모두 should 이고 must AC 는 없다 |
| EVT-omikuji-draw-i6-01~08(`observes`) | 01 은 TC-006·007, 02 는 TC-003·007, 03 은 TC-003·007, 04 는 TC-007, 05~08 은 TC-008(모두 TASK-1). 작성은 진입 웨이브 TASK-0d |

테스트 계획의 TC 열한 개(001~011)가 모두 어느 task 의 V 에 있다. 자동 TC 여덟은 모두 TASK-0d 의 `authors` 에만 들고, device_manual 셋(009·010·011)은 `authors` 없이 TASK-1 의 `tested-by` 에서 서명을 기다린다. `baseline: green` 은 TC-003~008 여섯이다. PRD REQ 셋은 모두 scope in 이고 TASK-1 의 `implements` 에 있다. 화면 명세 둘도 TASK-1 의 `implements` 에 있다. PRD 에 NFR 이 없다. PRD 6절(영어판 뽑기, 흉 불태우기, 흉 풀이 틀 전체 재작성)을 구현하는 task 는 없다.

## N. Notes

- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. questions.md 에 질문이 없고 `[S3]` 질문도 없다.
- lite 에서 바꾼 것:
  - TASK-0b 를 두지 않는 것은 lite 그대로다. 단 lite 는 TASK-0a(엔지니어)가 인수 테스트를 쓰게 하는데 이 저장소의 인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)는 Product `pipeline.yaml` `owns.qa.source` 에 들어 엔지니어 PR 이 쓰면 `foreign_owned` 다(앞 증분 omikuji-draw-i5 선례). 그래서 진입 웨이브의 QA task TASK-0d(deps 0a)가 `authors` 로 자동 TC 열을 가진다(`plan-qa-03`). 스물을 넘지 않아 TASK-0p 로 나누지 않는다.
  - 구현 task 가 하나다. 위 3절 이유.
- TASK-0a 의 V 에 「인수 테스트를 CI 필수 체크에서 빼는 명령」 을 둔 자리(`plan-infra-07`): 필수 체크 CIC-0001 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다(ADR-0048 7절). vitest 꼴이 ADR-0009 의 `--exclude-tags acceptance` 와 같은 뜻이다. TASK-0a V1 이 그 다섯 명령이 green 인지 본다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001(다섯 명령)·CIC-0002(JSON 리포터와 `ultra-acceptance-report` 업로드)가 이미 있고 ADR-0048 7절은 새 job·새 CIC 를 두지 않는다. 측정 스크립트(Playwright)를 CI 에 더하지 않는다(ADR-0048 2.2·7절).
- TASK-0d 를 만든 까닭: 테스트 계획이 integration 층을 TC-002 에 배정했다(`plan-qa-05`). 공유 설정 파일을 두지 않는 저장소라 env 시험으로 환경을 확인한다.
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3, `--restricted` 라 링크 대상도 열 수 없다). 입력 사본에 `settings/local-gates.json` 이 없어 정본의 `gates` 를 직접 대조하지 못했다. ADR-0048 7절이 CIC-0001 다섯 명령이 `ultra.config.json` `gates` 와 순서·글자가 같다고 적었고 모든 task V 의 CIC-0001 명령은 그 다섯 줄이다. task V 가 쓰는 명령 접두는 `corepack pnpm test`·`corepack pnpm typecheck`·`corepack pnpm exec node`·`git diff`·`rg`·`gh pr list`·`bash ~/.ai-config/scripts/ultra/gate_verify.sh`·`python3 ~/.ai-config/scripts/sdlc/ui_lint.py` 로 앞 증분과 같다(`corepack pnpm exec node` 는 `first-view-check.ts` 와 같은 실행 꼴). 정본 allowlist 가 `rg` 나 `corepack pnpm exec` 를 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보이고 워커는 그 V 를 Grep 도구로 대신 본다. 테스트 계획의 TC 는 에뮬레이터·로컬 서버·특별한 빌드를 요구하지 않아(저장소는 메모리 세계, 오디오·GA4·클립보드·캔버스는 대역) `tc_runners` 의 `wrap`·`prepare` 를 새로 둘 일이 없다. 새 외부 도구가 없어 등록부(integrations.md)에서 옮길 절차도 없다(Cloudflare Workers·D1·GA4 는 기존 그대로이고 이관을 더하지 않는다). release.json `build.command`(`corepack pnpm build`)는 CIC-0001 다섯째 명령과 같아 게이트에 줄을 더하지 않는다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크)는 두지 않았다. release.json `target` 이 `none` 이라 해당 없다(`plan-infra-08`). 동의 배너·`trackEvent` 는 epic-20261102(ADR-0024)가, 검색 노출 파일은 seo-geo-aeo(ADR-0009)가 운영에 두었다. 이벤트 TC(`observes`)는 진입 웨이브 TASK-0d 가 쓴다(`plan-qa-06`). 그래서 `seo_static.py` 를 task V 에 두지 않았다.
- 렌더 스냅숏: 이 에픽 테스트 계획에 골든이 없고(4절) 저장소에 `apps/web` 아래 `__golden__` 디렉토리가 없다. 저장 영역 구조 변경이 결과 화면 렌더 HTML 을 바꾸지만 다시 뽑을 스냅숏이 없다.
- S4a 가 Source 에서 본 것 가운데 ADR 가정과 다르거나 확인된 것(자세한 값은 `context/TASK-0a.md` 3절):
  - 저장 영역은 `OmikujiSaveButton.tsx` 한 파일이고 컨테이너가 `flex flex-col gap-2` 이며 자식 순서가 「버튼 → 안내 → 문단」 이다. ADR 이 정한 「버튼 → 문단 → 안내」 와 순서가 반대다. TASK-1 이 순서와 `gap-2` 를 함께 바꾼다. `-mt-2 min-h-0` 는 문단 클래스에 있다.
  - 코드 Key 는 버튼 `ux.omikuji_draw_i4.02.save_image`, 문단 `ux.omikuji_draw_i5.02.save_status` 다(ADR 6절이 쓴 `ux.epic_20261119.*` 가 아니다). 안내에는 Key 가 없다. 테스트 계획 후보 목록이 둘 다 받는다.
  - 저장 영역 여백 클래스를 글자로 단언하는 앞 시험은 없다.
  - 뽑기 결과 화면을 여는 측정 픽스처는 없다. `first-view-check.ts` 는 P1·P2 결과·초대 화면용이다. TASK-1 이 길을 정해 `impl/TASK-1.md` 에 적는다.
- 사람 대기:
  - device_manual TC 셋(009·010·011)의 서명. 세 TC 가 `phase: post_deploy` 라 S5 는 서명 없음을 막힘이 아니라 배포 뒤로 넘김으로 센다. 서명이 반려돼 그림을 다시 그려야 하면 새 질문이다.
  - 운영 배포: ADR-0048 2.5 체크리스트(ADR-0046 2.7·ADR-0044 2.7 을 이어받음)로 운영자가 한다(S6 는 열리지 않는다). 처리방침 새 판 시행일(2026-11-25) 이후에 앞 증분 코드와 함께 나간다. 체크리스트 파일(`deploy-checklist.md`)을 만드는 task 는 두지 않았다(TC·AC 가 없고 앞 lite 에픽 선례와 같다).
- 상류 확인 요청:
  1. (PO·사람) ADR-0048 N절은 확인 항목 여섯을 「첫 task 가 이 절에 적는다」 고 했지만 S4b 는 Product 를 쓰지 못한다. TASK-0a 의 확인 기록은 `impl/TASK-0a.md` 와 PR 본문에 남는다. ADR N절로 옮기는 일은 PO·사람 몫이다.
  2. (엔지니어·S3) ADR-0048 6절의 `saveGapVerdict` 설명(`overflow` 가 false 일 때 ok)과 2.2 문장(「`overflow` = … 이하인가 … 참이다」)이 서로 반대다. 이 계획은 6절과 테스트 계획 TC-002(`{1280,8,true}` 가 위반)를 따라 `overflow` 를 「넘침이 있는가」 로 읽는다(`context/TASK-1.md` 2.2 S4a 주). ADR 문장을 고치는 일은 S3 몫이다.
  3. (엔지니어·S3) release.json 의 `adr` 칸이 임시 번호 `ADR-9001` 이고 ADR 본문은 `ADR-0048` 이다. 같이 바뀌어야 한다. `target: none` 이라 S4 판정에는 영향이 없다.
  4. (PO·S2) PRD AC-001 의 기준 시안 문장(`UX-omikuji-draw-i5-02.default.png`)은 ADR-0048 N절·UXDR-0040 N절의 상류 확인 요청 그대로다. 이 계획은 숫자 8px(허용 1px)를 기준으로 읽는다.
  5. (QA·S3) 테스트 계획 N절이 서명 TC 셋에 단 `phase: post_deploy` 는 ADR-0046 2.5 의 판단과 방향이 반대다. 어느 쪽이든 서명이 코드 task 를 막지 않아 이 계획은 영향을 받지 않는다.
- 남은 위험:
  - 저장 영역 간격의 실제 픽셀 값은 CI 가 재지 못한다. TASK-1 V7 의 측정 스크립트 출력과 S5 측정이 본다. 측정 스크립트를 돌릴 브라우저·서버를 무인 워커가 못 띄우면 V7 은 막힌 까닭을 적은 줄로 충족이고 S5 가 값을 잰다.
  - TASK-0d PR 시점에 TC-001·002 만 assertion red 여야 한다(`red_first_missing` 주의). TC-001 이 요소를 못 찾아 `TypeError` 로 죽지 않게 한다(TASK-0d N절).
  - 대역 시험은 실제 브라우저의 소리·iOS 사용자 동작 제한·너비를 보지 못한다. TC-009~011 서명이 본다.
