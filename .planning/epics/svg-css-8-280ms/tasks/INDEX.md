<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-29
last-reviewed: 2026-11-29
status: active
epic-key: svg-css-8-280ms
input-docs:
  - .planning/epics/svg-css-8-280ms/brief.md
related:
  - .planning/epics/svg-css-8-280ms/context/TASK-0a.md
  - .planning/epics/svg-css-8-280ms/context/TASK-0d.md
  - .planning/epics/svg-css-8-280ms/context/TASK-1.md
  - .planning/epics/svg-css-8-280ms/context/TASK-2.md
supersedes: null
superseded-by: null
---

# svg-css-8-280ms — Task Index

## 1. 개요

오미쿠지 뽑기 연출 키우기 증분의 구현 계획이다(lite 경로, ADR-0056·UXDR-0052). 흔드는 동안 산통이 세기만큼 기울고, 확정 뒤 막대가 멈췄다 튀어 오르며, 결과 화면의 화선지 판이 접힌 채 나와 펼쳐진다. 움직임 줄이기·센서 없음은 그대로 결과까지 가고 센서 값은 기기 밖으로 나가지 않는다. 뽑기 화면은 North Star 분모인 `page_view` 를 손으로 한 번 보낸다. 배포는 S6 가 `cloudflare-workers` 로 한다(release.json).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0056 6절 시그니처·스텁 표·확인 항목과 S4a 가 먼저 본 것), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 1~5절 원문·작성 규칙), [context/TASK-1.md](../context/TASK-1.md)(ADR-0056 2.1~2.7·7절, EVT-02, TC 관측 결과, 구현 사실), [context/TASK-2.md](../context/TASK-2.md)(앞 증분 시험 고침 대상과 규칙)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync svg-css-8-280ms     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify svg-css-8-280ms   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0056 확인 항목을 답하고 6절 새 심볼을 스텁으로, 시험 도움 셋을 실제로 둔다 | done | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 안내 기준 파일을 B 에서 뽑고 테스트 계획의 자동 TC 열과 시험 실행 환경 확인을 인수 테스트로 쓴다 | done | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(확인 답·스텁·시험 도움·기준 파일·인수 테스트)가 epic root 에 머지된 것을 확인하는 머지 게이트 | done | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 흔드는 세기만큼 기우는 통, 멈췄다 튀는 막대, 접힌 판 펼침과 뽑기 화면 page_view 를 둔다 | done | TASK-0m | 8 |
| [TASK-2](./TASK-2.md) | 앞 증분 인수 시험의 연출 시간 값을 새 값에 맞춘다 (QA) | dropped | TASK-0m, TASK-1 | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (확인 1~8·스텁·시험 도움)
  ↓
TASK-0d (기준 파일·자동 TC 열·env 시험)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (기울기·막대·펼침·page_view, 엔지니어)
  ↓
