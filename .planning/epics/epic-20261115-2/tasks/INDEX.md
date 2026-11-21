<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: active
epic-key: epic-20261115-2
input-docs:
  - .planning/epics/epic-20261115-2/brief.md
related:
  - .planning/epics/epic-20261115-2/context/TASK-0a.md
  - .planning/epics/epic-20261115-2/context/TASK-0d.md
  - .planning/epics/epic-20261115-2/context/TASK-1.md
  - .planning/epics/epic-20261115-2/context/TASK-2.md
supersedes: null
superseded-by: null
---

# epic-20261115-2 — Task Index

## 1. 개요

공유·초대 버튼이 내보내는 링크에 수단·자리별 출처 표지(utm 셋)를 붙이고, Worker 가 외부 문서 요청마다 일곱 칸 착지 데이터 포인트를 Workers Analytics Engine 데이터셋 `crossfate_landing` 에 응답을 바꾸지 않고 쓰며, 연기 테스트는 착지 제외 표지를 싣고, 운영자는 보고 스크립트 `traffic-report` 로 주별 출처 표와 게시처별 7일 착지 수를 본다(ADR-0034, UXDR-0027). 화면 모양·문구·GA4 는 바꾸지 않는다. lite 경로(ADR-0028) 에픽이다.

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0034 6절 원문·스텁 값·7절 요지·N절 확인 항목과 S4a 가 Source 에서 본 값), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 1·4·5절, TC 와 task 짝), [context/TASK-1.md](../context/TASK-1.md)(ADR 2.1·2.7, UXDR-0027 표, TC-001~007 원문), [context/TASK-2.md](../context/TASK-2.md)(ADR 2.2~2.6, TC-008~014 원문)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync epic-20261115-2     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify epic-20261115-2   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0034 6절 모듈을 스텁으로 두고 시험 도움 모듈 둘과 UX Key 여덟을 더하며 Source 확인 결과를 대응표로 남긴다 | todo | _N/A_ | 6 |
| [TASK-0d](./TASK-0d.md) | 인수 테스트 TC 열넷과 공유 기준 주소 골든을 쓰고 앞 에픽 인수 TC 둘의 기대값을 표지 꼴로 고치며 시험 실행 환경을 환경 시험으로 확인한다 | todo | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·시험 도움 모듈·Key·인수 테스트·골든)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 공유·초대 버튼이 내보내는 링크에 수단·자리별 출처 표지를 붙인다 | todo | TASK-0m | 6 |
| [TASK-2](./TASK-2.md) | Worker 가 외부 문서 요청마다 착지 한 건을 Analytics Engine 에 쓰고 연기 테스트가 착지 제외 표지를 실으며 보고 스크립트와 배포 체크리스트를 둔다 | todo | TASK-0m | 6 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·시험 도움 모듈·UX Key·Source 대응표, 엔지니어)
  ↓
TASK-0d (인수 TC 열넷·골든·앞 에픽 TC 둘 기대값·환경 시험, QA)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (공유 표지)  ‖  TASK-2 (착지·연기 테스트 표지·보고 스크립트·배포 체크리스트)
  ↓
