<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-25
last-reviewed: 2026-11-25
status: active
epic-key: epic-20261122
input-docs:
  - .planning/epics/epic-20261122/brief.md
related: []
supersedes: null
superseded-by: null
---

# epic-20261122 — Task Index

## 1. 개요

유형 그림을 예전 일러스트로 되돌리는 에픽(lite 경로)의 구현 계획이다. 승인된 PRD(REQ-epic-20261122-001~007)와 ADR-0051·UXDR-0044 를 진입 웨이브 셋(TASK-0a·0d·0m)과 구현 task 둘(TASK-1·2), 골든을 다시 뽑는 QA task 하나(TASK-3)로 나눈다. 옛 커밋 `e7968547^` 의 webp·jpg 64장을 바이트 그대로 되살려 화면 셋은 webp, 공유 이미지 둘은 jpg 로 싣고 둘레에 라일락 띠를 두른다. 새 화면·새 이벤트·새 외부 도구·새 의존성이 없다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261122     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261122   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | 인터페이스 스텁과 시험 진입점 | todo | _N/A_ | 7 |
| [TASK-0d](./TASK-0d.md) | 인수 테스트와 되돌리기 전 골든 (QA) | todo | TASK-0a | 8 |
| [TASK-0m](./TASK-0m.md) | 머지 게이트 | todo | TASK-0a, TASK-0d | 1 |
| [TASK-1](./TASK-1.md) | 예전 일러스트 64장 되살리기·그림 판 값·공유 이미지 | todo | TASK-0m | 7 |
| [TASK-2](./TASK-2.md) | 세 화면의 유형 그림·라일락 띠·새 Key | todo | TASK-0m, TASK-1 | 7 |
| [TASK-3](./TASK-3.md) | 앞 에픽 골든 HTML 을 예전 일러스트 기준으로 다시 뽑기 (QA) | todo | TASK-0m, TASK-2 | 5 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1
  ↓
TASK-2
  ↓