TASK-2 (앞 증분 시험 시간 값, QA)
```

- 게이트 밖 task 는 0a·0d·1·2 넷이다. TASK-0m 뒤 사슬은 둘이다(TASK-0m → TASK-1 → TASK-2).
- 영향 경로:
  - TASK-0a: `apps/web/components/omikuji/` 새 파일 넷(스텁)과 `draw-stage.ts`·`ux-key.ts` 의 새 export, `apps/web/test-support/omikuji.ts`, `apps/web/test-support/__tests__/adr-0056-exports.test.ts`, `.planning/epics/svg-css-8-280ms/impl/`.
  - TASK-0d: `test/acceptance/svg-css-8-280ms/`, `.planning/epics/svg-css-8-280ms/impl/`.
  - TASK-1: `apps/web/components/omikuji/`, `apps/web/app/globals.css`, `apps/web/app/[locale]/omikuji/page.tsx`, `apps/web/lib/analytics/events.ts`, `apps/web/server/omikuji/__tests__/`, 시간 값·이벤트 표를 견주는 엔지니어 소유 시험(`apps/` 아래).
  - TASK-2: `test/acceptance/epic-20261119/`·`epic-20261119-i2/`·`epic-20261119-i3/`(시간 값 단언만), `.planning/epics/svg-css-8-280ms/impl/`.

### TC 와 파일 배치

| task(tested-by) | TC | oracle | 파일(작성 task) |
|---|---|---|---|
| TASK-1 | 001 | widget | `test/acceptance/svg-css-8-280ms/tc-001-*.test.tsx`(0d) |
| TASK-1 | 002 | widget | `…/tc-002-*.test.tsx`(0d) |
| TASK-1 | 003 | widget | `…/tc-003-*.test.tsx`(0d) |
| TASK-1 | 004 | widget | `…/tc-004-*.test.tsx`(0d) |
| TASK-1 | 005 | widget | `…/tc-005-*.test.tsx`(0d) |
| TASK-1 | 006 | widget | `…/tc-006-*.test.tsx`(0d) |
| TASK-1 | 007(baseline green) | widget | `…/tc-007-*.test.tsx`(0d) |
| TASK-1 | 008(baseline green) | widget | `…/tc-008-*.test.tsx`(0d), 기준 파일 `disclaimer-baseline.json`·`disclaimer-baseline.ts`(0d, B) |
| TASK-1 | 009 | widget | `…/tc-009-*.test.tsx`(0d) |
| TASK-2 | 010(baseline green) | integration | `…/tc-010-*.test.ts`(0d) |
| (운영 배포 뒤 사람 서명) | 011(device_manual, `phase: post_deploy`) | device_manual | 시험 코드 없음. TASK-1 V8 이 서명 절차를 PR 에 둔다 |
| (env) | 없음 | - | `…/env.test.ts`·`env.test.tsx`(0d) |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-svg-css-8-280ms-001, UX-svg-css-8-280ms-01 | TASK-1 V2(TC-001·005)·V3·V5 |
| REQ-svg-css-8-280ms-002 | TASK-1 V2(TC-002·006)·V3·V6 |
| REQ-svg-css-8-280ms-003, UX-svg-css-8-280ms-02 | TASK-1 V2(TC-003·004·006)·V3 |
| REQ-svg-css-8-280ms-004 | TASK-1 V2(TC-005·006) |
| REQ-svg-css-8-280ms-005 | TASK-1 V2(TC-007·008·009)·V4·V5, TASK-2 V1(TC-010) |
| AC-svg-css-8-280ms-001~006 | TASK-1 V2(TC-001~006) |
| AC-svg-css-8-280ms-007 | TASK-1 V2(TC-007·009), TASK-2 V1(TC-010). TASK-2 가 시간 상자로 dropped 라 이 AC 는 미룸 기록으로 다음 증분에 갔다 |
| AC-svg-css-8-280ms-008 | TASK-1 V2(TC-008) |
| EVT-svg-css-8-280ms-01 | TC-007·010(작성 TASK-0d, `plan-qa-06`) |
| EVT-svg-css-8-280ms-02 | TC-009(작성 TASK-0d) |
| EVT-svg-css-8-280ms-03~07 | TC-010(작성 TASK-0d) |

테스트 계획의 TC 열하나가 모두 어느 task V 에 있다. 자동 TC 열은 TASK-0d 의 `authors` 에만 든다. `baseline: green` 은 TC-007·008·010 이다. device_manual 은 TC-011 하나이고 `phase: post_deploy` 라 S5 는 서명을 요구하지 않고 운영 배포 뒤 서명한다. AC-001~003 은 TC-001~003 이 판정한다. PRD REQ 다섯은 모두 scope in 이고 TASK-1 의 `implements` 에 있다. must AC 여덟이 모두 task V 에 있다. 화면 명세 둘은 TASK-1 의 `implements` 에 있다. PRD 에 NFR 이 없다.

## N. Notes

- 2026-12-01 S4a 재계획 둘째(반복 1). 입력 사본에 `findings/` 가 없다. `brief.md` 스냅샷이 S3 승인본 DESIGN-svg-css-8-280ms@80850a5 를 가리키고 그 테스트 계획 판이 900ccb1 이다(바로 아래 줄은 92c8c24 로 적었다). TC-001~011 원문·링크 줄, 1절 oracle 표, 4·5절을 `context/TASK-0d.md` 사본과 견줘 보니 글자가 같다. 그래서 고친 것은 context 넷의 테스트 계획 해시뿐이다. task 파일은 모두 done·dropped 라 박제이고 TC 배정·V 가 그대로 맞아 고치지 않았다. TASK-2 는 되살리지 않는다(아래 줄의 까닭 그대로). `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크로 있어 읽지 않았고 고치지 않았다. 상류 결함(TC-007·009 「실은 값」 해석, TC-008 덤프 반환 꼴, AC-007 의 `visit`)은 열린 그대로다.
- 2026-12-01 S4a 재계획(S3 재개 뒤 반복 1). 입력 사본에 `findings/` 가 없다. S5 가 TC-011 서명 없음으로 막혀 Q-svg-css-8-280ms-02(`[S3:qa]`)로 S3 가 다시 열렸고 선조치 추천안대로 TC-011 에 `phase: post_deploy` 가 붙었다. 입력 판: 테스트 계획 92c8c24, ADR-0056 51ac658(N절 2026-12-01 줄만 더해졌다), 나머지는 아래 판과 같다. 진행 상태: TASK-0a·0d·0m·1 은 done 이다. TASK-2 는 2026-11-30 시간 상자로 dropped 이고 AC-svg-css-8-280ms-007 을 다음 증분으로 미뤘다(미룸 기록, `timebox_cut`). 고친 것:
  - task 파일은 고치지 않았다. 모두 done·dropped 라 본문이 박제이고 TC 배정·V 가 새 판에서도 맞다. TC-011 은 어느 task 의 `tested-by` 에도 없고 TASK-1 V8 이 서명 절차만 PR 에 싣는다.
  - TASK-2 를 되살리거나 새 QA task 를 두지 않았다. 시간 상자가 AC-007 을 미뤘고 TASK-2 가 멈춘 까닭(TC-epic-20261119-010 「이동 애니메이션 요소 수 0」 이 정지 `transform` 을 이동으로 센다)은 시간 값 밖이라 ADR-0056 7절 여섯째 갈래로 풀 수 없다. 다음 증분이 미룬 AC 와 함께 맡는다.
  - INDEX 2절 표의 상태 열을 task 파일에 맞췄다(0d·0m·1 done, 2 dropped). TC 배치 표와 커버리지 줄의 TC-011 설명을 `phase: post_deploy` 로 고쳤다.
  - context 넷의 원본 해시를 새 판으로 바꿨다. `context/TASK-0d.md` 는 TC-011 원문(링크 줄·전제)·1절 oracle 표·4절 TC-011 줄을 새 판으로 옮겼다. `context/TASK-1.md` 는 1절 표 밖으로 새던 화면 명세 두 줄을 표 안으로 옮겼다.
  - `ultra.config.json`: 작업 디렉토리 루트에 Source 루트 정본으로 이어진 심볼릭 링크로 있다. 읽지 못했고 고치지 않았다.
  - 아래 「사람 대기」 1·2 는 TASK-1 이 done 이고 TASK-2 가 dropped 라 지금은 닫혔다. 「상류 결함」 의 TC-007·009 「실은 값」 해석, TC-008 덤프 반환 꼴, AC-007 의 `visit` 은 열린 그대로다.
