<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-05
last-reviewed: 2026-11-06
status: active
epic-key: e2-e3-54-23
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
related:
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
  - .planning/epics/e2-e3-54-23/context/TASK-0b.md
  - .planning/epics/e2-e3-54-23/context/TASK-0d.md
  - .planning/epics/e2-e3-54-23/context/TASK-1.md
  - .planning/epics/e2-e3-54-23/context/TASK-2.md
  - .planning/epics/e2-e3-54-23/context/TASK-3.md
  - .planning/epics/e2-e3-54-23/context/TASK-4.md
  - .planning/epics/e2-e3-54-23/context/TASK-5.md
  - .planning/epics/e2-e3-54-23/context/TASK-6.md
  - .planning/epics/e2-e3-54-23/context/TASK-7.md
  - .planning/epics/e2-e3-54-23/context/TASK-8.md
  - .planning/epics/epic-20261102/tasks/INDEX.md
supersedes: null
superseded-by: null
---

# e2-e3-54-23 — Task Index

## 1. 개요

성격 유형(소축 19·유형 32)의 시기 소축 E2·E3 를 그해 세운·수비학 개인년·지금 대운 대신 출생 입력에서 나온 시기 지표(성별 있음: 대운 시작 나이 구간·순역행·좋은 대운 자리·생애 주기 수, 성별 없음: 생애 주기 수)만 받는 순수 판정으로 다시 정의하고, 경계 상수를 604명 표본 절차로 정해 코드와 설계 스펙 문서에 박는다(ADR-0026). 엔진·축·문장 패키지에서 고정 기준 시각과 인자 없는 현재 시각 읽기를 없애 그해 값은 호출 쪽이 넘긴 기준 시각의 KST 연도로만 셈한다. 결과 화면은 결과를 만든 브라우저에서 반응 묶음 끝에 시기 특징 항목, 다른 브라우저에서 유형 다음 시기 특징 문단을 두고 그 바로 뒤에 기존 luck-deep 결제 화면으로 가는 글자 링크를 둔다. GA4 이벤트 셋(`result_view`·`result_section_view`·`trait_feedback`)을 epic-20261102 의 `trackEvent` 한 길에 더한다(ADR-0027). 배포는 운영자가 배포 체크리스트로 한 번 한다(ADR-0028).

