<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: active
epic-key: omikuji-draw-i2
input-docs:
  - .planning/epics/omikuji-draw-i2/brief.md
related:
  - .planning/epics/omikuji-draw-i2/context/TASK-0a.md
  - .planning/epics/omikuji-draw-i2/context/TASK-0d.md
  - .planning/epics/omikuji-draw-i2/context/TASK-1.md
  - .planning/epics/omikuji-draw-i2/context/TASK-2.md
  - .planning/epics/omikuji-draw-i2/context/TASK-3.md
supersedes: null
superseded-by: null
---

# omikuji-draw-i2 — Task Index

## 1. 개요

흔들어 뽑는 운세의 두 번째 증분이다(lite 경로, ADR-0028). 앞 증분이 미룬 결과 화면·새로고침 고정·저장과 공유·뽑기 이벤트를 끝내 뽑기를 처음 운영에 낼 수 있게 하고, 결과별 공유 페이지(`/omikuji/s/<12자 공유 ID>`, 쿠키를 건드리지 않는 서버 렌더)와 단계×글 조합마다 미리 그린 800×400 미리보기, 단계마다 5편 이상의 문구 풀, 처리방침 새 판과 지난 판 화면을 더한다. should 둘은 광고 모드 흉 결과의 불태우기(ad-open-global 의 GPT 보상형·SSV 를 `burn-` 요청 ID 로 갈라 쓴다)와 뽑기 화면의 소리·진동 켜기다(ADR-0041, UXDR-0033). 배포·이관 적용은 운영자가 체크리스트로 한다(release.json `target: none`).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0041 2절 결정·2.2·2.3·2.6·2.9 가운데 공용 몫, 6절 시그니처 전문, 심볼별 task 배정, S4a 가 본 Source 값과 확인 항목), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 머리말·1·4·5절, 옛 시험 배치, N절 확인 요청의 답), [context/TASK-1.md](../context/TASK-1.md)(ADR 2.1 문구 풀·2.3·2.4·2.8·2.9 확장, TC-004·007·013·016·017·019·020·022·023), [context/TASK-2.md](../context/TASK-2.md)(ADR 2.1·2.5·2.7·2.9, TC-001·002·003·005·006·012·014·015·018·021), [context/TASK-3.md](../context/TASK-3.md)(ADR 2.6, TC-008~011)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync omikuji-draw-i2     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify omikuji-draw-i2   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0041 6절 새 심볼을 스텁으로 두고 여러 task 가 함께 쓰는 문구·Key·경로·공유 ID·공유 기록 저장소(이관 0012 포함)·공유 보기 읽기·불태우기 상수와 메모리 저장소·이벤트 표·시험 세계는 실제로 채우며, ADR-0041 N절 확인 항목을 Source 에서 확인해 적는다 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 자동 TC 스물을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 두며, 앞 증분이 미룬 AC 의 옛 인수 시험을 걷고 이벤트 키 집합을 글자로 견주는 앞 에픽 인수 시험 기대값에 이 에픽 항목만 더한다 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·공용 값·인수 테스트·옛 시험 옮기기·앞 에픽 인수 시험 기대값 맞춤)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 문구 풀을 단계마다 5편 이상으로 늘리고 결과별 미리보기 PNG 를 미리 그려 두며, 결과별 공유 페이지(화면·메타·찾을 수 없음·재 상태)와 처리방침 새 판·지난 판 화면을 만들고 불태우기 이벤트 값 표를 넓힌다 | todo | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 뽑기 화면의 기다림·실패 Key 를 옮기고 소리·진동 켜기를 더하며, 결과 화면(화선지 판·저장 이미지·공유 주소 링크 상자·본편 길·불태우기 자리·재 상태 갈래)과 그 라우트·`loadResultView`·뽑기 이벤트를 끝낸다 | todo | TASK-0m | 5 |
| [TASK-3](./TASK-3.md) | 광고 모드 흉 결과의 불태우기(이관 0013·D1/파일 저장소·요청과 상태 API·SSV `burn-` 갈래·불태우기 묶음·먹 그을림 연출·재 상태 자산)를 만들어 서명이 맞는 SSV 콜백 뒤에만 재가 되게 하고, 결과 화면과 공유 페이지의 재 상태까지 통합 흐름을 닫는다 | todo | TASK-1, TASK-2 | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·문구·Key·경로·공유 ID 저장소·loadSharedView·불태우기 상수·메모리 저장소·이벤트 표·시험 세계·확인 기록)
  ↓