- 2026-11-29 S4a 재계획(S3 재개 뒤 반복 1). 입력 사본에 `findings/` 가 없다. 입력 판: ADR-0056 1fdbd50, 테스트 계획 2725f45, release.json 93f6427, 나머지는 아래 첫 판과 같다. 진행 상태: TASK-0a 는 PR #931 로 머지돼 done 이다. TASK-0d 는 TC-007 이 green 이라 draft PR #932 에서 `needs_human` 으로 멈췄고 S3 재개가 TC-007 에 `baseline: green` 을 달아 재개 조건이 찼다. 그래서 TASK-0d 를 todo 로 되돌렸다(blocked 사유 소절은 기록으로 남긴다). 고친 것:
  - TASK-0d: V1 의 red 목록에서 TC-007 을 빼고 green 목록에 넣었다. N절에 PR #932 이어받기, TC-004 브라우저 실측의 기본 갈래(jsdom 하나, 근거 ADR-0056 7절·테스트 계획 4절), `sqliteD1` 대체, TC-001 새 표본을 적었다. 구조·deps·`authors` 는 그대로다.
  - context 넷: 원본 해시를 새 판으로 바꿨다. `context/TASK-0d.md` 는 TC-001·TC-007 원문과 머리말을 새 판으로 옮기고 5절에 위 갈래를 더했다. `context/TASK-0a.md` 는 `motionSample` 반환 타입(`DeviceMotionSample`)과 확인 7 정정을 적었다. `context/TASK-1.md` 는 이 task 에 닿는 차이 셋을 적었다. `context/TASK-2.md` 는 TASK-0a 가 더 찾은 `tc-017-reduced-motion-effects.test.tsx` 를 대상 표에 더했다.
  - TASK-0m·TASK-1·TASK-2 는 본문을 바꾸지 않았다. TC 배정과 V 가 새 판에서도 맞다(TC-007 은 TASK-1 `tested-by` 그대로이고 TASK-1 뒤에도 green 이어야 한다).
  - 아래 첫 판 「상류 결함」 가운데 TC-007 `baseline: green` 과 release.json `adr` 임시 ID 는 S3 재개로 닫혔다. TC-007·009 「실은 값」 해석, TC-008 덤프 반환 꼴, AC-007 의 `visit` 은 열린 그대로다.
  - 아래 첫 판 「S4a 가 Source 에서 먼저 확인한 것」 의 「브라우저 실행기가 없다」 는 틀렸다. TASK-0a 확인 7 이 「있다」(루트 `package.json` 의 `playwright`)로 바로잡았다.