2026-11-06 재계획이다(N절 끝). 진입 웨이브는 TASK-0a(스텁·시험 도움 모듈·Source 대응표)·0d(테스트 환경)·0b(자동 TC 32개·골든)와 머지 게이트 TASK-0m 이고, 구현 웨이브는 QA 시험 정비 하나(TASK-1)와 엔지니어 task 일곱(TASK-2~8)이다. TASK-0c 는 만들지 않았다(N절).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0026·0027 6절 원문, ADR N절의 TASK-0a 확인 목록, S4a 가 본 Source 값), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 1·4절 원문), [context/TASK-0b.md](../context/TASK-0b.md)(테스트 계획 5절·N절 원문과 TC 원문 자리 표), task 별 context(ADR 해당 절과 그 task 의 TC 원문)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync e2-e3-54-23     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify e2-e3-54-23   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0026·0027 6절의 새 심볼과 시험 도움 모듈을 타입 기본값 스텁으로 두고 ADR N절이 TASK-0a 에 맡긴 Source 대응을 적는다 | done | _N/A_ | 5 |
| [TASK-0b](./TASK-0b.md) | 테스트 계획의 자동 TC 32개와 골든 파일 넷을 인수 테스트로 쓰고 TASK-0a 스텁 대상에서 baseline green 넷 밖은 assertion 으로 실패하는지 확인한다 | todo | TASK-0a, TASK-0d | 5 |
| [TASK-0d](./TASK-0d.md) | e2-e3-54-23 TC 가 함께 쓸 픽스처·Key 상수·문구 기대값·GA4·관찰자·반응 요청 대역과 시간대 자식 프로세스 실행을 QA 경로 지원 모듈에 두고 이 저장소에서 서는지 확인한다 | done | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·인수 테스트·테스트 환경)가 epic root 에 머지된 것을 확인하는 머지 게이트 | todo | TASK-0a, TASK-0b, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 앞 에픽 인수 시험과 지원 모듈이 고정 기준 시각 상수·옛 E2·E3 판정 값·결과 화면 덩어리 목록을 글자로 박은 곳을 정의 변경 앞뒤 모두 green 인 꼴로 고친다 | todo | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | E2·E3 를 출생 입력에서 나온 시기 지표만 받는 순수 판정으로 다시 정의하고 604명 표본 절차로 경계 상수를 정해 코드와 설계 스펙 문서에 박으며 유형 계산이 기준 시각을 읽지 않게 한다 | todo | TASK-0m, TASK-1 | 5 |
| [TASK-3](./TASK-3.md) | 시기 특징 문장 사전과 현재 국면 낱말 검사를 두고 E2·E3 특징 문장과 E2·E3 뜻을 담은 유형 이름을 ko·en 판에서 「피다」 계열 시기 뜻으로 다시 쓴다 | todo | TASK-0m, TASK-2 | 4 |
| [TASK-4](./TASK-4.md) | 엔진·축·문장 패키지에서 고정 기준 시각 상수와 인자 없는 현재 시각 읽기를 없애 그해 값이 필요한 함수만 기준 시각을 필수 인자로 받고 연도를 kstYear 하나로 셈하며 기존 시험은 2026-09-06 KST 를 인자로 넘긴다 | todo | TASK-0m, TASK-1, TASK-3 | 5 |
| [TASK-5](./TASK-5.md) | 결과 읽기에 E2 시기 특징 칸을 싣고 성격 특징 목록에서 E2·E3 문장을 빼며 결과를 만든 브라우저는 반응 묶음 끝 시기 항목, 다른 브라우저는 유형 다음 timing_block 으로 그리고 반응 API 가 시기 항목 키를 받는다 | todo | TASK-0m, TASK-4 | 4 |
| [TASK-6](./TASK-6.md) | 사지 않았고 판매가 열린 결과에만 시기 특징 바로 다음 형제로 기존 결제 진입과 같은 목적지의 글자 링크 LuckDeepEntry 를 두고 목적지 함수를 두 진입이 함께 쓴다 | todo | TASK-0m, TASK-5 | 4 |
| [TASK-7](./TASK-7.md) | GA4 이벤트 셋(result_view·result_section_view·trait_feedback)을 trackEvent 한 길에 이름과 허용 매개변수만 더해 보내고 type_changed 를 브라우저 안 견주기로 정하며 반응 저장 성공 뒤에만 trait_feedback 을 낸다 | todo | TASK-0m, TASK-6 | 5 |
| [TASK-8](./TASK-8.md) | 배포 체크리스트에 배포 전 확인 여섯·운영 배포 D·배포 뒤 확인·해 경계 확인·판정 기간 멈춤 H·롤백 항목을 두고 이 에픽에서 확정된 경계 상수·골든 출처 커밋을 적는다 | todo | TASK-0m, TASK-2, TASK-7 | 4 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·시험 도움 모듈·Source 대응표)
  ↓
TASK-0d (지원 모듈·환경 확인)
  ↓
TASK-0b (자동 TC 32개·골든 넷, red-first)
  ↓
TASK-0m [머지 게이트, 상태 칸은 L0 몫]
  ↓
TASK-1 (QA: 앞 에픽 인수 시험 정비)
  ↓
TASK-2 (E2·E3 재정의·경계 상수·배포 전제)
  ↓
TASK-3 (시기 문장·E2·E3 문장·유형 이름)
  ↓
TASK-4 (기준 시각 인자화·kstYear)
  ↓
TASK-5 (결과 읽기·결과 화면·시기 항목)
  ↓
TASK-6 (luck-deep 진입)
  ↓
TASK-7 (GA4 이벤트 셋)
  ↓