[S5 뒤 epic root 의 main 머지, 그 뒤 체크리스트대로 기준선·미리보기 확인·배포·게시: 사람]
```

- 크리티컬 패스: TASK-0a → TASK-0d → TASK-0m → TASK-2(또는 TASK-1). 두 구현 task 는 영향 경로가 겹치지 않는다(TASK-1: `lib/traffic/share-tag.ts`·공유 부품 셋·`match-share-box.test.tsx`, TASK-2: `lib/traffic/landing-classify.ts`·`server/landing/**`·`lib/hostPolicy.ts`·`worker.ts`·`wrangler.jsonc`·`server/metrics/traffic-report.ts`·`scripts/ops/traffic-report.ts`·`scripts/smoke*.mjs`·배포 체크리스트). 두 task 가 함께 기대는 시험 도움 모듈과 공유 부품의 Key 는 TASK-0a 가 지어 둔다.

### 커버리지

| 대상 | task V |
|---|---|
| REQ-epic-20261115-2-001, AC-epic-20261115-2-001, UX-epic-20261115-2-01·02·03 | TASK-1 V1(TC-001)·V2(TC-002~005)·V3(TC-006·007, baseline green)·V4(TC-epic-20261104-029) |
| REQ-epic-20261115-2-002, AC-epic-20261115-2-002·003·004, EVT-epic-20261115-2-01 | TASK-2 V1(TC-008·009·010) |
| REQ-epic-20261115-2-003, AC-epic-20261115-2-005 | TASK-2 V2(TC-011) |
| REQ-epic-20261115-2-004, AC-epic-20261115-2-006·007 | TASK-2 V3(TC-012·013) |
| REQ-epic-20261115-2-005, AC-epic-20261115-2-008 | TASK-2 V4(TC-014, TC-scripts-smoke-mjs-db-003) |
| EVT-epic-20261115-2-02·03 | TASK-1 V2(TC-003) |
| EVT-epic-20261115-2-04·05 | TASK-1 V3(TC-007) |

테스트 계획의 TC 열넷(001~014)은 모두 QA task TASK-0d 가 쓰고(`authors`) 구현 task 둘의 `tested-by` 와 V 에 하나씩 든다. oracle 은 widget 다섯(002·003·004·005·007)·integration 아홉이고 V 의 층과 같다. `baseline: green` 은 TC-006·007 이다. device_manual TC 는 없다. 앞 에픽 인수 TC 둘(TC-epic-20261104-029, TC-scripts-smoke-mjs-db-003)은 이 에픽이 동작을 바꿔 기대값을 고친다. 시험 파일이 QA 소유라 TASK-0d 가 진입 웨이브에서 고치고(`authors`) 구현 task 가 green 으로 만든다(`tested-by`). PRD 의 must AC 여덟은 모두 위 표의 task V 에 있다. PRD 5절(SEO)은 바꾸는 것이 없어 TC-006 이 「그대로」 를 보고, 6절(다음 증분)은 비어 있다. release.json `target` 이 `none` 이라 웹 venture 기본 task(SEO 파일·지표 이벤트·법적 링크)를 두지 않는다.

## N. Notes

- 2026-11-15 S4a 반복 1(lite). 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. questions.md 에 질문이 없다. 계획 세션은 Source 작업 트리(epic root, HEAD `4ef657cb`)를 읽어 `context/TASK-0a.md` 4절에 적었고 그 값은 TASK-0a 가 원격 epic root 에서 다시 확인한다.
- lite 묶음: 게이트를 뺀 task 가 넷(TASK-0a·0d·1·2)이고 구현 task 가 둘이다. TASK-0b 는 없다. lite 규칙은 TASK-0a 가 인수 테스트를 함께 쓰게 하지만 이 프로젝트의 `owns.qa.source` 가 `integration_test/acceptance/**`·`test/acceptance/**` 를 QA 소유로 묶어 엔지니어 PR 이 `foreign_owned` 로 막힌다(scripts-smoke-mjs-db S4a 반복 2 findings 선례). 그래서 TASK-0a(엔지니어, scaffold, deps 없음)가 스텁·시험 도움 모듈·Key 를 쓰고 인수 테스트는 QA task TASK-0d(deps TASK-0a)가 쓴다. 테스트 계획이 골든을 「TASK-0b」 몫으로 적은 것도 TASK-0d 가 맡는다.
- TASK-0c 를 두지 않는 까닭: 대상 저장소에 `.github/workflows/ci.yml`(CIC-0001 필수·CIC-0002 acceptance 비필수)이 있고 ADR-0034 7절이 새 CI 체크와 job 을 두지 않기로 했다. CIC-0001 테스트 명령은 이미 인수 테스트를 뺀 `--exclude '**/acceptance/**'` 꼴이다. TASK-0a V3 가 이 제외를 확인한다(lite 의 `--exclude-tags acceptance` 항목, plan-infra-07).
- TASK-0d 를 두는 까닭: 테스트 계획이 integration 층(TC-001·006·008~014)을 배정했다. Node 시험 서버·vitest 환경 머리·`server-only` 대체를 환경 시험으로 맡고 인수 테스트 TC 열넷도 쓴다(TC 가 스물 이하라 TASK-0p·0q 로 나누지 않았다).
- 드레인 설정: 작업 디렉토리 루트의 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 이 세션은 읽지도 고치지도 않았다(`--restricted` 로 열리지 않는다). ADR-0034 7절이 그 `gates` 다섯 줄이 CIC-0001 과 같고 인수 테스트를 뺐다고 적는다. task V 는 그 다섯 명령과 `corepack pnpm test <경로> [-t <TC 패턴>]`·`git diff --name-only`·`gh pr view`·Grep 만 부르고 환경값 접두가 없다. 착지·보고 스크립트 TC 는 에뮬레이터나 준비 빌드 없이 프로세스 안에서 돌아 `tc_runners` 에 `wrap`·`prepare` 가 필요 없다고 본다. 정본에 `tc_runners` 가 없어 검증이 `test/acceptance`·`integration_test/acceptance` 를 못 찾으면 사람이 정본을 고친다.
- UX Key 를 진입 웨이브(TASK-0a)에 둔 까닭: Key 목록을 통째로 모아 견주는 앞 에픽 인수 시험(fortune-calendar·open-to-unlock 의 Key 수집 도우미)이 새 Key 로 red 가 될 수 있다. 그 시험은 QA 소유라 구현 task 에서 Key 를 달면 QA 고침이 구현 뒤로 밀려 둘 다 끝나지 않는다(sdlc-plan 처리 절차 4). TASK-0a V4 가 새로 red 가 된 TC 를 적고 TASK-0d 가 같은 진입 웨이브에서 고친다. 비인수 단위 시험 둘(`group-ux-keys`·`group-display-pieces`)은 TASK-0a 가 고친다.
- 앞 에픽 시험 영향(S4a 가 본 것): 인수 TC-epic-20261104-029 의 복사 주소 단언(`utm_` 금지)과 TC-scripts-smoke-mjs-db-003 의 헤더 깊은 같음이 이 에픽 동작과 부딪친다. 둘 다 TASK-0d 가 고친다(`authors`). 비인수 단위 시험 `match-share-box.test.tsx`(TASK-1), `scripts/smoke-lib.test.mjs`·`scripts/smoke-marker-wiring.test.mjs`(TASK-2)는 엔지니어 경로라 구현 task 가 같은 PR 에서 고친다. TC-epic-20261104-045 는 `toContain('/match/<id>')` 라 그대로 통과한다.
- 열린 점(사람·PO). 계획은 아래를 권고대로 두고 진행하되 답이 다르면 해당 task 를 blocked 로 두고 재계획한다.
  1. (PO, ADR-0034 N절 상류 확인 요청) GA4 `sanitizePageUrl` 이 utm 을 지워 공유·게시 링크 출처가 GA4 에 닿지 않는다. 답이 오기 전까지 (1) 그대로다(TASK-1 범위 제외). 답이 (2) 면 S2·S3 를 다시 돌린다.
  2. (engineer, 연기 테스트 문맥 인자) `newSmokeContext` 가 헤더만 받아 `locale: 'ko-KR'` 문맥 인자를 옮길 자리가 없다. TASK-2 N절대로 `accept-language` 헤더로 옮기고 단계 결과가 달라지면 멈춘다.
  3. (인프라, 등록부) Workers Analytics Engine 줄을 `integrations.md` 에 더하는 일은 에픽을 닫기 전에 대화 세션의 `/capture-knowledge` 몫이다(ADR-0034 N절).
