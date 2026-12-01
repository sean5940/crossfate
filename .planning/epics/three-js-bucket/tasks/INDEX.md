<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-01
last-reviewed: 2026-12-02
status: active
epic-key: three-js-bucket
input-docs:
  - .planning/epics/three-js-bucket/brief.md
related:
  - .planning/epics/three-js-bucket/context/TASK-0a.md
  - .planning/epics/three-js-bucket/context/TASK-0d.md
  - .planning/epics/three-js-bucket/context/TASK-1.md
  - .planning/epics/three-js-bucket/context/TASK-2.md
  - .planning/epics/three-js-bucket/context/TASK-3.md
supersedes: null
superseded-by: null
---

# three-js-bucket — Task Index

## 1. 개요

오미쿠지 뽑기 화면 산통의 three.js 판 증분이다(ADR-0057·UXDR-0053). 받을 수 있는 기기 세션 절반에서 three.js 산통이 SVG 산통 자리를 200ms 동안 넘겨받는다. 실패·시간 한도·느림·문맥 잃음이면 알림 없이 SVG 로 돌려준다. three 는 산통 자리 효과 안 `import()` 한 곳으로만 받는다. 판은 `data-render`·`omikuji_render`·`omikuji_draw` 의 `render` 로 남는다. 배포는 S6 가 `cloudflare-workers` 로 한다(release.json).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0057 2.1·6절 시그니처·스텁 표·확인 항목), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 1~5절 원문·작성 규칙), [context/TASK-1.md](../context/TASK-1.md)(ADR-0057 2.2~2.8·7절, DESIGN.md 색 사본, EVT-01·02), [context/TASK-2.md](../context/TASK-2.md)(dropped TASK-2 의 옛 사본, 셋 갈래 판), [context/TASK-3.md](../context/TASK-3.md)(ADR-0057 7절 일곱 갈래·TC-011 새 본문 원문과 고침 대상)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync three-js-bucket     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify three-js-bucket   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0057 확인 항목 1~8 을 답하고 6절 새 심볼을 스텁으로, three 의존과 시험 도움 셋을 실제로 둔다 | done | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 안내 기준 파일을 B 에서 뽑고 운영 빌드 시험 도움과 테스트 계획의 자동 TC 열하나를 인수 테스트로 쓴다 | done | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(확인 답·스텁·three 의존·시험 도움·기준 파일·인수 테스트)가 epic root 에 머지된 것을 확인하는 머지 게이트 | done | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 판 정하기·상태 기계·이벤트와 3D 장면·넘겨받기·물러서기를 두어 산통 자리를 three.js 판이 넘겨받게 한다 | done | TASK-0m | 8 |
| [TASK-2](./TASK-2.md) | 앞 증분 인수 시험의 omikuji_draw 키 집합 단언에 render 를 더한다 (QA) | dropped | TASK-0m, TASK-1 | 5 |
| [TASK-3](./TASK-3.md) | 앞 증분 인수 시험을 ADR-0057 7절 일곱 갈래로 고치고 TC-011 을 KNOWN_RED 본문으로 다시 쓴다 (QA) | todo | TASK-0m, TASK-1 | 6 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (확인 1~8·스텁·three 의존·시험 도움)
  ↓
TASK-0d (기준 파일·web-server.ts·자동 TC 열하나·env 시험)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (판·상태 기계·이벤트·장면·넘겨받기·물러서기, 엔지니어)
  ↓