TASK-8 (배포 체크리스트)
```

- 크리티컬 패스: TASK-0a → 0d → 0b → 0m → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8. 구현 웨이브가 한 줄인 까닭은 같은 파일을 차례로 고치기 때문이다: `packages/narrate`·`selection-base.json`(2 → 3 → 4), `packages/engines`·결과 읽기(`result-reading-source.ts`)(4 → 5), `assemble.ts`·`ReactionList.tsx`·결과 페이지(5 → 6 → 7).
- QA 시험 정비를 앞에 둔 까닭: TASK-2·3(E2·E3 판정과 글)·4(고정 상수 삭제)·5(반응 묶음·덩어리)는 앞 에픽 인수 시험의 기대값을 바꾸는데 엔지니어 PR 은 QA 경로를 고칠 수 없다. 그래서 그 시험을 정의 변경 앞뒤 모두 green 인 꼴로 고치는 QA task(TASK-1)를 앞에 두고 2·4 의 deps 에 넣었다. TASK-1 은 이 에픽 TC 를 `authors` 로 가지지 않아 엔지니어 task 의 `tested-by` 와 겹치지 않는다.
- 사람 대기: 상류 확인 요청(N절)의 답, device_manual TC 둘의 서명(010 은 S5 시험 대상 커밋에서, 030 은 개발 서버에서), TASK-8 체크리스트를 따른 운영자의 배포(S6 는 열리지 않는다).

### TC 와 파일 배치

TASK-0b 는 TC 를 그 TC 를 `tested-by` 로 가진 task 별 파일에 나눈다(`plan-qa-07`). 파일 머리 공통 단언은 그 task 와 선행 task 가 채우는 값만 견준다(TASK-0b 2절 「파일 나누기」).

| task | tested-by TC | oracle | 파일 머리 공통 단언 |
|---|---|---|---|
| TASK-2 | 001·002·003·004·005·013·033·034 | integration | 기준 시각 셋 ISO 값 |
| TASK-2 | 006·007 | golden | 골든 머리 칸 |
| TASK-3 | 015 | integration | 지원 언어 판 |
| TASK-4 | 008·009·011 | integration | 기준 시각 값 |
| TASK-4 | 012 | golden | 골든 머리 칸, 영어 켬 |
| TASK-4 | 010 | device_manual | — |
| TASK-5 | 014·016·020·021·024 | integration | 시기 문장 문구, 지원 언어 판, 영어 켬 |
| TASK-6 | 017·019 | integration | 시기 문장·진입 문구, 영어 켬 |
| TASK-7 | 018·022·023·025·026·028·029 | widget | GA4 대역(`result_section_view`), 시기 문장·진입 문구 |
| TASK-7 | 027·031·032 | widget | GA4 대역(`checkout_view`, baseline green) |
| TASK-7 | 030 | device_manual | — |
| TASK-8 | 033·034(배포 전 확인 1 근거) | integration | — |

### 커버리지

| 대상 | task V |
|---|---|
| REQ-e2-e3-54-23-001, NFR-e2-e3-54-23-01 | TASK-2(TC-001·033) |
| REQ-e2-e3-54-23-002 | TASK-2(TC-002) |
| REQ-e2-e3-54-23-003 | TASK-2(TC-003·004) |
| REQ-e2-e3-54-23-004 | TASK-2(TC-005·006) |
| REQ-e2-e3-54-23-005 | TASK-2(TC-007) |
| REQ-e2-e3-54-23-006 | TASK-4(TC-008·009·010) |
| REQ-e2-e3-54-23-007 | TASK-4(TC-011) |
| REQ-e2-e3-54-23-008 | TASK-4(TC-012) |
| REQ-e2-e3-54-23-009 | TASK-2(TC-013) |
| REQ-e2-e3-54-23-010 | TASK-3(문장 사전), TASK-5(TC-014) |
| REQ-e2-e3-54-23-011 | TASK-3(TC-015) |
| REQ-e2-e3-54-23-012, UX-e2-e3-54-23-02 | TASK-5(TC-016), TASK-7(TC-026) |
| REQ-e2-e3-54-23-013, UX-e2-e3-54-23-01 | TASK-5(TC-014), TASK-6(TC-017·019), TASK-7(TC-018) |
| REQ-e2-e3-54-23-014 | TASK-5(TC-020) |
| REQ-e2-e3-54-23-015 | TASK-5(TC-021), TASK-7(TC-022·023) |
| REQ-e2-e3-54-23-016 | TASK-5(TC-024), TASK-7(TC-025) |
| REQ-e2-e3-54-23-017 | TASK-7(TC-026) |
| REQ-e2-e3-54-23-018 | TASK-7(TC-018) |
| REQ-e2-e3-54-23-019 | TASK-7(TC-027) |
| REQ-e2-e3-54-23-020 | TASK-7(TC-023·028) |
| REQ-e2-e3-54-23-021 | TASK-7(TC-029·030) |
| REQ-e2-e3-54-23-022 | TASK-7(TC-031·032) |
| NFR-e2-e3-54-23-02 | TASK-2(TC-034) |
| AC-e2-e3-54-23-001~007 | TASK-2(TC-001~007) |
| AC-e2-e3-54-23-008~011 | TASK-4(TC-008~012) |
| AC-e2-e3-54-23-012 | TASK-2(TC-013) |
| AC-e2-e3-54-23-013·015·018·019·020 | TASK-5(TC-014·016·020·021·024) |
| AC-e2-e3-54-23-014 | TASK-3(TC-015) |
| AC-e2-e3-54-23-016·017 | TASK-6(TC-017·019), TASK-7(TC-018) |
| AC-e2-e3-54-23-019~026 | TASK-7(TC-018·022·023·025~032) |
| AC-e2-e3-54-23-027·028 | TASK-2(TC-033·034), TASK-8(배포 전 확인 1) |
| EVT-e2-e3-54-23-01~05(`observes`) | TASK-0b(TC-018·022·023·025·026·027 을 씀), TASK-7 의 V |

테스트 계획의 TC 34개(001~034)는 모두 어느 task 의 V 에 있다. 자동 TC 32개(oracle integration 열아홉, widget 열, golden 셋)는 TASK-0b 가 쓰고(`authors`), device_manual TC 둘(010·030)은 TASK-4·7 의 V 가 서명을 준비한다. `baseline: green` 은 TC-007·027·031·032 넷이고 TASK-0a 가 `SUB_AXIS_IDS`·`TYPE_KEYS` 를 지금 값으로 두고 결제 화면을 건드리지 않아 스텁 단계에서도 green 이다. PRD 의 must AC 는 모두 위 표의 task V 에 있다.

## N. Notes

- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. questions.md 가 비어 있다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001(`CIC-0001 local gates`, `corepack pnpm test --exclude '**/acceptance/**'` 포함 다섯 명령)과 CIC-0002(`CIC-0002 acceptance`, JSON 리포터와 `ultra-acceptance-report` 업로드 포함)가 이미 있고 `pull_request` 트리거에 브랜치 필터가 없어 `epic/e2-e3-54-23` 로 가는 task PR 에서 돈다. ADR-0028 7절은 새 job·새 CIC 를 두지 않았고 인수 테스트는 이미 필수 체크에서 빠져 있어 `plan-infra-05` 는 해당 없다. 로컬 게이트 `ultra.config.json` 은 이 세션에서 읽을 수 없었고(작업 디렉토리 밖 심볼릭 링크) ADR-0028 7절의 「로컬 게이트와 차이 없다」(입력 사본 `settings/local-gates.json` 근거)를 따른다. 모든 task V 의 CIC-0001 명령은 그 다섯 줄이다.
- TASK-0d 를 만든 까닭: 테스트 계획이 integration 층을 TC 열아홉에 배정했다(`plan-qa-05`). nextjs 라 공유 설정 파일 대신 지원 모듈과 `env:` 테스트로 환경을 세운다.
- 웹 venture 기본 task(SEO 파일·지표 이벤트와 동의 배너·바닥 법적 링크, `plan-infra-08`)는 해당 없다. ADR-0028 7절이 release.json `target` 을 `none` 으로 적었다(기존 앱, S6 를 열지 않음). 지표 이벤트는 이 에픽 REQ 라 TASK-7 이 맡고 이벤트 TC 는 TASK-0b 에 있다(`plan-qa-06`). 동의 배너는 epic-20261102 것을 그대로 쓴다.
- epic root 의 전제(ADR-0028 7절): S4a 세션이 본 로컬 `epic/e2-e3-54-23` 에 `.github/workflows/ci.yml` 과 epic-20261102 코드(`apps/web/lib/analytics/*`, `apps/web/components/analytics/*`)가 있다. TASK-0a 가 원격 epic root 에서 다시 확인한다.
- risk 는 엔진 정의·기준 시각·결과 화면·이벤트를 건드리는 task(2·4·5·7)를 high, 문장·진입·체크리스트·정비(1·3·6·8)를 medium 으로 적었다. 최종값은 단계 루프의 규칙이 정한다.
- 상류 확인 요청(엔지니어 → PO·QA·디자이너·사람). 계획은 기본값대로 두고 진행하되 답이 다르면 해당 task 를 blocked 로 둔다. 이 트랙은 질문 파일에 쓰지 않으므로 대화 세션이 옮긴다.
  1. ADR N절의 「TASK-0a 가 이 절에 적는다」·「구현 첫 task 가 이 절에 적는다」(PO·사람): S4b 는 Product 를 쓰지 못한다. TASK-0a 대응표와 TASK-2 의 경계 상수·인원 표는 PR 본문·구현 문서에 남기고 ADR-0026·0027 N절로 옮기는 일은 PO·사람 몫이다.
  2. ADR-0027 N절 상류 확인 요청 셋(처리방침 GA4 처리 항목 글, MET-e2-e3-54-23-03 측정 방법, 조건부 반응 항목 변화)은 S3 에서 열린 채 승인됐다. 계획은 제안 기본값((a) 처리방침 REQ 를 PRD 에 더함 — 이 계획에는 없음, (a) `type_changed` 그대로, (a) 그대로 둠)으로 짰다. 처리방침 글을 이 에픽에서 고치기로 하면 CR 로 REQ·AC·TC 가 생긴 뒤 task 를 더한다. TASK-8 체크리스트 「epic-20261102 운영 열림」 이 답을 근거로 적는다.
  3. 앞 에픽 인수 시험의 배치 단언(QA·PO, 테스트 계획 5절): result-expectation-gap 시험 가운데 「반응 묶음의 마지막 자식이 성격 특징 항목」 처럼 시기 항목이 끝에 오면 뜻이 깨지는 단언이 있으면 TASK-1 이 고치지 못하고 blocked 로 올린다. 그 에픽 테스트 계획의 CR 대상이다.
  4. GA4 대역 머리 단언과 `baseline: green` 의 충돌(QA, 테스트 계획 1절 「GA4 대역」·N절 7, 제안 표지 `[S3]`): 1절은 이벤트를 보는 widget TC 파일 머리에서 `trackEvent('result_section_view', …)` 1건을 먼저 단언하라고 했지만 `result_section_view` 는 TASK-7 전에는 허용 이름 밖이라 0건이다. 그래서 `baseline: green` 인 027·031·032 파일에서 그 단언을 그대로 두면 작성 직후 red 가 된다. 기본값: 그 세 파일은 같은 거짓 통과 막기를 이미 허용된 `checkout_view`(`product`=`luck-deep`) 1건으로 한다(TASK-0b 2절). 테스트 계획 1절에 이 예외를 적는 일은 QA·사람 몫이다.
  5. TC-018 의 자리(QA): TC-018 은 AC-016(진입)과 AC-022(`checkout_view`)를 함께 보고 GA4 대역을 쓴다. 진입 task(TASK-6) 단독으로는 GA4 머리 단언이 서지 않아 TASK-7 의 V 로 두었다. AC-016 의 진입 쪽은 TASK-6 의 TC-017 이 덮는다.
  6. 경계 상수 절차 실패(PO, ADR-0026 2.6 절차 4·N절): 다섯 후보 모두 32 유형을 못 내면 TASK-2 가 blocked 로 올리고 범위 질문(`[S2]`)이 된다.
- 2026-11-06 재계획(S4a 새 실행 반복 1). 입력 사본에 `findings/` 가 없다. 계기는 TASK-0b 의 blocked(PR #385, TC-e2-e3-54-23-002 가 스텁 위에서 통과해 `red_first_missing`)이고, S3 가 Q-e2-e3-54-23-01 답 「단언 더하기」 로 테스트 계획·ADR 을 고쳐 다시 승인됐다. 입력에서 바뀐 것과 계획에서 고친 것:
  1. 테스트 계획 TC-e2-e3-54-23-002 관측 결과(성별 있는 입력의 `saju` 가 null 이 아니고 성별 없는 입력은 null)와 ADR-0026 2.1 의 같은 계약: `context/TASK-2.md` 2·4절과 `context/TASK-0b.md` 1·4·5절, `context/TASK-0a.md` 2절 주석을 새 원문으로 고쳤다. 스텁(늘 `saju: null`)에서 TC-002 가 red 가 되어 TASK-0b V2 의 「28개 실패·4개 통과」 가 그대로 선다. 그래서 TASK-0b 본문은 바꾸지 않고 blocked 사유의 재개 조건(테스트 계획 수정)이 채워져 `status: todo` 로 되돌렸다. 워커는 PR #385 를 이어 받아 TC-002 단언을 새 원문대로 고친다.
  2. ADR-0026 2.9·ADR-0027 2.7·ADR-0028 7절 ④(필수 칸 `AxesResult.e2`·`e3`, `ResultReading.timing`·`typeKey`, `ResultBodyModel.timing`·`luckDeepEntryShown`, `assembleResultBody` 입력의 `luckDeepEntryShown` 과 기존 시험의 통째 비교·픽스처 고침): ADR 은 이 일을 TASK-0a 에 맡겼지만 TASK-0a 는 그 절이 생기기 전 판으로 돌아 머지됐다. `AxesResult.e2`·`e3` 는 이미 필수이고 CIC-0001 이 green 이라 남은 일이 없다. 결과 쪽 다섯 칸은 선택 칸으로 남아 있다(`assemble.ts` 26~39행, `result-reading-source.ts` 53·55행). 그래서 앞 에픽 인수 시험(QA 경로) 쪽 고침을 TASK-1 2절 「필수 칸 준비」·V5 로, 필수로 바꾸기와 비인수 시험 고침을 칸을 채우는 TASK-5(`timing`·`typeKey`)·TASK-6(`luckDeepEntryShown`) 2절 「필수 칸」·V3 로 나눴다. 순서는 TASK-1 → … → 5 → 6 이라 엔지니어 PR 이 QA 경로를 고칠 일이 없다. 원문은 `context/TASK-5.md` 5절과 `context/TASK-1.md` 6·7절에 실었다. `ReactionListProps.timingItem` 은 새 판대로 선택 칸이다(지금 Source 도 선택 칸).
  3. 화면 명세 UX-e2-e3-54-23-01 이 진입 글자를 16px 에서 14px 로 낮췄다(DESIGN.md `entry-link` 도 14px). TASK-6 2절의 글자 크기를 고치고 V3 에 확인을 더했다. 원문은 `context/TASK-6.md` 4절이다.
  4. ADR 임시 ID `9002` 가 `0027` 로 번호를 받았다. context 사본의 그 자리를 고쳤다.
  5. 모든 context 사본의 출처 해시를 입력 매니페스트의 `git_blob` 으로 바꾸고 각 파일 1절에 바뀐 발췌와 그대로인 발췌를 적었다.
  - 고친 task 는 아직 시작하지 않은 TASK-1·5·6 셋이고 각 N절에 고친 까닭을 적었다. done 인 TASK-0a·0d 본문은 고치지 않았다. TASK-1 의 검증 항목 수가 4 에서 5 로 늘었다. 구현 task 의 deps·`tested-by`·`authors` 와 TC 배정은 바뀌지 않았다.
  - 작업 디렉토리 루트의 `ultra.config.json` 은 Source 루트로 이어진 심볼릭 링크라 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3).
- S4b 워커는 Product 를 읽지 못해 설계 원문을 `context/` 열한 파일과 brief.md 5절에 옮겼다. 원문과 다르면 원문이 이긴다. 이 세션이 읽은 Source 는 로컬 `epic/e2-e3-54-23`(`7734b7f6`)이고 `context/TASK-0a.md` 5절 값은 TASK-0a 가 원격 epic root 에서 다시 확인한다.
