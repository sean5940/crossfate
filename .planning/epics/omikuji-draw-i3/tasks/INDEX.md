<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-18
last-reviewed: 2026-11-18
status: active
epic-key: omikuji-draw-i3
input-docs:
  - .planning/epics/omikuji-draw-i3/brief.md
related:
  - .planning/epics/omikuji-draw-i3/context/TASK-0a.md
  - .planning/epics/omikuji-draw-i3/context/TASK-0d.md
  - .planning/epics/omikuji-draw-i3/context/TASK-1.md
  - .planning/epics/omikuji-draw-i3/context/TASK-2.md
  - .planning/epics/omikuji-draw-i3/context/TASK-3.md
supersedes: null
superseded-by: null
---

# omikuji-draw-i3 — Task Index

## 1. 개요

흔들어 뽑는 운세의 세 번째 증분이다(lite 경로, ADR-0028). 앞 두 증분이 기한에 미룬 새로고침 고정·결과 화면·저장과 공유·이벤트를 끝내 뽑기를 처음 운영에 낼 수 있게 한다. 불태우기는 범위에서 빠져 그 코드를 걷고, 기록에 없는 결과는 404 찾을 수 없음 화면으로, 클립보드가 막히면 링크 상자 안 직접 복사 칸으로 받는다. 소리·진동 켜기(should)가 맨 뒤다(ADR-0042, UXDR-0034). 배포·이관 적용은 운영자가 체크리스트로 한다(release.json `target: none`).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0042 결정 문장·2.1·2.2·2.8·2.9, 6절 시그니처 전문, 7절 CI 체크, 심볼별 task 배정, S4a 가 본 Source 값과 확인 항목), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 머리말·1·4·5절, 옛 인수 시험 배치, N절 확인 요청의 답), [context/TASK-1.md](../context/TASK-1.md)(ADR 2.6·2.7, 걷을 목록, TC-004·008·011·012·013·014·017), [context/TASK-2.md](../context/TASK-2.md)(ADR 2.3·2.4, TC-001·002·003·005·009), [context/TASK-3.md](../context/TASK-3.md)(ADR 2.5, TC-006·007·010·015·016·018)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync omikuji-draw-i3     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify omikuji-draw-i3   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0042 6절의 새 심볼을 스텁으로 두고 여러 task 가 함께 쓰는 값(공유 주소 검색어·공유 ID 충돌 재시도·`loadResultView`·i3 Key·새 문구 다섯·소리 상수·시험 세계)은 실제로 채우며, 뽑기 화면에 소리 자리를 미리 놓고 main 합치기와 ADR N절 확인 항목을 Source 에서 확인해 적는다 | todo | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 테스트 계획의 자동 TC 열여섯을 인수 테스트로 쓰고 시험 환경을 확인하는 env 시험을 두며, 앞 증분이 미룬 AC 와 불태우기의 옛 인수 시험을 걷고 남기는 시험에서 불태우기 줄을 빼며 ad-open-global TC-009 기대값을 되돌린다 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·공용 값·인수 테스트·옛 인수 시험 정리)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 뽑기 계보에서 불태우기 코드·문구·이벤트 값·재 상태 갈래를 걷어 뽑기·결과·공유 모듈이 광고 코드를 import 하지 않게 하고, 소리·진동 켜기(토글·재생·진동·합성한 WAV 둘)를 채운다 | todo | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 결과 화면 본문(화선지 판·풀이·오늘 해 볼 일·다시 뽑기·본편 길)과 그 라우트·404 찾을 수 없음 화면을 만들고, 뽑기 화면의 기다림·실패·다시 시도 Key 를 옮기며 재시도로 받은 결과에도 `omikuji_draw` 가 한 번 나가게 한다 | todo | TASK-0m | 5 |
| [TASK-3](./TASK-3.md) | 결과 화면의 이미지 저장(캔버스 1080×1350)과 링크 상자(공유 주소 복사·시스템 공유·클립보드가 막혔을 때의 직접 복사 칸)를 채우고 저장·공유 이벤트를 보내며, 처리방침 지금 판과 이전 판에 지운 문장이 없는지 마지막 epic root 에서 확인한다 | todo | TASK-2 | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·공용 값·공유 ID 충돌 재시도·loadResultView·뽑기 화면 소리 자리·확인 기록)
  ↓
