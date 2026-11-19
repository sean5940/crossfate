<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-19
last-reviewed: 2026-11-19
status: active
epic-key: omikuji-draw-i4
input-docs:
  - .planning/epics/omikuji-draw-i4/brief.md
related:
  - .planning/epics/omikuji-draw-i4/context/TASK-0a.md
  - .planning/epics/omikuji-draw-i4/context/TASK-0d.md
  - .planning/epics/omikuji-draw-i4/context/TASK-1.md
  - .planning/epics/omikuji-draw-i4/context/TASK-2.md
  - .planning/epics/omikuji-draw-i4/context/TASK-3.md
supersedes: null
superseded-by: null
---

# omikuji-draw-i4 — Task Index

## 1. 개요

흔들어 뽑는 운세의 네 번째 증분이다(lite 경로, ADR-0028). 앞 증분(omikuji-draw-i3) 코드 위에 새 화면·새 이벤트 없이 보강만 한다. 개인 결과 주소에 `noindex`·`nofollow` 를 함께 달고, 지난 날짜 결과에서 오늘 횟수 줄을 빼 횟수 없는 뽑기 길로 바꾸며, 수묵화 일곱 장을 넣고, 흉 풀이 끝맺음이 한 어절로 몰리지 않게 문구를 다시 쓰고 미리보기 그림을 맞추며, 효과음을 켠 뒤에만 받게 한다(ADR-0044, UXDR-0036). 배포·실기기 서명은 운영자와 S5 몫이다(release.json `target: none`).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0044 결정 문장·2.6, 6절 시그니처 전문, 심볼별 task 배정, 확인 항목), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 머리말·1·4·5절, 확인 요청의 답), [context/TASK-1.md](../context/TASK-1.md)(ADR 2.1·2.2·2.3, TC-001·002·003·004·012), [context/TASK-2.md](../context/TASK-2.md)(ADR 2.5, 끝맺음 틀, TC-005·006·009), [context/TASK-3.md](../context/TASK-3.md)(ADR 2.4, TC-007·008·010·011)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync omikuji-draw-i4     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify omikuji-draw-i4   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0044 6절의 새 심볼을 스텁으로 두고 여러 task 와 시험이 함께 쓰는 값(i4 Key 이름·`redrawPast` 문구·robots 상수·`isPast` 칸·`stubAudio`·흉 끝맺음 상수)은 실제로 채우며, ADR N절 확인 항목 일곱을 Source 에서 확인해 적는다 | todo | _N/A_ | 4 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 자동 TC 열을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 두며, 앞 증분 인수 시험의 옮겨 간 Key 이름을 바꾸고 기대값 정리(ADR-0044 2.6 ①②)를 한다 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·공용 값·인수 테스트·옛 인수 시험 Key 정리)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 결과 화면 한 묶음 — 개인 결과 주소 robots(`noindex`·`nofollow`)와 404 본문 지시, 지난 날짜 결과(`isPast`·`redraw_past`·회차 줄), 수묵화 일곱 장(2:1 틀·파일·만드는 스크립트)과 저장 이미지의 2:1 그리기, 결과 화면 Key 를 i4 로 옮기기 | todo | TASK-0m | 7 |
| [TASK-2](./TASK-2.md) | 흉 풀이(소흉·중흉·대흉)의 마지막 문장을 다시 써 끝맺음이 몰리지 않게 하고 그 기준을 필수 게이트 시험이 세게 하며, 바뀐 문구의 공유 미리보기 그림을 다시 만들고 공유 페이지 풀이 요약 Key 를 i4 로 옮긴다 | todo | TASK-0m | 5 |
| [TASK-3](./TASK-3.md) | 효과음 파일을 소리·진동을 켠 뒤에만 받게 하고(켜짐이 저장돼 있으면 화면이 열릴 때 받는다) 소리 켜짐 표시를 너비가 바뀌지 않는 안쪽 고리로 바꾸며, 뽑기 화면 Key 를 i4 로 옮긴다 | todo | TASK-0m, TASK-1 | 7 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·공용 값·stubAudio·확장자 결정·확인 기록)
  ↓
TASK-0d (TC 001~010 인수 테스트, env 시험, 옛 인수 시험 Key 정리)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (결과 화면·robots·지난 날짜·수묵화·저장 이미지)  ‖  TASK-2 (흉 끝맺음·미리보기 그림·공유 페이지 Key)
  ↓