TASK-0d (TC 001~020 인수 테스트, env 시험, 옛 미룬 AC 시험 걷기, 앞 에픽 인수 시험 기대값 맞춤)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (문구 풀·미리보기·공유 페이지·처리방침·이벤트 값 확장)  ‖  TASK-2 (뽑기 화면 Key·소리·결과 화면·loadResultView·결과 이벤트)
  ↓
TASK-3 (불태우기, 통합 흐름. should)
```

- TASK-0m 다음 줄에 둘이 나란히 선다. TASK-0m 뒤 사슬은 둘이다(TASK-0m → TASK-1·2 → TASK-3). TASK-3 은 나머지 구현 task 전부에 기대는 통합 흐름 task 하나다.
- must task 둘(TASK-1·2)은 should 불태우기(TASK-3)에 기대지 않는다. 불태우기가 시간 상자에 걸리면 TASK-3 만 `dropped` 로 두고 AC-005 를 미룸 기록으로 뺀다.
- 두 구현 task 가 함께 쓰는 값(문구·Key·경로·공유 ID·세 저장소의 공유 ID 메서드와 이관 0012·`loadSharedView`·불태우기 상수와 메모리 저장소·`burnOfferVisible`·뽑기 이벤트 표·시험 세계)은 TASK-0a 가 실제로 둔다(`plan-qa-07`). 그 값만으로 green 이 되는 인수 TC 는 없다(TASK-0a N절).
- 같은 파일을 TASK-1·2 가 함께 고치지 않게 나눴다. `server/omikuji/` 는 파일 단위다(TASK-1: `verses.ts`·`content/omikuji/verses.ko.ts`, TASK-2: `result-view.ts` 의 `loadResultView`). `components/omikuji/` 는 TASK-1: `OmikujiShared`·`OmikujiShareNotFound`·`OmikujiBurnedView`, TASK-2: `OmikujiDrawPanel`·`SoundToggle`·`sound.ts`·`OmikujiResult`·`OmikujiSaveButton`·`OmikujiShareBox`·`OmikujiSajuCta`·`OmikujiDrawTracker`·`share-image.ts`. 라우트는 TASK-1: `omikuji/s/**`·`legal/[slug]/**`, TASK-2: `omikuji/page.tsx`·`omikuji/result/**`. `events.ts`·`i18n/legal/**`·`package.json` 은 TASK-1 만, `public/omikuji/sound`·`public/omikuji/ink` 는 TASK-2 만, `public/omikuji/og` 는 TASK-1 만 고친다. 비인수 시험 `omikuji-i2.test.ts` 는 두 task 가 서로 다른 `it` 를 더해 머지 충돌이 날 수 있다. 늦게 머지하는 쪽이 앞 머지본 위에서 맞춘다.
- TASK-3 은 TASK-1·2 뒤에 돌며 `components/omikuji/` 의 `OmikujiBurnBlock`·`OmikujiBurnStage`·`burn-client.ts`, `server/omikuji/` 의 불태우기 파일과 세 `DrawStore` 구현의 `purgeIssuedBefore`, `server/ad-unlock/handlers.ts`, 결과 라우트의 불태우기 저장소 deps 만 고친다.

### TC 와 파일 배치

TASK-0d(QA)가 자동 TC 스물을 모두 쓴다(N절 「lite 에서 바꾼 것」). 모든 파일은 `test/acceptance/omikuji-draw-i2/` 아래다. 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채우는 값만 견준다.

| task | tested-by TC | oracle | 파일(작성 task) | 파일 머리 공통 단언 |
|---|---|---|---|---|
| TASK-1 | 004·007·013·020 | integration | `task1-shared-page.test.ts`(0d) | `formatDrawDateKo`·`OMIKUJI_PREVIEW_SIZE`·`OMIKUJI_SHARED_COPY_KO`(TASK-0a) |
| TASK-1 | 016·017·019(baseline green) | widget | `task1-events.test.tsx`(0d) | `ANALYTICS_EVENT_PARAMS` 뽑기 이벤트(TASK-0a) |
| TASK-1 | 022·023(post_deploy) | device_manual | 없음(S5·배포 뒤 서명) | - |
| TASK-2 | 001·006·018(baseline green) | integration | `task2-draw-server.test.ts`(0d) | `REQUEST_KEY_PATTERN`·`SHARE_ID_*`(TASK-0a) |
| TASK-2 | 002·012 | widget | `task2-draw-panel.test.tsx`(0d) | `OMIKUJI_DRAW_COPY_KO`·`SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`(TASK-0a) |
| TASK-2 | 003·005 | widget | `task2-result.test.tsx`(0d) | `OMIKUJI_RESULT_COPY_KO`(TASK-0a) |
| TASK-2 | 014·015 | widget | `task2-events.test.tsx`(0d) | `ANALYTICS_EVENT_PARAMS` 뽑기 이벤트·`FRESH_DRAW_KEY`(TASK-0a·앞 증분) |
| TASK-2 | 021 | device_manual | 없음(S5 서명) | - |
| TASK-3 | 008 | integration | `task3-burn-server.test.ts`(0d) | `BURN_*`·`OMIKUJI_BURN_COPY_KO`(TASK-0a) |
| TASK-3 | 009·010·011 | widget | `task3-burn-ui.test.tsx`(0d) | `OMIKUJI_BURN_DURATION_MS`·`OMIKUJI_BURN_COPY_KO`(TASK-0a). TC-011 의 `reward_ad_granted` 키는 TASK-1(deps) |
| (env) | 없음 | - | `env.test.ts`·`env.test.tsx`(0d) | 없음 |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-omikuji-draw-i2-001(새로고침·재시도·실패), UX-omikuji-draw-i2-01 | TASK-2(TC-001·002) |
| REQ-omikuji-draw-i2-002(결과 화면), UX-omikuji-draw-i2-02 | TASK-2(TC-003), 문구 풀은 TASK-1(TC-004) |
| REQ-omikuji-draw-i2-003(저장·링크 공유) | TASK-2(TC-005·006), 실기기 TASK-1(TC-022) |
| REQ-omikuji-draw-i2-004(공유 페이지·미리보기), UX-omikuji-draw-i2-03 | TASK-1(TC-007·020·022) |
| REQ-omikuji-draw-i2-005(불태우기, should), UX-omikuji-draw-i2-02 의 불태우기 상태 | TASK-3(TC-008~011) |
| REQ-omikuji-draw-i2-006(소리·진동, should) | TASK-2(TC-012·021) |
| REQ-omikuji-draw-i2-007(처리방침 새 판) | TASK-1(TC-013·023) |
| REQ-omikuji-draw-i2-008(이벤트) | TASK-2(TC-014·015·018), TASK-1(TC-016·017·019) |
| AC-omikuji-draw-i2-001~008 | 위 TC 가 `verifies` 로 잇는 task V. must AC 여섯(001·002·003·004·007·008)은 TASK-1·2 만으로 덮인다 |
| EVT-omikuji-draw-i2-01~12(`observes`) | TC-014·017·018(01), 015(02·09·10), 015·017(03), 016·017(04), 011(05~07), 011·017(08), 019(11·12). 작성은 진입 웨이브 TASK-0d |

테스트 계획의 TC 스물셋(001~023)이 모두 어느 task 의 V 에 있다. 자동 TC 스물은 모두 TASK-0d 의 `authors` 에만 들고, device_manual 셋(021·022·023)은 `authors` 없이 TASK-1·2 의 `tested-by` 에서 서명을 기다린다(023 은 `phase: post_deploy`). `baseline: green` 은 TC-018·019 둘이다. PRD REQ 여덟은 모두 scope in 이고 각각 구현 task 의 `implements` 에 있다. must AC 여섯이 모두 task V 에 있다. 화면 명세 셋도 구현 task 의 `implements` 에 있다. PRD 에 NFR 이 없다. PRD 6절(영어판 뽑기, 불태우기 광고의 아동 처리 신호)을 구현하는 task 는 없다.

## N. Notes

- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. questions.md 의 질문은 Q-omikuji-draw-i2-01·02(`[S0]`, 선조치로 닫힘)다. 01(처리방침 새 판)은 TASK-1, 02 의 (가) 비맞춤형 요청과 (나) 재촉하지 않는 문구는 TASK-3(드라이버)·TASK-0a(`BURN_FORBIDDEN_TERMS`)에 있다. `[S3]` 질문은 없다.
- lite 에서 바꾼 것:
  - TASK-0b 를 두지 않는 것은 lite 그대로다. 단 lite 는 TASK-0a(엔지니어)가 인수 테스트를 쓰게 하는데, 이 저장소의 인수 시험 경로는 Product `pipeline.yaml` `owns.qa.source` 에 들어 엔지니어 PR 이 쓰면 `foreign_owned` 다(omikuji-draw·ad-open-global 선례). 그래서 진입 웨이브의 QA task TASK-0d(deps 0a)가 `authors` 로 자동 TC 스물을 가진다(`plan-qa-03`). 자동 TC 가 스물이라 TASK-0p 로 나누지 않는다(스물을 넘을 때만 나눈다).
  - 구현 task 가 셋이다(lite 기준은 1~2). 화면이 셋이고 must(공유 페이지·결과 화면)와 should(불태우기)를 가르지 않으면 불태우기가 시간 상자에 걸릴 때 must 가 함께 막힌다. 게이트를 뺀 묶음은 다섯(0a·0d·1·2·3)이라 lite 게이트 상한 안이다.
- TASK-0a 의 V 에 「인수 테스트를 CI 필수 체크에서 빼는 명령」 을 둔 자리(`plan-infra-07`): 필수 체크 CIC-0001 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다(ADR-0041 7절). vitest 꼴이 ADR-0009 의 `--exclude-tags acceptance` 와 같은 뜻이다. TASK-0a V1 이 그 다섯 명령이 green 인지 본다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001(다섯 명령)·CIC-0002(JSON 리포터와 `ultra-acceptance-report` 업로드)가 이미 있고 ADR-0041 7절은 새 job·새 CIC 를 두지 않는다(main 에 리포트 단계가 있으면 workflow 를 바꾸지 않는다).
- TASK-0d 를 만든 까닭: 테스트 계획이 integration 층을 TC 여덟(001·004·006·007·008·013·018·020)에 배정했다(`plan-qa-05`). 공유 설정 파일을 두지 않는 저장소라 env 시험으로 환경을 확인하고, 테스트 계획 5절이 이 증분 인수 시험 작성 task 에 맡긴 옛 미룬 AC 시험 걷기와 「값을 넓히는 task 가 같은 커밋에서」 고치라고 한 앞 에픽 인수 시험 기대값은 QA 소유 경로라 이 task 로 모았다(sdlc-plan 처리 절차 4, 시험 고치는 QA task 를 앞에 둔다).
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3, `--restricted` 라 링크 대상도 열 수 없다). ADR-0041 7절이 「`settings/local-gates.json` 의 `gates` 다섯 명령과 CIC-0001 명령이 순서·글자가 같다」 고 적었고 모든 task V 의 CIC-0001 명령은 그 다섯 줄이다. task V 가 쓰는 명령 접두는 `corepack pnpm test`·`corepack pnpm install`·`corepack pnpm typecheck`·`corepack pnpm --filter @crossfate/web lint`·`corepack pnpm build`·`git diff --stat`·`git diff --name-only`·`gh pr list`·`rg`·`bash ~/.ai-config/scripts/ultra/gate_verify.sh`·`python3 ~/.ai-config/scripts/sdlc/ui_lint.py`·`python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 앞 lite 에픽(omikuji-draw·ad-open-global)과 같고 `git diff --name-only` 만 새로 쓴다. TASK-1 의 미리보기 스크립트(`corepack pnpm --filter @crossfate/web omikuji:previews`)는 V 가 아니라 범위의 명령이다. 정본 allowlist 가 이 접두나 `rg` 를 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보이고 워커는 그 V 를 Grep 도구로 대신 보거나 막힌 명령을 적는다. 테스트 계획의 TC 는 에뮬레이터·로컬 서버·특별한 빌드를 요구하지 않아(D1 은 `sqliteD1()` 메모리 SQLite, 광고·SSV·GA4·오디오는 대역, 미리보기 PNG 는 커밋된 파일) `tc_runners` 의 `wrap`·`prepare` 를 새로 둘 일이 없다.
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크)는 두지 않았다. release.json `target` 이 `none` 이라 해당 없다(`plan-infra-08`). 동의 배너·`trackEvent` 는 epic-20261102(ADR-0024)가, 검색 노출 파일은 seo-geo-aeo(ADR-0009)가 운영에 두었고 공유 페이지는 등록표·사이트맵 밖이다(PRD 5절). 이벤트 TC(`observes`)는 진입 웨이브 TASK-0d 가 쓴다(`plan-qa-06`).
- 렌더 스냅숏: 이 에픽 테스트 계획에 골든이 없고(4절) 바뀌는 화면(결과 화면)은 앞 에픽에서 스냅숏을 뽑은 적이 없어(앞 증분에서 미뤘다) 다시 뽑을 앞 에픽 스냅숏이 없다.
- S4a 가 Source 에서 본 것 가운데 ADR 가정과 다른 것: `verses.ts` 는 점검기를 타입으로만 import 해 번들 경계는 이미 풀린 꼴이다. `loadResultView`·결과 라우트·결과 컴포넌트·`share-image.ts` 는 모두 스텁이다. ad-open-global 은 main 에 머지됐다(불태우기가 기대는 코드가 있다). 다음 이관 번호는 `0012`·`0013` 이다. `events.ts` 에 뽑기 이벤트가 하나도 없다. `apps/web/public/omikuji/` 가 없다. 나머지는 `context/TASK-0a.md` 5절.
- 사람 대기:
  - 자산: 수묵화 일곱 장(`apps/web/public/omikuji/ink/<grade>.webp` 와 미리보기 PNG 원본), 붓글씨·제목 글꼴(OFL), 소리 둘(`sound/shake.mp3`·`open.mp3`), 재 그림 둘(`burn/ashes.webp`·`char-mask.webp`)이 S4a 때 Source 에 없다. 워커는 그림·소리를 지어내지 않는다. 소리가 없으면 TASK-2, 재 그림이 없으면 TASK-3 이 `needs_human` 으로 멈춘다. 수묵화가 없으면 TASK-1 은 수묵화 자리를 빈 화선지로 둔 미리보기를 그리고 TASK-2 는 경로만 쓴다. TASK-0m 이 열리기 전에 사람이 자산을 epic root 에 커밋하면 멈춤이 없다. 수묵화가 늦게 오면 사람이 `omikuji:previews` 를 다시 돌려 커밋한다.
  - 개발 의존 `satori`·`@resvg/resvg-js` 추가가 무인 권한에서 막히면 TASK-1 이 `needs_human` 으로 멈춘다. 사람이 `corepack pnpm --filter @crossfate/web add -D satori @resvg/resvg-js` 를 돌려 epic root 에 커밋하면 이어진다.
  - device_manual TC 둘(021·022)의 S5 서명. HTTPS 미리보기 배포나 로컬 운영 빌드에서 iPhone·Android 각 한 대로 보고, 022 는 카카오 스크랩 서버가 읽을 수 있는 공개 주소가 필요하다. TC-023 은 운영 배포 뒤 서명이다.
  - 운영 배포: ADR-0041 2.11 체크리스트로 운영자가 한다(S6 는 열리지 않는다). 배포 전 기준선(GA4 지난 28일), 운영 D1 이관 0012(불태우기가 들어 있으면 0013) 적용과 `count(*)`, 처리방침 `updatedAt` 을 실제 배포일 KST 로 맞추기, GA4 사용자 정의 측정기준 `grade`·`draw_index`·`input`·`visit`·`method` 와 주요 이벤트 `omikuji_draw`, 배포 뒤 사이트맵 다시 내기와 판정 기간 중 (가)~(바)가 사람 몫이다. 체크리스트 파일(`deploy-checklist.md`)을 만드는 task 는 두지 않았다(TC·AC 가 없고 앞 lite 에픽 선례와 같다). 이 배포가 앞 증분(ADR-0035 2.11) 배포를 겸한다.
- 상류 확인 요청:
  1. (PO) ADR-0041 N절과 테스트 계획은 「TASK-0a 가 ADR N절에 적는다」 고 했지만 S4b 는 Product 를 쓰지 못한다. TASK-0a 의 확인 기록은 `impl/TASK-0a.md` 와 PR 본문에 남는다. ADR N절로 옮기는 일은 PO·사람 몫이다.
  2. (QA, 테스트 계획 N절 확인 요청 여섯의 답) `context/TASK-0d.md` 4절에 적었다. 1·2 는 TASK-0a 기록을 따르고 3·4·5 는 Source 와 TASK-2 범위로 답했으며 6 은 옮기지 않는다(메모리 불태우기 저장소가 TASK-0a 에 있다).
  3. (QA) 테스트 계획 1절 「드라이버 넣기」 의 「TC-011 만 실제 `gptRewardedAdDriver` 를 쓴다」 는 TC-010 의 오기로 보인다. TC 본문(TC-010 이 실제 드라이버, TC-011 은 `fakeRewardedAdDriver`)을 따르게 `context/TASK-3.md` 에 적었다. 테스트 계획 글을 고칠지는 QA 몫이다.
  4. (엔지니어·S3) release.json 의 `adr` 칸이 `ADR-9001` 이다. ADR 번호가 `0041` 로 붙었으니 S3 산출물에서 맞출 일이다(ADR-0041 N절 마지막 불릿). `target: none` 이라 S4 판정에는 영향이 없다.
- 남은 위험:
  - TASK-2 는 자동 TC 여덟을 가진다. 한 워커 세션(3600초 상한)에 끝나지 않으면 needs_human 으로 멈추고 뽑기 화면과 결과 화면을 두 PR 로 나누는 재계획을 한다(lite 묶음 상한이 다섯이라 새 task 자리가 없다).
  - TASK-0d 머지부터 TASK-1 머지까지 앞 에픽 인수 시험의 이벤트 값 표·처리방침 판 목록 단언이 CIC-0002 에서 red 다(비필수).
  - 문구 풀 서른다섯 편 남짓을 워커가 짓는다. 흉 금지 표현·해요체는 시험이 막지만 글의 질은 S5 화면 확인과 사람이 본다.
  - 운영에서 GPT 웹 보상형 `custom_data`·SSV 서명 꼴이 ad-open-global 가정과 다르면 대역 시험은 green 이어도 운영에서 재가 되지 않는다. 광고 모드 스위치를 켜기 전 운영 점검(ADR-0037 2.11)이 함께 확인한다. 그 전까지 결제 모드라 불태우기는 보이지 않는다.
  - 이관 번호 `0012`·`0013` 이 다른 에픽과 겹치면 머지 때 다시 매긴다(ADR-0041 Risks).