TASK-0d (TC 001~016 인수 테스트, env 시험, 옛 인수 시험 정리, ad-open-global TC-009 되돌리기)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (불태우기 걷기·광고 경계·이벤트 값 표·소리와 진동)  ‖  TASK-2 (결과 화면 본문·라우트·404·뽑기 화면 Key·재시도 뒤 omikuji_draw)
                                                              ↓
                                                            TASK-3 (이미지 저장·링크 상자·직접 복사·저장과 공유 이벤트·처리방침 확인)
```

- TASK-0m 다음 줄에 둘이 나란히 선다. TASK-0m 뒤 사슬은 둘이다(TASK-0m → TASK-2 → TASK-3). TASK-3 은 TASK-2 가 만든 결과 화면 요소를 import 해야 서므로 기댄다. TASK-1 에는 기대지 않는다.
- 같은 파일을 TASK-1·2 가 함께 고치지 않게 나눴다. `components/omikuji/` 는 TASK-1: `SoundToggle.tsx`·`sound.ts`·`copy.ts`·`OmikujiShared.tsx`·불태우기 파일 지우기, TASK-2: `OmikujiResult.tsx`·`OmikujiResultNotFound.tsx`·`OmikujiSajuCta.tsx`·`OmikujiDrawTracker.tsx`·`OmikujiDrawPanel.tsx`, TASK-3: `OmikujiSaveButton.tsx`·`OmikujiShareBox.tsx`·`share-image.ts`·`share-image-context.tsx`·`share-actions.ts`. `server/omikuji/**`·`lib/analytics/events.ts`·`test-support/omikuji.ts`·`public/omikuji/**`·`package.json` 은 TASK-1 만, 결과 라우트는 TASK-2 만(TASK-3 은 `shareUrl` 한 줄이 다를 때만), `i18n/legal/KR.ko.json` 은 TASK-3 만 고친다. 비인수 시험 `omikuji-i3.test.ts` 는 TASK-0a 가 만들고 TASK-1 이 `it` 둘을 더한다.
- 뽑기 화면 파일(`OmikujiDrawPanel.tsx`)은 TASK-0a 가 소리 자리를 놓고 TASK-2 만 고친다. TASK-1 은 그 파일을 고치지 않고 `SoundToggle.tsx`·`sound.ts` 를 채워 소리를 켠다.
- 소리·진동(REQ-005)만 should 다. TASK-1 이 소리 몫에서 막히면 재계획으로 소리 몫을 따로 떼어 `dropped` 로 두고 AC-005 를 미룸 기록으로 뺀다. must AC 다섯(001·002·003·004·006)은 TASK-1 의 걷기 몫과 TASK-2·3 으로 덮인다.

### TC 와 파일 배치

TASK-0d(QA)가 자동 TC 열여섯을 모두 쓴다(N절 「lite 에서 바꾼 것」). 모든 파일은 `test/acceptance/omikuji-draw-i3/` 아래다. 파일 머리 공통 단언은 그 파일의 TC 를 가진 task 와 TASK-0a 가 채우는 값만 견준다.

| task | tested-by TC | oracle | 파일(작성 task) | 파일 머리 공통 단언 |
|---|---|---|---|---|
| TASK-1 | 004(baseline green)·008·012(baseline green) | integration | `task1-server.test.ts`(0d) | `SHARE_ID_MAX_ATTEMPTS`·`OMIKUJI_SHARE_QUERY`(TASK-0a) |
| TASK-1 | 011·013(둘 다 baseline green) | widget | `task1-events.test.tsx`(0d) | `ANALYTICS_EVENT_PARAMS` 뽑기 이벤트(앞 증분) |
| TASK-1 | 014 | widget | `task1-sound.test.tsx`(0d) | `SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`·`OMIKUJI_DRAW_COPY_KO.soundToggle`(TASK-0a·앞 증분) |
| TASK-1 | 017 | device_manual | 없음(S5 서명) | - |
| TASK-2 | 001·005 | integration | `task2-result-server.test.ts`(0d) | `REQUEST_KEY_PATTERN`·찾을 수 없음 문구 셋(TASK-0a) |
| TASK-2 | 003 | widget | `task2-result.test.tsx`(0d) | `OMIKUJI_RESULT_COPY_KO.inkAlt`·`.sajuCta`(앞 증분) |
| TASK-2 | 002·009 | widget | `task2-draw-panel.test.tsx`(0d) | `OMIKUJI_DRAW_COPY_KO` 기다림·실패 문구·`ANALYTICS_EVENT_PARAMS.omikuji_draw`(앞 증분) |
| TASK-3 | 006·007 | widget | `task3-share.test.tsx`(0d) | 저장·공유 문구와 직접 복사 문구 둘(TASK-0a·앞 증분) |
| TASK-3 | 010 | widget | `task3-events.test.tsx`(0d) | `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 의 뽑기 이벤트(앞 증분) |
| TASK-3 | 015·016(둘 다 baseline green) | integration | `task3-legal.test.ts`(0d) | `legalEditionHref`(앞 증분) |
| TASK-3 | 018 | device_manual | 없음(S5 서명) | - |
| (env) | 없음 | - | `env.test.ts`·`env.test.tsx`(0d) | 없음 |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-omikuji-draw-i3-001(새로고침·재시도·실패), UX-omikuji-draw-i3-01 의 기다림·실패 | TASK-2(TC-001·002) |
| REQ-omikuji-draw-i3-002(결과 화면·흉 위로 풀이·찾을 수 없음), UX-omikuji-draw-i3-02 | TASK-2(TC-003·005), 문구 풀과 광고 경계는 TASK-1(TC-004, 비인수 `omikuji modules avoid ad code`) |
| REQ-omikuji-draw-i3-003(저장·링크 공유·직접 복사) | TASK-3(TC-006·007·018), 공유 ID 와 view 키는 TASK-1(TC-008) |
| REQ-omikuji-draw-i3-004(이벤트) | TASK-2(TC-009), TASK-3(TC-010), TASK-1(TC-011·012·013) |
| REQ-omikuji-draw-i3-005(소리·진동, should), UX-omikuji-draw-i3-01 의 소리·진동 켜기 | TASK-1(TC-014·017) |
| REQ-omikuji-draw-i3-006(처리방침 판) | TASK-3(TC-015·016) |
| UX-omikuji-draw-i3-03(공유 페이지, 재 상태 갈래 걷기) | TASK-1(TC-008 (6)·011) |
| AC-omikuji-draw-i3-001~006 | 위 TC 가 `verifies` 로 잇는 task V. must AC 다섯(001·002·003·004·006)이 모두 task V 에 있다 |
| EVT-omikuji-draw-i3-01~08(`observes`) | TC-009·010·012(01), 010(02·03·05·06), 010·011(04), 013(07·08). 작성은 진입 웨이브 TASK-0d |

테스트 계획의 TC 열여덟(001~018)이 모두 어느 task 의 V 에 있다. 자동 TC 열여섯은 모두 TASK-0d 의 `authors` 에만 들고, device_manual 둘(017·018)은 `authors` 없이 TASK-1·3 의 `tested-by` 에서 서명을 기다린다. `baseline: green` 은 TC-004·011·012·013·015·016 여섯이다. PRD REQ 여섯은 모두 scope in 이고 각각 구현 task 의 `implements` 에 있다. 화면 명세 셋도 구현 task 의 `implements` 에 있다. PRD 에 NFR 이 없다. PRD 6절(영어판 뽑기, 흉 불태우기, 흉 글 끝맺음 다양화)을 구현하는 task 는 없다.

## N. Notes

- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. questions.md 의 질문은 Q-omikuji-draw-i3-01(`[S0]`, 선조치로 닫힘) 하나다. (가) main 합치기는 TASK-0a 가 확인하고 TC-016 이 본다. (나)(다)는 운영자 배포 절차다(아래 사람 대기). `[S3]` 질문은 없다.
- lite 에서 바꾼 것:
  - TASK-0b 를 두지 않는 것은 lite 그대로다. 단 lite 는 TASK-0a(엔지니어)가 인수 테스트를 쓰게 하는데, 이 저장소의 인수 시험 경로는 Product `pipeline.yaml` `owns.qa.source` 에 들어 엔지니어 PR 이 쓰면 `foreign_owned` 다(omikuji-draw·omikuji-draw-i2·ad-open-global 선례). 그래서 진입 웨이브의 QA task TASK-0d(deps 0a)가 `authors` 로 자동 TC 열여섯을 가진다(`plan-qa-03`). 스물을 넘지 않아 TASK-0p 로 나누지 않는다.
  - 구현 task 가 셋이다(lite 기준은 1~2). 앞 증분은 뽑기 화면·결과 화면·저장·공유·이벤트를 한 task 에 묶어 기한에 끝내지 못했다. 결과 화면 본문(TASK-2)과 저장·공유(TASK-3)를 나누고 지우는 일(TASK-1)을 나란히 두었다. 게이트를 뺀 묶음은 다섯(0a·0d·1·2·3)이라 lite 게이트 상한 안이다.
- TASK-0a 의 V 에 「인수 테스트를 CI 필수 체크에서 빼는 명령」 을 둔 자리(`plan-infra-07`): 필수 체크 CIC-0001 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 인수 테스트를 뺀다(ADR-0042 7절). vitest 꼴이 ADR-0009 의 `--exclude-tags acceptance` 와 같은 뜻이다. TASK-0a V1 이 그 다섯 명령이 green 인지 본다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001(다섯 명령)·CIC-0002(JSON 리포터와 `ultra-acceptance-report` 업로드)가 이미 있고 ADR-0042 7절은 새 job·새 CIC 를 두지 않는다(main 에 리포트 단계가 있으면 workflow 를 바꾸지 않는다).
- TASK-0d 를 만든 까닭: 테스트 계획이 integration 층을 TC 일곱(001·004·005·008·012·015·016)에 배정했다(`plan-qa-05`). 공유 설정 파일을 두지 않는 저장소라 env 시험으로 환경을 확인하고, 테스트 계획 5절이 이 증분 인수 시험 작성 task 에 맡긴 옛 시험 걷기와 ADR 2.1 (라)의 ad-open-global TC-009 되돌리기는 QA 소유 경로라 이 task 로 모았다(sdlc-plan 처리 절차 4, 시험을 고치는 QA task 를 앞에 둔다).
- ADR-0042 가 TASK-0a 에 맡긴 일 가운데 옮긴 것: (1) main 합치기는 무인 워커가 머지를 할 수 없어 TASK-0a 는 합칠 커밋이 남았는지만 확인한다(S4a 가 본 에픽 브랜치는 main 의 머지 커밋 위에서 갈라졌고 처리방침 글에 「만 14세」 가 없다). 남았으면 사람이 합친다. (2) ad-open-global TC-009 되돌리기는 QA 소유 경로라 TASK-0d 로 옮겼다. (3) 불태우기 걷기는 앞 증분 인수 시험이 그 심볼을 써서 TASK-0d 뒤의 TASK-1 로 두었다.
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 이 세션이 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3, `--restricted` 라 링크 대상도 열 수 없다). ADR-0042 7절이 「`settings/local-gates.json` 의 `gates` 다섯 명령과 CIC-0001 명령이 순서·글자가 같다」 고 적었고 모든 task V 의 CIC-0001 명령은 그 다섯 줄이다. task V 가 쓰는 명령 접두는 `corepack pnpm test`·`corepack pnpm typecheck`·`git diff --stat`·`git log`·`gh pr list`·`rg`·`bash ~/.ai-config/scripts/ultra/gate_verify.sh`·`python3 ~/.ai-config/scripts/sdlc/ui_lint.py`·`python3 ~/.ai-config/scripts/ultra/web_shot.py` 로 앞 증분과 같다. TASK-1 의 소리 합성 스크립트(`corepack pnpm --filter @crossfate/web omikuji:sounds`)는 V 가 아니라 범위의 명령이다. 정본 allowlist 가 이 접두나 `rg` 를 받지 않으면 단계 루프 게이트 `ultra_config_check` 의 WARNING 으로 보이고 워커는 그 V 를 Grep 도구로 대신 보거나 막힌 명령을 적는다. 테스트 계획의 TC 는 에뮬레이터·로컬 서버·특별한 빌드를 요구하지 않아(D1 은 `sqliteD1()`, 광고 모드·GA4·오디오·클립보드는 대역) `tc_runners` 의 `wrap`·`prepare` 를 새로 둘 일이 없다. 새 외부 도구가 없어 등록부(integrations.md)에서 옮길 절차도 없다(Cloudflare Workers·D1 은 기존 그대로이고 이관을 더하지 않는다).
- 웹 venture 기본 task(SEO 파일·지표 동의 배너·바닥 법적 링크)는 두지 않았다. release.json `target` 이 `none` 이라 해당 없다(`plan-infra-08`). 동의 배너·`trackEvent` 는 epic-20261102(ADR-0024)가, 검색 노출 파일은 seo-geo-aeo(ADR-0009)가 운영에 두었다. 이벤트 TC(`observes`)는 진입 웨이브 TASK-0d 가 쓴다(`plan-qa-06`).
- 렌더 스냅숏: 이 에픽 테스트 계획에 골든이 없고(4절) 바뀌는 화면은 앞 에픽에서 스냅숏을 뽑은 적이 없다. 미리보기 그림은 `burned.png` 한 장을 지울 뿐 다시 그리지 않는다.
- S4a 가 Source 에서 본 것 가운데 ADR 가정과 다르거나 확인된 것(자세한 값은 `context/TASK-0a.md` 5절): 불태우기는 스텁과 메모리 저장소·문구·이벤트 값·재 상태 공유 페이지까지만 머지됐고 D1·파일 저장소와 API 는 스텁이다. 불태우기 이관(`0013`)과 SSV `burn-` 갈래는 머지본에 없다. `ensureShareId`(D1)는 오류 글로 충돌을 가른다. 결과 라우트는 `redirect` 가 아니라 `notFound()` 를 내는 스텁이고 `loadResultView`·결과 컴포넌트·`share-image.ts` 함수·`sound.ts` 함수·`SoundToggle` 이 모두 스텁이다. `apps/web/public/omikuji/` 에는 미리보기 그림(`og/v1/`)만 있고 수묵화(`ink/`)와 소리(`sound/`)가 없다. 문구 칸 이름은 테스트 계획이 쓴 이름과 같다. CI workflow 의 `pull_request` 는 브랜치 필터가 없어 ADR 7절의 「epic 브랜치 PR 에서 돈다」 는 전제가 선다.
- 사람 대기:
  - 자산: 수묵화 일곱 장(`apps/web/public/omikuji/ink/<grade>.webp`)이 S4a 때 Source 에 없다. 워커는 그림을 지어내지 않고 경로만 쓴다(TASK-2·3). 운영에 내기 전에 사람이 epic root 에 커밋해야 결과 화면과 저장 이미지에 그림이 보인다. 미리보기 그림이 수묵화 없이 그려졌다면 `omikuji:previews` 를 다시 돌려 커밋한다.
  - main 합치기: TASK-0a 가 합칠 커밋이 남았다고 적고 멈추면 사람이 `epic/omikuji-draw-i3` 에 `origin/main` 을 합치고 `KR.ko.json` 이 겹치면 ADR 2.8 규칙대로 푼다.
  - 소리 합성 명령이 무인 권한에서 막히면 TASK-1 이 `needs_human` 으로 멈춘다. 사람이 `corepack pnpm --filter @crossfate/web omikuji:sounds` 를 돌려 두 WAV 를 커밋하면 이어진다.
  - device_manual TC 둘(017·018)의 S5 서명. HTTPS 미리보기 배포나 로컬 운영 빌드에서 iPhone·Android 각 한 대로 보고, 018 은 카카오톡 앱이 필요하다. 이 서명이 ADR 2.10 배포 전 3 을 겸한다.
  - 운영 배포: ADR-0042 2.10 체크리스트로 운영자가 한다(S6 는 열리지 않는다). 배포 전 기준선(GA4 지난 28일), 시행일 2026-11-25 00:00 KST 이후 배포와 새 판 문구 읽기, 운영 D1 에 뽑기 표 이관 둘(`0010_omikuji_draws.sql`·`0012_omikuji_draw_shares.sql`)을 코드보다 먼저 적용, GA4 사용자 정의 측정기준과 주요 이벤트, 배포 뒤 확인과 판정 기간 중 (가)~(마)가 사람 몫이다. 체크리스트 파일(`deploy-checklist.md`)을 만드는 task 는 두지 않았다(TC·AC 가 없고 앞 lite 에픽 선례와 같다).
- 상류 확인 요청:
  1. (PO) ADR-0042 N절과 테스트 계획은 「TASK-0a 가 ADR N절에 적는다」 고 했지만 S4b 는 Product 를 쓰지 못한다. TASK-0a 의 확인 기록은 `impl/TASK-0a.md` 와 PR 본문에 남는다. ADR N절로 옮기는 일은 PO·사람 몫이다.
  2. (QA, 테스트 계획 N절 확인 요청 여덟의 답) `context/TASK-0d.md` 4절에 적었다. 5·8 은 S4a 가 Source 에서 확인했고 2·6 은 구현 task 범위로 답했으며 1·3·4·7 은 TASK-0a 기록을 따른다.
  3. (엔지니어·S3) release.json 의 `adr` 칸이 `ADR-9001` 이다. ADR 번호가 `0042` 로 붙었으니 S3 산출물에서 맞출 일이다(ADR-0042 N절). `target: none` 이라 S4 판정에는 영향이 없다.
  4. (엔지니어·S3) ADR-0042 2.2 의 걷을 목록 가운데 `handleSsvCallback` 의 `burn-` 갈래·`AdUnlockDeps.omikujiBurns`·`public/omikuji/burn/**`·불태우기 이관은 머지본에 없어 걷을 것이 없다. ADR 7절은 CIC-0002 업로드 단계의 `if-no-files-found` 를 `warn` 으로 적었는데 Source 는 `ignore` 다(동작 차이는 경고 줄 하나라 workflow 를 바꾸지 않는다).
- 남은 위험:
  - TASK-0d 머지부터 TASK-1 머지까지 ad-open-global TC-009 가 CIC-0002 에서 red 다(비필수). TASK-1 이 `surface` 키를 걷으면 green 이 된다.
  - TASK-1 은 must(걷기)와 should(소리)를 함께 가진다. 소리에서 막히면 3절대로 재계획한다.
  - TASK-0a 가 뽑기 화면에 놓은 소리 자리가 TC-014 의 차례(요청 전 `shake`, 응답 뒤 `router.replace` 앞 `open`)와 다르면 TASK-1 이 `spec_gap` 으로 멈춘다. TASK-0a 는 `context/TASK-1.md` 의 ADR 2.7 원문대로 자리를 놓는다.
  - 대역 시험은 실제 브라우저의 캔버스 글꼴·iOS 공유 시트·인앱 브라우저 클립보드를 보지 못한다. TC-017·018 서명이 본다.