- 2026-11-29 S4a 반복 1 생산. 입력 사본에 `findings/` 가 없다. 입력은 승인된 S3 판이다: ADR-0056 b8c4024, 테스트 계획 79c5f8f, PRD 4f0b119, keys.md 9078e82, 화면 명세 41b7fb7·6f4c515, analytics-spec 04f2b3a, release.json 4a910ab.
- 구현 task 는 엔지니어 TASK-1 하나다(ADR-0067). ADR-0056 N절은 (가)~(라) 넷으로 나눌 수 있다고 적었지만 모두 같은 웹 앱·같은 역할이고 합이 한 세션 양이라 나누는 두 조건에 들지 않는다. TASK-2 는 맡는 역할이 달라(QA) 따로 둔다. 앞 증분 인수 시험(`test/acceptance/`)이 QA 소유라 ADR-0056 7절의 「값을 바꾸는 구현 task 가 같은 커밋에서 고친다」 를 엔지니어 task 가 할 수 없다. 시험 고침이 앞에 오면 지금 코드에서 red 라서 새 값이 들어온 뒤(TASK-1 뒤)에 둔다. TC-010 은 TASK-1 이 아니라 TASK-2 의 `tested-by` 에 둬서 TASK-1 이 자기가 고칠 수 없는 시험에 막히지 않게 했다(앞 에픽 epic-20261119-i3 TASK-1(qa) 선례).
- TASK-0b 는 두지 않는다. 인수 시험 경로가 QA 소유라 앞 에픽과 같은 갈래로 QA task TASK-0d 가 `authors` 로 자동 TC 열을 가진다(`plan-qa-03`). 테스트 계획이 integration 층(TC-010)을 배정해 TASK-0d 의 존재 조건(`plan-qa-05`)도 맞는다. 이 갈래가 lite 게이트의 「TASK-0a 가 `authors`」 기대와 어긋나면 사람이 `sdlc model-config-set owns.qa.source` 로 `test/acceptance/svg-css-8-280ms/**` 를 뺄지 고른다.
- `plan-infra-07`: 이 저장소는 vitest 라 `--exclude-tags acceptance` 대신 CIC-0001 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다. 모든 task V 의 게이트가 그 다섯 명령이다.
- TASK-0c 없음: `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 가 이미 있고 ADR-0056 7절이 workflow 를 바꾸지 않는다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크, `plan-infra-08`): 앞 에픽들(ADR-0009·ADR-0024)이 이미 두었고 이 증분은 바꾸지 않는다(PRD 5절, ADR-0056 2.7). lite 묶음이라 따로 task 를 두지 않고 TASK-1 V7(`seo_static.py`·`ui_lint.py`)과 TC-007·008·009(이벤트·안내·동의)로 확인한다.
- 외부 도구 등록부(`references/infra/integrations.md`): 새 외부 도구가 없다. 웹은 Cloudflare Workers + OpenNext 줄, 지표는 GA4 줄 그대로다. TASK-1 N절 `stack_references:` 에 두 절차 문서를 적었다.
- `ultra.config.json`: 작업 디렉토리 루트에 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크로 이미 있다. 이 세션은 `--restricted` 로 읽지 못했고 고치지 않았다(sdlc-plan 처리 절차 3). ADR-0056 7절은 `gates` 다섯 명령이 CIC-0001 과 같다고 적었다.
- S4a 가 Source 에서 먼저 확인한 것(`context/TASK-0a.md` 5절): 머지본 `STAGE_MOTION` 이 ADR-0047 값과 같아 AC-004 의 2,380ms 를 고칠 일이 없다. 브라우저 실행기와 애니메이션 라이브러리가 없다. GA4 `config` 가 `send_page_view: false` 라 뽑기 화면 `page_view` 는 지금 나가지 않는다(테스트 계획 N절 확인 요청의 답은 (b), 손 전송). 앞 증분 `tc-004-page-view` 가 패널만 그리므로 트래커는 라우트에만 둔다.
- 사람 대기:
  1. 드레인 설정 확인. 사람이 정본에서 아래를 본다.
     - `allowlist`: `Bash(git merge-base:*)`(TASK-0d 기준 파일 B), `Bash(git grep:*)`(TASK-1 V3·V5·V6, TASK-2 V2), `corepack pnpm --filter @crossfate/web cf:build` 꼴(TASK-1 V7), `Bash(python3 ~/.ai-config/scripts/sdlc/seo_static.py:*)`·`Bash(python3 ~/.ai-config/scripts/sdlc/ui_lint.py:*)`·`Bash(python3 ~/.ai-config/scripts/ultra/web_shot.py:*)`(TASK-1 V7·V8). `web_preview` 가 없으면 V8 의 화면 찍기는 「판정 요약」 에 적고 S5 가 본다.
     - `gates` 마지막 줄에 `release.json` 의 `build.command`(`release:build`)를 두는 규칙(sdlc-plan 처리 절차 4)은 따르지 않는다. 앞 에픽(ko-omikuji-2026-11 TASK-1)부터 `release:build` 는 측정 ID 없이 늘 멈춰 게이트로 두면 늘 red 다. TASK-1 V7 의 `cf:build` 가 대신 본다.
  2. TASK-1 이 시간 값을 바꾼 뒤 TASK-2 가 머지될 때까지 epic root 의 앞 증분 인수 시험 일곱 파일이 비필수 CIC-0002 에서 red 다. 필수 CIC-0001 은 영향이 없다.
- 상류 결함(S3 테스트 계획, 사람이 CR 로 고른다. S4a 승인 전에 보는 것을 권한다):
  - TC-svg-css-8-280ms-007 은 지금 코드에서도 통과할 가능성이 높다. 지금도 센서 값을 요청에 싣지 않고 `omikuji_draw` 키가 허용 표 안이다. 그런데 `baseline: green` 이 없어 TASK-0d 의 red-first 검증이 막힌다(검증은 S3 승인본 칸만 읽는다). 선택지: (a) 테스트 계획 TC-007 링크 줄에 `; baseline: green` 을 단다(권고). (b) TC-007 에 새 동작이 있어야 서는 관측을 더한다. TASK-0d 는 green 이면 비틀지 않고 `needs_human` 으로 끝낸다.
  - TC-007·009 의 「실은 값」 정의(제어 키 셋만 뺀다)는 공통 전송 `send()` 가 모든 이벤트에 붙이는 `page_location`·`page_referrer`·`page_title` 때문에 글자 그대로는 어떤 구현에서도 서지 않는다. TASK-0d 는 이 저장소 인수 시험 관례(`GA4_BASE_PARAMS`)로 읽는다(`context/TASK-0d.md` 5절). 테스트 계획 문장을 그 해석으로 고치는 CR 을 권한다.
  - TC-008 의 `dumpOmikujiDisclaimerBaseline()` 반환 꼴은 ADR-0056 6절(뽑기 화면 하나)과 다르다. TASK-0d 는 테스트 계획 N절 권고 (a)(두 화면 꼴)로 둔다.
  - release.json `adr` 칸이 임시 ID `ADR-9001` 이다. 번호가 붙은 ADR 은 ADR-0056 이다. S6 가 읽기 전에 고칠지 사람이 본다.
  - AC-svg-css-8-280ms-007 의 `visit`(ADR-0056 N절 `[S2]`)은 열린 그대로다. TC-007 은 ADR 대로 「셋이 있고 키는 넷 안」 으로 본다.
- 남은 위험:
  - TC-010 은 앞 증분 시험 디렉터리를 자식 vitest 로 돌린다. epic root 에서 이미 red 면 `baseline: green` 이 서지 않아 TASK-0d·TASK-2 검증이 막힌다. TASK-0d 가 시작 때 그 결과를 기록한다.
  - 손맛(기울기 체감·막대 멈춤·펼침 모양)과 실제 화면 전환 시간(520ms 몫)은 인수 시험이 보지 않는다. TC-011 서명과 S5 화면 검토가 본다.