TASK-3 (앞 증분 시험 일곱 갈래·TC-011 다시 쓰기, QA)   [TASK-2 는 dropped]
```

- 게이트 밖 살아 있는 task 는 0a·0d·1·3 넷이다. TASK-0m 뒤 사슬은 둘이다(TASK-0m → TASK-1 → TASK-3).
- 영향 경로:
  - TASK-0a: `apps/web/components/omikuji/` 새 파일(스텁)과 `bucket-3d/`, `apps/web/lib/analytics/events.ts`(`omikuji_render` 타입만), `apps/web/package.json`·`pnpm-lock.yaml`, 의존 지킴 게이트 시험 한 줄, `apps/web/test-support/omikuji.ts`, `apps/web/test-support/__tests__/adr-0057-exports.test.ts`, `.planning/epics/three-js-bucket/impl/`.
  - TASK-0d: `test/acceptance/three-js-bucket/`, `.planning/epics/three-js-bucket/impl/`.
  - TASK-1: `apps/web/components/omikuji/`, `apps/web/lib/analytics/events.ts`, 슬롯 CSS, `apps/web/server/omikuji/__tests__/`, 키 집합·`rememberFreshDraw` 를 견주는 엔지니어 소유 시험(`apps/` 아래).
  - TASK-3: `test/acceptance/epic-20261119/`·`epic-20261119-i2/`·`epic-20261119-i3/`·`omikuji-draw-i3/`·`omikuji-draw-i5/`·`omikuji-draw-i6/`(ADR-0057 7절 갈래 (2)~(7) 단언만), `test/acceptance/three-js-bucket/tc-011-prior-acceptance.test.ts`, `.planning/epics/three-js-bucket/impl/`.

### TC 와 파일 배치

| task(tested-by) | TC | oracle | 파일(작성 task) |
|---|---|---|---|
| TASK-1 | 001 | widget | `test/acceptance/three-js-bucket/tc-001-*.test.tsx`(0d) |
| TASK-1 | 002 | integration | `…/tc-002-*.test.ts`(0d), 도움 `web-server.ts`(0d) |
| TASK-1 | 003 | integration | `…/tc-003-*.test.ts`(0d), 기준 커밋은 `disclaimer-baseline.json` `sourceCommit` |
| TASK-1 | 004 | widget | `…/tc-004-*.test.tsx`(0d) |
| TASK-1 | 005 | integration | `…/tc-005-*.test.ts`(0d) |
| TASK-1 | 006 | widget | `…/tc-006-*.test.tsx`(0d) |
| TASK-1 | 007 | widget | `…/tc-007-*.test.tsx`(0d) |
| TASK-1 | 008 | widget | `…/tc-008-*.test.tsx`(0d), 기준 파일 `disclaimer-baseline.json`(0d, B) |
| TASK-1 | 009 | widget | `…/tc-009-*.test.tsx`(0d) |
| TASK-1 | 010 | widget | `…/tc-010-*.test.tsx`(0d) |
| TASK-3 | 011(baseline green) | integration | `…/tc-011-*.test.ts`(0d 가 쓰고 TASK-3 이 새 본문으로 다시 쓴다) |
| (S5 사람 서명) | 012(device_manual) | device_manual | 시험 코드 없음. TASK-1 V8 이 서명 절차를 PR 에 둔다 |
| (env) | 없음 | - | `…/env.test.ts`·`env.test.tsx`(0d) |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-three-js-bucket-001, UX-three-js-bucket-01 | TASK-1 V2(TC-001)·V5·V8 |
| REQ-three-js-bucket-002 | TASK-1 V2(TC-002·003)·V3(`three only behind dynamic import`)·V6 |
| REQ-three-js-bucket-003 | TASK-1 V2(TC-004·010)·V3(`omikuji render fps limits`) |
| REQ-three-js-bucket-004 | TASK-1 V2(TC-005·006·009)·V3 |
| REQ-three-js-bucket-005 | TASK-1 V2(TC-007)·V3, TASK-3 V1(TC-011) |
| REQ-three-js-bucket-006 | TASK-1 V2(TC-008)·V7 |
| AC-three-js-bucket-001 | TASK-1 V2(TC-001), TC-012 서명(V8) |
| AC-three-js-bucket-002·003 | TASK-1 V2(TC-002·003) |
| AC-three-js-bucket-004 | TASK-1 V2(TC-004·010) |
| AC-three-js-bucket-005 | TASK-1 V2(TC-005·009) |
| AC-three-js-bucket-006 | TASK-1 V2(TC-006) |
| AC-three-js-bucket-007 | TASK-1 V2(TC-007), TASK-3 V1(TC-011) |
| AC-three-js-bucket-008 | TASK-1 V2(TC-008) |
| EVT-three-js-bucket-01 | TC-004·007·009·010(작성 TASK-0d, `plan-qa-06`) |
| EVT-three-js-bucket-02 | TC-007·011(작성 TASK-0d) |
| EVT-three-js-bucket-03~05 | TC-011(작성 TASK-0d) |

테스트 계획의 TC 열둘이 모두 어느 task V 에 있다. 자동 TC 열하나는 TASK-0d 의 `authors` 에 든다. TC-011 은 본문이 바뀌어 다시 쓰는 TASK-3 의 `authors` 에도 든다(TASK-0d 는 done). `baseline: green` 은 TC-011 하나다. device_manual 은 TC-012 하나이고 `phase` 표지가 없어 S5 가 서명을 기다린다. PRD REQ 여섯은 모두 scope in 이고 TASK-1 의 `implements` 에 있다. must AC 여덟이 모두 task V 에 있다. 화면 명세 하나는 TASK-1 의 `implements` 에 있다. PRD 에 NFR 이 없다.

## N. Notes

- 2026-12-01 S4a 반복 1 생산. 입력 사본에 `findings/` 가 없다. 입력은 승인된 S3 판이다: ADR-0057 cc67dd6, 테스트 계획 9fa0621, PRD f2f0ec6, keys.md 069bc41, 화면 명세 5a47e37, UXDR-0053 064686a, analytics-spec 7ae4869, release.json 1156f69.
- 구현 task 는 엔지니어 TASK-1 하나다(ADR-0067). ADR-0057 N절과 테스트 계획 N절은 (가)·(나)·(다) 셋으로 나눌 수 있다고 적었다. 그러나 셋이 같은 웹 앱·같은 역할이고 (다)가 (가)·(나)를 함께 봐야 해서 영향 경로가 겹친다(`OmikujiBucketSlot.tsx`·패널). 합도 한 세션 양이라 나누는 두 조건에 들지 않는다. TASK-1 N절에 안쪽 batch 순서를 적었다.
- TASK-2 를 따로 둔 까닭: 맡는 역할이 다르다(QA). 앞 증분 인수 시험(`test/acceptance/`)이 QA 소유라 ADR-0057 7절의 「같은 커밋에서 바꾼다」 를 엔지니어 task 가 할 수 없다. 키 넷 단언은 지금 코드에서 맞으므로 고침이 TASK-1 뒤에 와야 한다. TC-011(`epic-20261119-i2` 를 돈다)은 TASK-1 이 아니라 TASK-2 의 `tested-by` 에 두어 TASK-1 이 자기가 고칠 수 없는 시험에 막히지 않게 했다(앞 에픽 svg-css-8-280ms TASK-2 선례). 그사이 epic root 의 비필수 CIC-0002 만 red 이고 필수 CIC-0001 은 영향이 없다.
- S4a 가 Source 에서 먼저 확인한 것(`context/TASK-2.md` 3절): `omikuji_draw` 키 넷을 단언하는 QA 소유 시험이 다섯 파일에 있다. `rememberFreshDraw` 를 부르는 인수 시험은 없다. `epic-20261119-i3/tc-006-exhausted.test.tsx:194` 가 GA4 모든 이벤트 기록 0건을 단언한다.
- TASK-0b 는 두지 않는다. 인수 시험 경로가 QA 소유라 앞 에픽과 같은 갈래로 QA task TASK-0d 가 `authors` 로 자동 TC 열하나를 가진다(`plan-qa-03`). 테스트 계획이 integration 층(TC-002·003·005·011)을 배정해 TASK-0d 의 존재 조건(`plan-qa-05`)도 맞는다. 이 갈래가 「TASK-0a 가 `authors`」 기대와 어긋나면 사람이 `sdlc model-config-set owns.qa.source` 로 `test/acceptance/three-js-bucket/**` 를 뺄지 고른다.
- `plan-infra-07`: 이 저장소는 vitest 라 `--exclude-tags acceptance` 대신 CIC-0001 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다. 모든 task V 의 게이트가 그 다섯 명령이다.
- TASK-0c 없음: `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 가 이미 있고 ADR-0057 7절이 workflow 를 바꾸지 않는다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크, `plan-infra-08`): 앞 에픽들(ADR-0009·ADR-0024)이 이미 두었고 이 증분은 바꾸지 않는다(PRD 5절, ADR-0057 2.8). 따로 task 를 두지 않고 TASK-1 V5(`seo_static.py`·`ui_lint.py`)와 TC-007·008·009(이벤트·안내·동의)로 확인한다.
- 외부 도구 등록부(`references/infra/integrations.md`): three 는 npm 라이브러리라 새 줄이 없다. 웹은 Cloudflare Workers + OpenNext 줄, 지표는 GA4 줄 그대로다. TASK-1 N절 `stack_references:` 에 두 절차 문서를 적었다. Worker 크기 함정은 TASK-0a 확인 6·TASK-1 V6 이 본다.
- `ultra.config.json`: 작업 디렉토리 루트에 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크로 이미 있다. 이 세션은 `--restricted` 로 읽지 못했고 고치지 않았다(sdlc-plan 처리 절차 3). ADR-0057 7절은 `gates` 다섯 명령이 CIC-0001 과 같다고 적었다.
- 사람 대기:
  1. 드레인 설정 확인. 사람이 정본에서 아래를 본다.
     - `allowlist`: `Bash(git merge-base:*)`(TASK-0d V3), `Bash(git grep:*)`(TASK-0a V3, TASK-1 V7), `corepack pnpm --filter @crossfate/web cf:build` 꼴(TASK-1 V5·V6), `Bash(python3 ~/.ai-config/scripts/sdlc/seo_static.py:*)`·`Bash(python3 ~/.ai-config/scripts/sdlc/ui_lint.py:*)`(TASK-1 V5). TASK-0a 확인 8 이 Playwright Chromium 을 띄울 명령도 받아야 한다.
     - 새 의존 `three`·`@types/three` 를 받으려면 TASK-0a 워커가 `pnpm add` 꼴 명령을 돌려야 한다. 위험 명령 훅이 패키지 추가를 막으면 사람이 의존과 lockfile 을 먼저 넣거나 그 명령을 이 task 에만 연다. 이 결정이 없으면 TASK-0a 가 멈춘다.
     - `gates` 마지막 줄에 `release.json` 의 `build.command`(`release:build`)를 두는 규칙(sdlc-plan 처리 절차 4)은 따르지 않는다. 앞 에픽(ko-omikuji-2026-11 TASK-1)부터 `release:build` 는 측정 ID 없이 늘 멈춰 게이트로 두면 늘 red 다. TASK-1 V5 의 `cf:build` 가 대신 본다.
  2. TASK-1 이 머지된 뒤 TASK-3(재계획 전에는 TASK-2)이 머지될 때까지 epic root 의 앞 증분 인수 시험 다섯 파일과 TC-011 이 비필수 CIC-0002 에서 red 다. 필수 CIC-0001 은 영향이 없다.
  3. CIC-0002 는 이제 운영 빌드 둘(TC-003 의 B 와 지금 판)과 브라우저 시험을 돈다. job 이 몇 분 길어진다(ADR-0057 3절 Negative).
- 상류 결함·확인 요청(S3 테스트 계획·ADR, 사람이 고른다. S4a 승인 전에 보는 것을 권한다):
  - 이벤트 총수 단언(테스트 계획 N절 상류 확인 요청 첫째): Source 에 실제로 있다. `test/acceptance/epic-20261119-i3/tc-006-exhausted.test.tsx:194` 가 「GA4 모든 이벤트 기록」 0건을 단언하고 `epic-20261119-i2/tc-003`·`epic-20261119/tc-012` 가 연출 중 늘어난 이벤트 수(`ga4.events().length`)를 센다. 뽑기 화면을 열 때마다 `omikuji_render` 가 나가므로 동의 문맥에서는 ADR-0057 7절 셋 밖의 넷째 변경이 든다. TASK-2 는 권고 (a)(`omikuji_render` 를 빼고 견준다)를 기본 갈래로 둔다. ADR 7절에 넷째 갈래를 더하는 CR 을 권한다.
  - 장면 대역의 fps 도중 변경(테스트 계획 N절 둘째): 지금 계획(b, 게이트 시험으로 충분)대로 두었다. TASK-0a 의 `fakeBucketSceneModule` 은 6절 인자만 받는다.
  - hypothesis MET-02 의 판정 기준 꼴(ADR-0057 N절 상류 확인 요청): S4a 와 무관하게 열려 있다. S7 판정 기록에서 운영자가 차를 계산하는 (a) 가 권고다.
- 2026-12-02 S4a 재계획 반복 1. 입력 사본에 `findings/` 가 없다. S3 재실행이 Q-three-js-bucket-01·02 선조치 답을 반영했다: ADR-0057 7절 「앞 증분 시험」 이 셋에서 일곱 갈래가 됐고(5fe04d4) 테스트 계획 TC-011 이 `KNOWN_RED`(TC-epic-20261119-i2-014·015)를 허용하는 본문이 됐다(872561d). TASK-0a·0d·0m·1 은 done 이고 이 반복은 그 넷을 건드리지 않았다(표의 상태 칸만 task 파일에 맞췄다).
  - TASK-2(blocked, draft PR #971)는 `dropped` 로 두었다. 본문 V1·V3 가 셋 갈래와 「실패 0」 을 요구해 새 승인본과 맞지 않고 task 본문은 박제라 고칠 수 없다. 같은 일을 넓어진 범위로 TASK-3 에 다시 세웠다. PR #971 은 사람이 닫거나 TASK-3 워커가 참고만 한다.
  - TASK-3 은 TC-011 의 `tested-by` 와 `authors` 를 함께 가진다. TC-011 본문이 바뀌어 TASK-0d 가 쓴 시험 파일을 다시 써야 해서다(sdlc-plan 처리 절차 4). TASK-0d 는 done 이고 TC-011 은 `baseline: green` 이다. `plan-qa-03` 의 「한 TC 가 두 task 의 `authors` 에 들지 않는다」 는 동시에 쓰는 나눈 진입 task 를 막는 뜻으로 읽었다.
  - 진입 웨이브 task 를 더하지 않아 TASK-0m 을 되돌리지 않았다. 구현 쪽은 TASK-1 이 갈래 (1)~(3) 의 `apps/` 몫을 끝냈다.
  - 갈래 (5)·(6) 이 닿는 `omikuji-draw-i3`·`i5`·`i6` 시험도 QA 소유(`test/acceptance/`)라 TASK-3 범위에 넣었다. TC-epic-20261119-001 도 같은 색 리터럴 검사를 하지만 ADR 7절 (7) 은 i2-001 만 적었고 그 시험은 이 에픽 전 기준선에서 이미 red 라 고치지 않는다(TASK-3 N절).
  - 이전 반복의 「상류 결함·확인 요청」 첫째(이벤트 총수 단언)는 ADR 7절 (4) 로 닫혔다.
- 남은 위험:
  - TC-003 은 B 판과 지금 판을 둘 다 빌드하고 LCP 를 열 번 잰다. 30분 제한 안에 끝나는지와 헤드리스 swiftshader 에서 `webgl` 판이 실제로 넘겨받는지는 CIC-0002 환경에 달렸다(TASK-0a 확인 8).
  - 실기기 끊김·발열·조명 모습은 자동 시험이 보지 않는다. TC-012 서명과 S5 화면 검토가 본다.