TASK-3
```

## N. Notes

- lite 경로에서 갈라 쓴 것: lite 는 TASK-0a 가 스텁과 인수 테스트를 함께 쓰지만 이 저장소는 `test/acceptance/`·`integration_test/acceptance/` 가 QA 소유(Product `pipeline.yaml` `owns.qa.source`)라 엔지니어 PR 이 쓰면 `foreign_owned` 로 막힌다(앞 에픽들의 S4a `task_path_foreign` 지적과 같은 사정). 그래서 TASK-0a(engineer)는 스텁과 시험 진입점(`apps/web/test-support/type-art.ts`)을, TASK-0d(qa)가 인수 테스트·골든·앞 에픽 시험 맞춤을 맡고 `authors` 로 자동 TC 열둘을 가진다. TASK-0b 는 만들지 않았다. 테스트 계획이 integration 층을 TC 일곱에 배정해 TASK-0d 의 존재 조건(`plan-qa-05`)도 맞는다. 자동 TC 가 스물을 넘지 않아 TASK-0p 로 나누지 않았다. 게이트 task 를 뺀 묶음은 다섯(0a·0d·1·2·3)이다.
- TASK-0c 없음: 대상 저장소에 `.github/workflows/ci.yml`(CIC-0001·CIC-0002)이 이미 있고 ADR-0051 7절이 새 job 을 두지 않는다. 인수 테스트를 CI 필수 체크와 로컬 게이트에서 빼는 명령은 `corepack pnpm test --exclude '**/acceptance/**'` 이고 TASK-0a V2·TASK-0d V2 가 그 명령을 가리킨다(이 저장소는 vitest 라 `--exclude-tags acceptance` 대신 이 꼴을 쓴다).
- `ultra.config.json`: 작업 디렉터리 루트에 Source 루트 정본으로 이어진 심볼릭 링크로 이미 있어 이 세션이 쓰지도 고치지도 않았다. 링크 대상이 작업 디렉터리 밖이라 내용을 읽지 못했고 입력 사본에 `settings/local-gates.json` 도 없어 `gates`·`allowlist` 를 직접 대조하지 못했다. ADR-0051 7절은 `gates` 다섯 명령이 CIC-0001 과 순서·글자가 같다고 적었다.
- 열린 점(사람 확인, 허용 목록): TASK-1 은 `git checkout e7968547^ -- 'apps/web/public/types/*.webp' 'apps/web/public/types/*.jpg'` 와 `git rm 'apps/web/public/types/*.svg'` 로만 파일을 되살린다(ADR-0051 2.1: 내려받기·다시 인코딩 금지). TASK-0d 는 되돌리기 전 커밋의 checkout 을 `git worktree add` 로 만들어 골든을 뽑는다. 템플릿 허용 목록에는 `git rm`·`git worktree` 는 있고 `git checkout <rev> -- <경로>` 꼴은 없다. Source 정본 `ultra.config.json` 의 `allowlist` 가 이 명령을 받지 않으면 `Bash(git checkout e7968547^ --:*)` 를 더한다. 더하지 않으면 TASK-1 이 `needs_human` 으로 멈춘다.
- 엔지니어 구현 task 가 둘로 이어진 사슬이다(TASK-0m → 1 → 2). lite 는 구현 task 를 1~2개로 묶는다. TASK-2 의 화면 주소는 TASK-1 이 되살린 webp 파일·`ART_VERSION`·채운 주소 함수를 import 해야 서고(TC-001 이 주소마다 파일 바이트를 읽는다) TC-008 은 두 task 가 고친 파일을 함께 본다. 그래서 나란히 둘 수 없다. 그 뒤에 QA task TASK-3 이 하나 더 이어져 TASK-0m 뒤 사슬이 셋이다(1 → 2 → 3). 골든은 화면이 바뀐 뒤에만 다시 뽑을 수 있고 QA 소유 경로라 엔지니어 task 에 합칠 수 없어서다. TASK-3 은 갱신 명령과 묶음 재실행뿐인 짧은 task 다.
- TC 배정(구현 task 하나로 그 TC 가 green 이 되게, 테스트 계획 N절 「TC 가 기대는 task 의 경계」): `authors` 는 열둘 모두 TASK-0d. `tested-by` 는 TASK-1(TC-002·003·004: 파일·스크립트·공유 이미지, 화면을 렌더하지 않는다), TASK-2(TC-001·005·008 과 보존 TC-006·007·010·011·012), TASK-3(TC-009: 묶음 전체 실패 0건과 평면 그림 주소 0건). `baseline: green` 다섯(006·007·010·011·012)은 처음부터 green 이고 TASK-2 가 화면을 고친 뒤에도 green 인지 본다. device_manual TC 가 없어 사람 서명 대기가 없다.
- 렌더 스냅숏(반복 2 에서 바꿨다): 그림 주소가 든 앞 에픽 골든 HTML(`test/acceptance/fortune-calendar/__golden__/` 결과·궁합 19개, `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`·`private-match.ko.html`)은 QA task TASK-3 이 TASK-2 뒤에 한 번에 다시 뽑는다. 반복 1 은 화면을 고치는 엔지니어 task(TASK-2)가 자기 PR 에서 다시 뽑게 했지만(`owns.qa.snapshots`, ADR-0054) S4a 게이트 `task_owns_check` 가 두 경로를 `task_path_foreign`(qa 소유, `owns.qa.source`)으로 막았다. 그래서 골든 다시 뽑기와 REQ-epic-20261122-006·TC-009 를 TASK-3 으로 옮기고 TASK-2 는 `test/`·`integration_test/` 를 쓰지 않게 했다. 화면 셋의 그림 변경은 TASK-2 한 task 에 묶여 있어 같은 스냅숏을 여러 번 다시 뽑지 않는다. TASK-2 머지 뒤 TASK-3 머지 전까지 인수 job(CIC-0002, 비필수)은 그 골든들로 red 다.
- 열린 점(사람 확인, 허용 목록): TASK-3 은 `corepack pnpm test test/acceptance/fortune-calendar test/acceptance/seo-geo-aeo -u` 꼴로 골든을 다시 뽑는다. Source 정본 `ultra.config.json` 의 `allowlist` 가 `corepack pnpm test` 접두를 받으면 그대로 돈다. 받지 않으면 TASK-3 이 `needs_human` 으로 멈춘다.
- 앞 에픽 시험 본문 맞춤은 진입 웨이브의 TASK-0d 가 먼저 한다(`task3-pastel.test.ts` 의 TC-epic-20261104-036·037, `regression-after.ts`). 옛 모듈(`type-emblems`) import 를 먼저 걷어야 TASK-1 이 그 모듈을 지워도 시험 파일이 컴파일된다. 그 TC 들은 앞 에픽의 것이라 이 에픽 task 의 `authors`·`tested-by` 에 올리지 않았다. TC-epic-20261122-009 가 묶음 전체의 실패 0건을 본다.
- S4a 가 Source 에서 확인해 ADR 6절과 다르게 맞춘 것(ADR 머리말·2.2·2.3 이 「코드 값이 다르면 코드 값을 둔다」 고 정했다. 전체는 `context/TASK-0a.md` 2·3절):
  - `ART_VERSION` 의 자리는 `apps/web/lib/artVersion.ts` 다(6절의 `lib/design/` 이 아니다). 옮기지 않는다.
  - 자리 크기는 결과 88, 궁합 카드 56, 유형 해설 180(UXDR 표의 132 가 아니다), 공유 이미지 결과 380·궁합 220(6절의 360·300 이 아니다)이다. 띠만 4·16 으로 둔다.
  - 결과 화면과 궁합 카드는 지금 `TypeArt` 를 거치지 않고 `img` 를 직접 그린다. 같은 주소 함수와 같은 틀 클래스를 쓰게 하고 `TypeArt` 로 바꾸라고 요구하지 않는다.
  - `TypeArt` 는 클라이언트 부품이고 유형 키가 아니라 그림 이름을 받는다. `@crossfate/narrate` 가 브라우저 번들에 들지 않게 그림 이름을 받는 주소 함수를 `apps/web/lib/design/type-art-path.ts` 에 두고 6절의 `type-art.ts` 가 그것을 감싼다. `/types/` 주소를 글자로 만드는 곳은 `type-art-path.ts` 하나다.
  - 공유 이미지는 지금 정적 자산을 자기 주소로 `fetch` 해 그림을 얻는다(Cloudflare Workers 에 파일 읽기가 없다). `typeArtDataUri` 는 운영에서 그 길, 시험에서 파일 읽기를 쓰는 꼴을 권했다(`context/TASK-1.md` 3절).
  - 새 Key 셋을 달 요소(유형 해설 페이지 그림, 궁합 카드 그림·유형 이름)에 이미 달린 Key 가 없다. 한쪽을 고를 일이 없다.
- 열린 점(막지 않는다): CIC-0002 job 의 checkout 에 `fetch-depth: 0` 이 없다(기본 깊이 1). 이 프로젝트의 CI 는 로컬에서 돌고(integrations.md 2절 GitHub 줄) 로컬 worktree 는 전체 기록을 가져 TC-001·002·004 가 `e7968547^` 에 닿는다. GitHub 실행기에서 인수 job 을 돌릴 일이 생기면 그 job 의 checkout 에 `fetch-depth: 0` 한 줄을 더한다(CI 정의는 인프라 소유라 이 계획의 task 에 넣지 않았다).
- 열린 점(막지 않는다): `e7968547^` 가 main 에서 닿는지와 그 커밋의 파일 이름은 이 세션이 git 을 부를 수 없어 확인하지 못했다. TASK-0a 의 `legacyTypeArtSha256` 이 처음 확인한다. 닿지 못하면 TASK-0a 가 `needs_human` 으로 멈춘다(ADR-0051 3절 Risks 첫 줄).
- 열린 점(막지 않는다): ADR-0051 2.4·UXDR-0044 는 구현 PR 이 Product 저장소의 DESIGN.md(U-14 줄, Components)를 고친다고 적었지만 구현 워커는 Product 를 쓰지 못한다. DESIGN.md 고침은 이 계획의 task 에 넣지 않았다. 사람이나 Product 를 쓰는 세션이 따로 한다.
- 열린 점(상류 확인 요청, 막지 않는다): AC-epic-20261122-008 이 `result_view` 의 매개변수를 적지 않은 것은 ADR-0051 2.4 판단대로 「이벤트마다 키 집합이 `ANALYTICS_EVENT_PARAMS[이름]` 과 같다」 로 단언한다(TC-010). UXDR-0044 N절의 틀 질문(라일락 띠) 답이 「띠 없음」 이면 상수 두 곳의 띠 값만 0 으로 바꾼다(TASK-2 N절).
- 웹 venture 기본 task(SEO·지표 이벤트·바닥 법적 링크) 없음: `release.json` 의 `target` 이 `none` 이고 색인 대상·주소·제목·설명·대표 주소가 바뀌지 않는다(PRD 5절, ADR-0051 2.7). 새 이벤트가 없어 지표 이벤트 task 도 두지 않았다. 이벤트 여섯을 보는 TC-010·011·012 는 TASK-0d 의 `authors` 에 있다(`plan-qa-06`).
- 배포: S6 가 열리지 않는다. 운영자가 main 을 직접 내보낸다. 배포 체크리스트(`.planning/epics/epic-20261122/deploy-checklist.md`)는 TASK-2 가 만들고 배포 직후·판정 기간 항목은 운영자가 채운다.