TASK-3 (소리 파일 받는 때·켜짐 표시·뽑기 화면 Key)
```

- TASK-0m 다음 줄에 둘이 나란히 선다. TASK-0m 뒤 사슬은 둘이다(TASK-0m → TASK-1 → TASK-3). TASK-3 은 TC-008 이 지난 날짜 결과(TASK-1)와 뽑기 화면 Key(TASK-3)를 함께 봐서 TASK-1 에 기댄다. TASK-2 에는 기대지 않는다.
- 같은 파일을 TASK-1·2·3 이 함께 고치지 않게 나눴다. `components/omikuji/` 는 TASK-1: `OmikujiResult.tsx`·`OmikujiResultNotFound.tsx`·`OmikujiSaveButton.tsx`·`share-image.ts`·`copy.ts`(`formatPastRoundLine`), TASK-2: `OmikujiShared.tsx`, TASK-3: `OmikujiDrawPanel.tsx`·`SoundToggle.tsx`·`sound.ts`. `server/omikuji/result-view.ts`·결과 라우트(`app/[locale]/omikuji/result/**`)·`public/omikuji/ink/**`·`scripts/omikuji-ink/**` 는 TASK-1 만, `server/omikuji/verses.ts`·`content/omikuji/verses.ko.ts`·`public/omikuji/og/v1/**` 는 TASK-2 만 고친다. `apps/web/package.json` 은 TASK-1 만(`omikuji:ink` 스크립트). 비인수 시험은 task 마다 따로 둔 파일(`omikuji-i4-ink.test.ts`·`omikuji-i4-verses.test.ts`·`omikuji-i4-sound.test.ts`)에 두고 공용 값 시험 `omikuji-i4.test.ts` 는 TASK-0a 만 만든다. ADR 6절은 다섯 `it` 을 한 파일에 적었지만 병렬 task 가 같은 파일을 고치지 않게 나눴다(`it` 이름은 그대로).
- 소리(REQ-005)와 실기기 서명(REQ-006)만 should 다. 기한에 걸리면 TASK-3 을 `dropped` 로 두고 AC-006·007 을 미룸 기록으로 뺀다. TC-008·010 은 그때 다른 task 로 옮긴다. must AC 다섯(001·002·003·004·005)은 TASK-1·2 로 덮인다.

### TC 와 파일 배치

TASK-0d(QA)가 자동 TC 열(001~010)을 모두 쓴다(N절 「lite 에서 바꾼 것」). 모든 파일은 `test/acceptance/omikuji-draw-i4/` 아래다. 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채우는 값만 견준다.

| task | tested-by TC | oracle | 파일(작성 task) | 파일 머리 공통 단언 |
|---|---|---|---|---|
| TASK-1 | 001·002·003 | integration | `task1-result-server.test.ts`(0d) | `OMIKUJI_RESULT_COPY_KO.notFoundTitle`·`.notFoundLink`·`.redrawPast`·`.inkAlt`·`OMIKUJI_RESULT_ROBOTS`(TASK-0a·앞 증분)·`inkArtSrc` 확장자(TASK-0a 결정) |
| TASK-1 | 004 | widget | `task1-save-image.test.tsx`(0d) | `ANALYTICS_EVENT_PARAMS.omikuji_share`(앞 증분) |
| TASK-1 | 012 | device_manual | 없음(S5 서명) | - |
| TASK-2 | 005·006 | integration | `task2-verses.test.ts`(0d) | 변경 전 편수 `HYUNG_BEFORE`(테스트 안 숫자)·`endWordOf` 자체 검사 |
| TASK-2 | 009(baseline green) | widget | `task2-shared-events.test.tsx`(0d) | `ANALYTICS_EVENT_PARAMS.omikuji_shared_view`(앞 증분) |
| TASK-3 | 007 | widget | `task3-sound.test.tsx`(0d) | `SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`(앞 증분)·`stubAudio`(TASK-0a) |
| TASK-3 | 008·010(010 baseline green) | widget | `task3-events.test.tsx`(0d) | `ANALYTICS_EVENT_PARAMS` 뽑기 이벤트(앞 증분) |
| TASK-3 | 011 | device_manual | 없음(S5 서명) | - |
| (env) | 없음 | - | `env.test.ts`·`env.test.tsx`(0d) | 없음 |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-omikuji-draw-i4-001(개인 결과 주소 robots), UX-omikuji-draw-i4-02 의 찾을 수 없음 | TASK-1(TC-001) |
| REQ-omikuji-draw-i4-002(지난 날짜 결과) | TASK-1(TC-002), 이벤트는 TASK-3(TC-008) |
| REQ-omikuji-draw-i4-003(수묵화 일곱 장), UX-omikuji-draw-i4-02 | TASK-1(TC-003·004·012) |
| REQ-omikuji-draw-i4-004(흉 끝맺음·미리보기 그림), UX-omikuji-draw-i4-03 | TASK-2(TC-005·006·009) |
| REQ-omikuji-draw-i4-005(소리 파일 받는 때, should), UX-omikuji-draw-i4-01 | TASK-3(TC-007) |
| REQ-omikuji-draw-i4-006(실기기 서명, should) | TASK-3(TC-011), TASK-1(TC-012) |
| AC-omikuji-draw-i4-001~007 | 위 TC 가 `verifies` 로 잇는 task V. must AC 다섯(001·002·003·004·005)이 모두 task V 에 있다 |
| EVT-omikuji-draw-i4-01·02·05·06(`observes`) | TC-008(TASK-3). 03 은 TC-004(TASK-1), 04 는 TC-009(TASK-2), 07·08 은 TC-010(TASK-3). 작성은 진입 웨이브 TASK-0d |

테스트 계획의 TC 열둘(001~012)이 모두 어느 task 의 V 에 있다. 자동 TC 열은 모두 TASK-0d 의 `authors` 에만 들고, device_manual 둘(011·012)은 `authors` 없이 TASK-3·1 의 `tested-by` 에서 서명을 기다린다. `baseline: green` 은 TC-009·010 둘이다. PRD REQ 여섯은 모두 scope in 이고 각각 구현 task 의 `implements` 에 있다. 화면 명세 셋도 구현 task 의 `implements` 에 있다. PRD 에 NFR 이 없다. PRD 6절(영어판 뽑기, 흉 불태우기, 흉 글 한 번 더 손보기)을 구현하는 task 는 없다.

## N. Notes

- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. questions.md 에 질문이 없고 `[S3]` 질문도 없다.
- lite 에서 바꾼 것:
  - TASK-0b 를 두지 않는 것은 lite 그대로다. 단 lite 는 TASK-0a(엔지니어)가 인수 테스트를 쓰게 하는데 이 저장소의 인수 시험 경로(`test/acceptance/`)는 Product `pipeline.yaml` `owns.qa.source` 에 들어 엔지니어 PR 이 쓰면 `foreign_owned` 다(앞 증분 선례). 그래서 진입 웨이브의 QA task TASK-0d(deps 0a)가 `authors` 로 자동 TC 열을 가진다(`plan-qa-03`). 스물을 넘지 않아 TASK-0p 로 나누지 않는다.
  - 앞 증분 시험 정리(ADR-0044 2.6 ①②, `derived: true` TASK 하나)는 별도 task 로 두지 않고 TASK-0d 에 묶었다. 정리 대상이 모두 QA 소유 인수 시험이고 lite 는 게이트 task 를 뺀 묶음을 다섯까지만 허용한다(0a·0d·1·2·3). ADR 은 Key 이름 바꾸기를 TASK-0a 가 한다고 적었지만 QA 소유 경로라 TASK-0d 가 한다.
  - 구현 task 가 셋이다(lite 기준은 1~2). 결과 화면 묶음(TASK-1)·흉 문구(TASK-2)·소리(TASK-3)가 서로 다른 파일을 고치고 TASK-1 과 TASK-2 는 나란히 돈다. 하나로 묶으면 수묵화 일곱 장 만들기와 문구 쓰기와 소리 변경이 한 워커에 쌓인다.
- TASK-0a 의 V 에 「인수 테스트를 CI 필수 체크에서 빼는 명령」 을 둔 자리(`plan-infra-07`): 필수 체크 CIC-0001 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다(ADR-0044 7절). vitest 꼴이 ADR-0009 의 `--exclude-tags acceptance` 와 같은 뜻이다. TASK-0a V1 이 그 다섯 명령이 green 인지 본다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001(다섯 명령)·CIC-0002(JSON 리포터와 `ultra-acceptance-report` 업로드)가 이미 있고 ADR-0044 7절은 새 job·새 CIC 를 두지 않는다.
- TASK-0d 를 만든 까닭: 테스트 계획이 integration 층을 TC 다섯(001·002·003·005·006)에 배정했다(`plan-qa-05`). 공유 설정 파일을 두지 않는 저장소라 env 시험으로 환경을 확인한다.
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3, `--restricted` 라 링크 대상도 열 수 없다). ADR-0044 7절이 「`settings/local-gates.json` 의 `gates` 다섯 명령과 CIC-0001 명령이 순서·글자가 같다」 고 적었고 모든 task V 의 CIC-0001 명령은 그 다섯 줄이다. 입력 사본에는 `settings/local-gates.json` 이 없어 정본의 `gates` 를 직접 대조하지 못했다. task V 가 쓰는 명령 접두는 `corepack pnpm test`·`corepack pnpm typecheck`·`git diff`·`rg`·`gh pr list`·`bash ~/.ai-config/scripts/ultra/gate_verify.sh`·`python3 ~/.ai-config/scripts/sdlc/ui_lint.py` 로 앞 증분과 같다. 정본 allowlist 가 이 접두나 `rg` 를 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보이고 워커는 그 V 를 Grep 도구로 대신 본다. `omikuji:previews`(TASK-2)·`omikuji:ink`(TASK-1)는 `corepack pnpm --filter @crossfate/web …` 접두라 정본 allowlist 가 받지 않으면 해당 task 가 `needs_human` 으로 멈추고 사람이 돌려 커밋한다. 테스트 계획의 TC 는 에뮬레이터·로컬 서버·특별한 빌드를 요구하지 않아(D1 은 `sqliteD1()`, 오디오·GA4·클립보드·캔버스는 대역) `tc_runners` 의 `wrap`·`prepare` 를 새로 둘 일이 없다. 새 외부 도구가 없어 등록부(integrations.md)에서 옮길 절차도 없다(Cloudflare Workers·D1 은 기존 그대로이고 이관을 더하지 않는다).
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크)는 두지 않았다. release.json `target` 이 `none` 이라 해당 없다(`plan-infra-08`). 동의 배너·`trackEvent` 는 epic-20261102(ADR-0024)가, 검색 노출 파일은 seo-geo-aeo(ADR-0009)가 운영에 두었다. 이벤트 TC(`observes`)는 진입 웨이브 TASK-0d 가 쓴다(`plan-qa-06`).
- 렌더 스냅숏: 이 에픽 테스트 계획에 골든이 없다(4절). 바뀌는 화면에 앞 에픽 렌더 스냅숏(`__golden__`)은 없다. 미리보기 그림(`og/v1/`)은 스냅숏이 아니라 정적 자산이고 TASK-2 가 문구 변경과 함께 다시 만든다.
- 수묵화 형식: ADR 은 `.webp`(`sharp` 인코딩)를 기본으로, 워크스페이스에 `sharp` 를 들일 수 없으면 `.png` 를 대안으로 적었다. 무인 워커는 패키지를 추가하지 못한다. S4a 가 본 `apps/web/package.json` 에 `sharp` 직접 의존이 없다. 그래서 TASK-0a 가 설치 상태를 보고 확장자를 한 번 정해 기록하고 TASK-0d·TASK-1 이 그 기록을 따른다(병렬 task 가 갈라지지 않게 맨 앞에서 정한다).
- S4a 가 Source 에서 본 것 가운데 ADR 가정과 다르거나 확인된 것(자세한 값은 `context/TASK-0a.md` 3절 S4a 주): `inkArtSrc` 는 `paths.ts` 가 아니라 `result-view.ts` 에 있다. `OmikujiResultView` 에 `isPast` 가 없다. `createSoundPlayer` 가 만들 때 두 요소를 만들어 파일을 받는다. `stubAudio` 가 `test-support/omikuji.ts` 에 없다. `apps/web/public/omikuji/` 에 `ink/` 가 없고 `og/v1/`·`sound/` 는 있다. 결과 라우트 `generateMetadata` 는 `{ robots: { index: false } }` 이고 `OmikujiResultNotFound.tsx`·`not-found.tsx` 는 있다. React 19.2.8 이라 메타 태그 방식이 선다. 사이트맵(`app/sitemap.ts`)·llms.txt(`app/llms.txt/route.ts`) 진입점은 있다.
- 사람 대기:
  - 자산: 수묵화 일곱 장의 먹 농담·질감은 시안 세 장과 나란히 놓고 사람이 본다. 무인 워커가 만든 SVG 렌더라 고르지 않을 수 있다. 5만 원 이상 지출이나 외주가 필요해지면 TASK-1 이 `needs_human` 으로 멈춘다.
  - `omikuji:ink`·`omikuji:previews` 스크립트가 무인 권한에서 막히면 해당 task 가 `needs_human` 으로 멈추고 사람이 돌려 결과 파일을 커밋한다.
  - device_manual TC 둘(011·012)의 S5 서명. HTTPS 미리보기 배포나 로컬 운영 빌드에서 iPhone·Android 각 한 대로 보고, 012 는 카카오톡 앱이 필요하다. 이 서명이 ADR-0044 2.7 배포 전 ① 과 앞 증분 ADR-0042 2.10 배포 전 3 을 겸한다.
  - 운영 배포: ADR-0044 2.7 체크리스트(ADR-0042 2.10 을 이어받음)로 운영자가 한다(S6 는 열리지 않는다). 앞 증분 코드와 함께 나간다. 체크리스트 파일(`deploy-checklist.md`)을 만드는 task 는 두지 않았다(TC·AC 가 없고 앞 lite 에픽 선례와 같다).
- 상류 확인 요청:
  1. (PO·사람) ADR-0044 N절은 확인 항목 일곱을 「TASK-0a 가 N절에 적는다」 고 했지만 S4b 는 Product 를 쓰지 못한다. TASK-0a 의 확인 기록은 `impl/TASK-0a.md` 와 PR 본문에 남는다. ADR N절로 옮기는 일은 PO·사람 몫이다.
  2. (엔지니어·S3) release.json 의 `adr` 칸이 `ADR-9001` 이고 ADR-0044 N절은 임시 번호 `ADR-0044` 가 같이 바뀌어야 한다고 적었다. `target: none` 이라 S4 판정에는 영향이 없다.
  3. (엔지니어·S3) ADR 6절이 `HYUNG_POOL_FLOOR` 를 TASK-0a 가 채운다고 적었으나 문구 풀을 고치는 TASK-2 가 고치기 전 편수를 읽어 채운다(TASK-0a 는 이 상수를 쓰지 않는다).
  4. (엔지니어·S3) ADR 6절은 비인수 시험 다섯 `it` 을 `omikuji-i4.test.ts` 한 파일에 적었다. 병렬 task 가 같은 파일을 고치지 않게 task 별 파일로 나눴다. 이름은 그대로다.
  5. (엔지니어·S3) ADR 은 소리 `createSoundPlayer(options?)` 를 말하지만 머지본은 `createSoundPlayer(doc?: Document)` 다. 부르는 곳과 기존 비인수 시험의 대역을 TASK-3 이 같은 PR 에서 맞춘다.
- 남은 위험:
  - TASK-1 은 수묵화 일곱 장 만들기를 함께 가져 한 워커 세션이 길 수 있다. 막히면 재계획으로 파일 만들기를 따로 떼고 TC-003 을 그 task 로 옮긴다.
  - TASK-0d 가 앞 증분 시험의 Key 를 i4 로 바꾼 순간부터 TASK-1·3 이 머지되기까지 그 시험은 CIC-0002(비필수)에서 red 다.
  - TASK-3 은 should 다. 소리에서 막히면 재계획으로 `dropped` 로 두고 AC-006·007 을 미룸 기록으로 뺀다.
  - 대역 시험은 실제 브라우저의 소리 크기·iOS 첫 누름 제한·카카오톡 앱 내 브라우저 저장을 보지 못한다. TC-011·012 서명이 본다.
  - 흉 풀이 마지막 어절 수 시험은 뜻이 같은 다른 어절의 끝맺음을 보지 못한다(UXDR-0036 Negative).
