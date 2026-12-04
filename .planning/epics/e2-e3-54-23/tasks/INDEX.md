<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-05
last-reviewed: 2026-11-10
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
  - .planning/epics/e2-e3-54-23/context/TASK-9.md
  - .planning/epics/e2-e3-54-23/context/TASK-10.md
  - .planning/epics/e2-e3-54-23/context/TASK-11.md
  - .planning/epics/e2-e3-54-23/context/TASK-14.md
  - .planning/epics/e2-e3-54-23/context/TASK-15.md
  - .planning/epics/e2-e3-54-23/context/TASK-16.md
  - .planning/epics/e2-e3-54-23/context/TASK-17.md
  - .planning/epics/e2-e3-54-23/context/TASK-19.md
  - .planning/epics/e2-e3-54-23/context/TASK-20.md
  - .planning/epics/e2-e3-54-23/context/TASK-21.md
  - .planning/epics/e2-e3-54-23/context/TASK-22.md
  - .planning/epics/e2-e3-54-23/context/TASK-23.md
  - .planning/epics/e2-e3-54-23/context/TASK-24.md
  - .planning/epics/epic-20261102/tasks/INDEX.md
supersedes: null
superseded-by: null
---

# e2-e3-54-23 — Task Index

## 1. 개요

성격 유형(소축 19·유형 32)의 시기 소축 E2·E3 를 그해 세운·수비학 개인년·지금 대운 대신 출생 입력에서 나온 시기 지표(성별 있음: 대운 시작 나이 구간·순역행·좋은 대운 자리·생애 주기 수, 성별 없음: 생애 주기 수)만 받는 순수 판정으로 다시 정의하고, 경계 상수를 604명 표본 절차로 정해 코드와 설계 스펙 문서에 박는다(ADR-0026). 배포 전제는 세 기준 시각 사이 유형 바뀜 0명과, 성별을 넣은 집단과 두 집단을 합친 표본에서 각각 32 유형이다. 성별을 지운 집단의 유형 수와 빠진 유형 키는 기록만 하고 배포를 막지 않는다(Q-e2-e3-54-23-02 답 「조건 낮추기」). 엔진·축·문장 패키지에서 고정 기준 시각과 인자 없는 현재 시각 읽기를 없애 그해 값은 호출 쪽이 넘긴 기준 시각의 KST 연도로만 셈한다. 결과 화면은 결과를 만든 브라우저에서 반응 묶음 끝에 시기 특징 항목, 다른 브라우저에서 유형 다음 시기 특징 문단을 두고 그 바로 뒤에 기존 luck-deep 결제 화면으로 가는 글자 링크를 둔다. GA4 이벤트 셋(`result_view`·`result_section_view`·`trait_feedback`)을 epic-20261102 의 `trackEvent` 한 길에 더한다(ADR-0027). 배포는 운영자가 배포 체크리스트로 한 번 한다(ADR-0028).

2026-11-10 다섯 번째 재계획이다(N절 끝). 진입 웨이브(TASK-0a·0d·0b, 머지 게이트 TASK-0m)와 TASK-1·3·4·9·10·11·14·15·16·17·19·20 과 하네스가 만든 시험 수정 task TASK-12·13·18 은 done 이다. TASK-21 은 판매 자리 없는 렌더의 진입 수와 국내 밖 한국어 진입 금액 질문(Q-e2-e3-54-23-08·09)에 막혀 dropped 로 두고, 두 답을 받은 세 task(금액 심볼·관측 칸 스텁 TASK-22 → TC-017·019·028·029 고쳐 쓰기 TASK-23 → 판매 자리 기준·접속 판매가 금액 진입 구현 TASK-24)가 대신한다. 그 뒤 엔지니어 task 7·8 이 차례로 온다. TASK-2·5·6 은 앞 재계획에서 dropped 됐다. TASK-0c 는 만들지 않았다(N절).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0026·0027 6절 원문, ADR N절의 TASK-0a 확인 목록, S4a 가 본 Source 값), [context/TASK-0d.md](../context/TASK-0d.md)(테스트 계획 1·4절 원문), [context/TASK-0b.md](../context/TASK-0b.md)(테스트 계획 5절·N절 원문과 TC 원문 자리 표), [context/TASK-9.md](../context/TASK-9.md)(ADR-0026 2.10·6절 시험 도움 모듈 새 판, ADR-0028 7절 기록 줄 자리), [context/TASK-10.md](../context/TASK-10.md)(새 판 TC-034·035 원문), [context/TASK-11.md](../context/TASK-11.md)(ADR-0026 2.6 새 판과 원문 자리 표), [context/TASK-14.md](../context/TASK-14.md)(ADR-0026 2.11·2.4 끝 줄·6절 새 심볼, S4a 가 본 앞말·갈림 수 Source), [context/TASK-15.md](../context/TASK-15.md)(새 판 TC 일곱 원문과 1절 「화면 유형 이름」·「운세 달력 묶음」), [context/TASK-16.md](../context/TASK-16.md)(ADR-0026 3절 Risks 두 줄, ADR-0028 7절 ⑤), [context/TASK-17.md](../context/TASK-17.md)(`context/TASK-5.md` 와의 차이), [context/TASK-19.md](../context/TASK-19.md)(ADR-0027 새 판 6절의 판매 자리·앵커·관측 꼴, 시험 진입점 `salesOpen`), [context/TASK-20.md](../context/TASK-20.md)(테스트 계획 새 판 1절 진입 쪽 공통 규칙, 골든 `fixed-reference-tests.json`, TC-010·017·019 원문), [context/TASK-21.md](../context/TASK-21.md)(ADR-0027 2.3·2.4·2.7·6절 앞 판, ADR-0028 7절 ⑥, 화면 명세 진입 줄. TASK-24 가 바뀌지 않은 줄을 여기서 읽는다), [context/TASK-22.md](../context/TASK-22.md)(ADR-0027 6절의 `luckDeepEntryPriceLabel` 과 관측 칸 열하나, 2.4 금액 줄), [context/TASK-23.md](../context/TASK-23.md)(테스트 계획 1절 「판매 자리가 없는 렌더」·「진입 글의 금액」·「문구」, TC-017·019 새 원문, TC-028·029 바뀐 줄), [context/TASK-24.md](../context/TASK-24.md)(ADR-0027 2.3·2.4·2.7·6절에서 바뀐 줄, 4절 대안 I·J, ADR-0028 7절 ④·⑦, 읽는 순서 표), task 별 context(ADR 해당 절과 그 task 의 TC 원문)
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
| [TASK-0b](./TASK-0b.md) | 테스트 계획의 자동 TC 32개와 골든 파일 넷을 인수 테스트로 쓰고 TASK-0a 스텁 대상에서 baseline green 넷 밖은 assertion 으로 실패하는지 확인한다 | done | TASK-0a, TASK-0d | 5 |
| [TASK-0d](./TASK-0d.md) | e2-e3-54-23 TC 가 함께 쓸 픽스처·Key 상수·문구 기대값·GA4·관찰자·반응 요청 대역과 시간대 자식 프로세스 실행을 QA 경로 지원 모듈에 두고 이 저장소에서 서는지 확인한다 | done | TASK-0a | 5 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·인수 테스트·테스트 환경)가 epic root 에 머지된 것을 확인하는 머지 게이트 | done | TASK-0a, TASK-0b, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 앞 에픽 인수 시험과 지원 모듈이 고정 기준 시각 상수·옛 E2·E3 판정 값·결과 화면 덩어리 목록을 글자로 박은 곳을 정의 변경 앞뒤 모두 green 인 꼴로 고친다 | done | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | E2·E3 를 출생 입력에서 나온 시기 지표만 받는 순수 판정으로 다시 정의하고 604명 표본 절차로 경계 상수를 정해 코드와 설계 스펙 문서에 박으며 유형 계산이 기준 시각을 읽지 않게 한다 | dropped | TASK-0m, TASK-1 | 5 |
| [TASK-3](./TASK-3.md) | 시기 특징 문장 사전과 현재 국면 낱말 검사를 두고 E2·E3 특징 문장과 E2·E3 뜻을 담은 유형 이름을 ko·en 판에서 「피다」 계열 시기 뜻으로 다시 쓴다 | done | TASK-0m, TASK-11 | 4 |
| [TASK-4](./TASK-4.md) | 엔진·축·문장 패키지에서 고정 기준 시각 상수와 인자 없는 현재 시각 읽기를 없애 그해 값이 필요한 함수만 기준 시각을 필수 인자로 받고 연도를 kstYear 하나로 셈하며 기존 시험은 2026-09-06 KST 를 인자로 넘긴다 | done | TASK-0m, TASK-1, TASK-3 | 5 |
| [TASK-5](./TASK-5.md) | 결과 읽기에 E2 시기 특징 칸을 싣고 성격 특징 목록에서 E2·E3 문장을 빼며 결과를 만든 브라우저는 반응 묶음 끝 시기 항목, 다른 브라우저는 유형 다음 timing_block 으로 그리고 반응 API 가 시기 항목 키를 받는다 | dropped | TASK-0m, TASK-4 | 4 |
| [TASK-6](./TASK-6.md) | 사지 않았고 판매가 열린 결과에만 시기 특징 바로 다음 형제로 기존 결제 진입과 같은 목적지의 글자 링크 LuckDeepEntry 를 두고 목적지 함수를 두 진입이 함께 쓴다 | dropped | TASK-0m, TASK-17 | 4 |
| [TASK-7](./TASK-7.md) | GA4 이벤트 셋(result_view·result_section_view·trait_feedback)을 trackEvent 한 길에 이름과 허용 매개변수만 더해 보내고 type_changed 를 브라우저 안 견주기로 정하며 반응 저장 성공 뒤에만 trait_feedback 을 낸다 | todo | TASK-0m, TASK-24 | 5 |
| [TASK-8](./TASK-8.md) | 배포 체크리스트에 배포 전 확인 여섯·운영 배포 D·배포 뒤 확인·해 경계 확인·판정 기간 멈춤 H·롤백 항목을 두고 이 에픽에서 확정된 경계 상수·골든 출처 커밋을 적는다 | todo | TASK-0m, TASK-11, TASK-7 | 4 |
| [TASK-9](./TASK-9.md) | ADR-0026 2.10·6절이 새로 더한 유형 분포 시험 도움 심볼을 타입 기본값 스텁으로 두고 기록 줄이 시험 출력에서 걸러지지 않는지 확인한다 | done | TASK-0m | 5 |
| [TASK-10](./TASK-10.md) | 새 판 테스트 계획대로 TC-e2-e3-54-23-034 를 성별을 넣은 집단과 합친 표본 기준으로 고쳐 쓰고 TC-e2-e3-54-23-035 를 새로 써서 TASK-9 스텁 위에서 assertion 으로 실패하는지 확인한다 | done | TASK-0m, TASK-9 | 5 |
| [TASK-11](./TASK-11.md) | E2·E3 를 출생 입력에서 나온 시기 지표만 받는 순수 판정으로 다시 정의하고 604명 표본 절차로 경계 상수를 정해 코드와 설계 스펙 문서에 박으며 유형 분포를 성별을 넣은 집단과 합친 표본 기준으로 셈하고 기록한다 | done | TASK-0m, TASK-1, TASK-10 | 5 |
| [TASK-12](./TASK-12.md) | TASK-11 을 막은 시험 고치기(시험 수정) | done | _N/A_ | 3 |
| [TASK-13](./TASK-13.md) | TASK-3 을 막은 시험 고치기(시험 수정) | done | _N/A_ | 3 |
| [TASK-14](./TASK-14.md) | ADR-0026 2.11·6절이 새로 더한 화면 유형 이름(앞말)·갈림 수·운세 달력 묶음 심볼을 타입 기본값 스텁으로 둔다 | done | TASK-0m | 5 |
| [TASK-15](./TASK-15.md) | 새 판 테스트 계획대로 화면 유형 이름(앞말 포함)과 운세 달력 묶음을 보는 TC 일곱을 고쳐 쓰고 골든 year-calendar 를 새 칸으로 다시 뽑아 TASK-14 스텁 위에서 assertion 으로 실패하는지 확인한다 | done | TASK-0m, TASK-14 | 5 |
| [TASK-16](./TASK-16.md) | 결과 화면 유형 이름의 앞말을 기준 시각을 읽지 않는 갈림 수로 정해 shownTypeName 하나로 그리고 앞말 글을 금지 낱말 검사에 넣으며 시험 도움 모듈의 화면 유형 이름 견주기와 운세 달력 묶음을 채운다 | done | TASK-0m, TASK-15 | 5 |
| [TASK-17](./TASK-17.md) | 결과 읽기에 E2 시기 특징 칸과 유형 키 칸을 싣고 성격 특징 목록에서 E2·E3 문장을 빼며 결과를 만든 브라우저는 반응 묶음 끝 시기 항목, 다른 브라우저는 유형 다음 timing_block 으로 그리고 반응 API 가 시기 항목 키를 받는다(TASK-5 를 대신한다) | done | TASK-0m, TASK-4, TASK-16 | 4 |
| [TASK-18](./TASK-18.md) | TASK-17 을 막은 시험 고치기(시험 수정) | done | _N/A_ | 3 |
| [TASK-19](./TASK-19.md) | ADR-0027 새 판이 더한 판매 자리·앵커 주소 심볼과 진입 따라가기 관측 꼴을 타입 기본값 스텁으로 두고 시험 진입점이 판매 꺼짐 문맥을 받게 한다 | done | TASK-0m | 5 |
| [TASK-20](./TASK-20.md) | 진입 목적지·노출을 보는 TC 다섯을 판매 자리 기준으로 고쳐 쓰고 자동 TC 로 바뀐 TC-010·030 을 새로 써서 TASK-19 스텁 위에서 다섯은 assertion 으로 실패하고 두 baseline green 은 통과하는지 확인한다 | done | TASK-0m, TASK-19 | 5 |
| [TASK-21](./TASK-21.md) | 판매 자리를 실제로 그린 사지 않은 결과에만 시기 특징 바로 다음에 그 판매 자리와 같은 앵커 주소의 글자 링크 LuckDeepEntry 를 두고 앵커 주소·판매 자리 셈을 함께 쓴다(TASK-6 을 대신한다) | dropped | TASK-0m, TASK-17, TASK-20 | 4 |
| [TASK-22](./TASK-22.md) | ADR-0027 새 판이 더한 진입 금액 심볼 luckDeepEntryPriceLabel 과 진입 따라가기 관측 칸 entryPriceLabel·salePriceLabel 을 타입 기본값 스텁으로 둔다 | todo | TASK-0m | 4 |
| [TASK-23](./TASK-23.md) | TC-017 을 판매 자리 없는 렌더의 진입 0개와 접속 판매가 금액 기준으로 고쳐 쓰고 TC-019·028·029 의 진입 틀 머리 글·문맥 줄을 맞춰 TASK-22 스텁 위에서 넷 모두 assertion 으로 실패하는지 확인한다 | todo | TASK-0m, TASK-22 | 5 |
| [TASK-24](./TASK-24.md) | 판매 자리를 실제로 그린 사지 않은 결과에만 시기 특징 바로 다음에 그 판매 자리와 같은 앵커 주소의 글자 링크 LuckDeepEntry 를 두고 ko 진입 글의 금액을 같은 요청 판매 제안의 금액으로 적는다(TASK-21 을 대신한다) | todo | TASK-0m, TASK-17, TASK-23 | 5 |
| [TASK-25](./TASK-25.md) | TASK-24 을 막은 시험 고치기(시험 수정) | todo | _N/A_ | 3 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·시험 도움 모듈·Source 대응표)              [done]
  ↓
TASK-0d (지원 모듈·환경 확인)                            [done]
  ↓
TASK-0b (자동 TC 32개·골든 넷, red-first)                [done]
  ↓
TASK-0m [머지 게이트]                                    [done]
  ↓
TASK-1 (QA: 앞 에픽 인수 시험 정비)  ‖  TASK-9 (유형 분포 시험 도움 스텁)   [둘 다 done]
  ↓                                     ↓
  ↓                                  TASK-10 (QA: TC-034 고쳐 쓰기·TC-035)   [done]
  ↓                                     ↓
TASK-11 (E2·E3 재정의·경계 상수·배포 전제, TASK-2 를 대신한다)   [done, 시험 수정 TASK-12 done]
  ↓
TASK-3 (시기 문장·E2·E3 문장·유형 이름)   [done, 시험 수정 TASK-13 done]
  ↓
TASK-4 (기준 시각 인자화·kstYear)   [done]
  ↓
TASK-14 → TASK-15 → TASK-16 → TASK-17   [모두 done, 시험 수정 TASK-18 done]
  ↓
TASK-19 (판매 자리·앵커·진입 관측 스텁, 시험 진입점 salesOpen)   [done]
  ↓
TASK-20 (QA: TC-017·018·019·028·029 앞 판 고쳐 쓰기, TC-010·030 새로 쓰기)   [done]
  ↓
TASK-22 (진입 금액 심볼·관측 칸 둘 스텁)   (TASK-0m 만 선행)
  ↓
TASK-23 (QA: TC-017·019·028·029 새 판 고쳐 쓰기 red-first)
  ↓
TASK-24 (판매 자리 기준·접속 판매가 금액 luck-deep 진입, TASK-21 을 대신한다)
  ↓
TASK-7 (GA4 이벤트 셋)
  ↓
TASK-8 (배포 체크리스트)
```

- 크리티컬 패스: TASK-22 → 23 → 24 → 7 → 8. TASK-22 는 선행이 TASK-0m 하나라 바로 ready 다. 구현 웨이브가 한 줄인 까닭은 같은 파일을 차례로 고치기 때문이다: `apps/web/test-support/luck-deep-entry-flow.ts`·`timing-messages.ts`(22 → 24), `task6-`·`task7-result-flow` 인수 시험(23 → 24·7 이 읽음), `assemble.ts`·`ReactionList.tsx`·결과 페이지(24 → 7).
- QA 시험 정비를 앞에 둔 까닭: 엔지니어 PR 은 QA 경로를 고칠 수 없어, 앞 에픽 인수 시험을 정의 변경 앞뒤 모두 green 인 꼴로 고치는 TASK-1 과 새 판 TC 를 쓰는 QA task(TASK-10, TASK-15, TASK-20, TASK-23)를 그 TC 를 `tested-by` 로 가진 엔지니어 task 앞에 두었다. TASK-23 이 `authors` 로 가진 TC 넷을 `tested-by` 로 가진 끝나지 않은 엔지니어 task(TASK-24 의 017·019, TASK-7 의 028·029)는 모두 TASK-23 뒤다. TASK-20 이 쓴 018·030 은 새 판에서 글자가 그대로라 TASK-7 이 그대로 받는다. 앞 에픽 렌더 골든처럼 엔지니어 변경 뒤에만 다시 뽑을 수 있는 QA 시험은 하네스의 시험 수정 경로(`needs_test_fix` → TASK-12·13·18 꼴)가 맡는다.
- 사람 대기: 상류 확인 요청(N절)의 답, TASK-2·5·6·21 의 열린 PR 닫기, TASK-8 체크리스트를 따른 운영자의 배포(S6 는 열리지 않는다). device_manual TC 가 없어 S5 서명 대기는 없다.

### TC 와 파일 배치

TASK-0b 는 TC 를 그 TC 를 `tested-by` 로 가진 task 별 파일에 나눴다(`plan-qa-07`). 파일 머리 공통 단언은 그 task 와 선행 task 가 채우는 값만 견준다(TASK-0b 2절 「파일 나누기」). 파일 이름의 `task2-`·`task5-`·`task6-` 는 처음 이름 그대로이고 그 TC 를 가진 task 는 TASK-11·17·24 다. TASK-15 가 고쳐 쓰는 TC 일곱의 「화면 유형 이름」 머리 단언(TASK-16 몫 값)과 TASK-20 이 고쳐 쓴 TC-017·018·019 의 `FOREIGN_SALE_COUNTRY` 머리 단언, TASK-23 이 TC-017 에 두는 「진입 글의 금액」·틀 채우기 머리 단언(셋 다 TASK-24 몫 값)은 파일 머리가 아니라 그 TC 테스트 몸체 첫머리에 둔다(TASK-15·20·23 2절). TC-010 은 `task4-fixed-reference-tests.test.ts`, TC-030 은 GA4 대역 머리 단언이 없는 `task7-ga4-script-failure.test.tsx` 에 새로 둔다(TASK-20 2절).

| task | tested-by TC | oracle | 파일 머리 공통 단언 |
|---|---|---|---|
| TASK-11 (done) | 002·003·004·005·013·034·035 | integration | 기준 시각 셋 ISO 값 |
| TASK-11 (done) | 006·007 | golden | 골든 머리 칸 |
| TASK-16 (TASK-11·3·4 가 앞 판으로 green) | 001·009·015·033 | integration | 기준 시각 값, 지원 언어 판(몸체 첫머리: 화면 유형 이름) |
| TASK-16 (TASK-4 가 앞 판으로 green) | 012 | golden | 골든 머리 칸, 영어 켬 |
| TASK-4 (done) | 008·011 | integration | 기준 시각 값 |
| TASK-4 (done) | 010 | integration(baseline green, TASK-20 이 씀) | 골든 머리 칸 |
| TASK-17 (done) | 014·016·020·021·024 | integration | 시기 문장 문구, 지원 언어 판, 영어 켬(020·021 몸체 첫머리: 화면 유형 이름) |
| TASK-24 | 017·019 | integration | 시기 문장·진입 틀, 영어 켬(몸체 첫머리: `FOREIGN_SALE_COUNTRY`, 017 은 진입 글의 금액·틀 채우기도) |
| TASK-7 | 018·022·023·025·026·028·029 | widget | GA4 대역(`result_section_view`), 시기 문장·진입 문구(018 몸체 첫머리: `FOREIGN_SALE_COUNTRY`) |
| TASK-7 | 027·031·032 | widget | GA4 대역(`checkout_view`, baseline green) |
| TASK-7 | 030 | widget(baseline green, TASK-20 이 씀) | 없음(GA4 대역을 놓지 않는다) |
| TASK-8 | 033·034·035(배포 전 확인 1 근거) | integration | — |

TC 를 쓰는 task(`authors`): TASK-0b 가 자동 TC 32개(001~009·011~029·031~034)를 썼고, TASK-10 이 034 를 새 판으로 고쳐 쓰고 035 를 썼으며, TASK-15 가 001·009·012·015·020·021·033 을 새 판으로 고쳐 썼고, TASK-20 이 017·018·019·028·029 를 판매 자리 기준 판으로 고쳐 쓰고 자동 TC 가 된 010·030 을 처음 썼으며, TASK-23 이 017·019·028·029 를 Q-e2-e3-54-23-08·09 답을 받은 새 판으로 고쳐 쓴다.

### 커버리지

| 대상 | task V |
|---|---|
| REQ-e2-e3-54-23-001, NFR-e2-e3-54-23-01 | TASK-11(TC-001·033 앞 판), TASK-16(TC-001·033 새 판) |
| REQ-e2-e3-54-23-002 | TASK-11(TC-002) |
| REQ-e2-e3-54-23-003 | TASK-11(TC-003·004) |
| REQ-e2-e3-54-23-004 | TASK-11(TC-005·006) |
| REQ-e2-e3-54-23-005 | TASK-11(TC-007) |
| REQ-e2-e3-54-23-006 | TASK-4(TC-008·009·010), TASK-16(TC-009 새 판), TASK-20(TC-010 자동 판, baseline green) |
| REQ-e2-e3-54-23-007 | TASK-4(TC-011) |
| REQ-e2-e3-54-23-008 | TASK-4(TC-012 앞 판), TASK-16(TC-012 새 판) |
| REQ-e2-e3-54-23-009 | TASK-11(TC-013) |
| REQ-e2-e3-54-23-010 | TASK-3(문장 사전), TASK-17(TC-014) |
| REQ-e2-e3-54-23-011 | TASK-3(TC-015 앞 판), TASK-16(TC-015 새 판, 앞말 글) |
| REQ-e2-e3-54-23-012, UX-e2-e3-54-23-02 | TASK-17(TC-016), TASK-7(TC-026) |
| REQ-e2-e3-54-23-013, UX-e2-e3-54-23-01 | TASK-17(TC-014), TASK-24(TC-017·019), TASK-7(TC-018) |
| REQ-e2-e3-54-23-014 | TASK-17(TC-020) |
| REQ-e2-e3-54-23-015 | TASK-17(TC-021), TASK-7(TC-022·023) |
| REQ-e2-e3-54-23-016 | TASK-17(TC-024), TASK-7(TC-025) |
| REQ-e2-e3-54-23-017 | TASK-7(TC-026) |
| REQ-e2-e3-54-23-018 | TASK-7(TC-018) |
| REQ-e2-e3-54-23-019 | TASK-7(TC-027) |
| REQ-e2-e3-54-23-020 | TASK-7(TC-023·028) |
| REQ-e2-e3-54-23-021 | TASK-7(TC-029·030) |
| REQ-e2-e3-54-23-022 | TASK-7(TC-031·032) |
| NFR-e2-e3-54-23-02 | TASK-11(TC-034·035) |
| AC-e2-e3-54-23-001~007 | TASK-11(TC-002~007), TASK-16(TC-001) |
| AC-e2-e3-54-23-008~011 | TASK-4(TC-008·010·011), TASK-16(TC-009·012) |
| AC-e2-e3-54-23-012 | TASK-11(TC-013) |
| AC-e2-e3-54-23-013·015·018·019·020 | TASK-17(TC-014·016·020·021·024) |
| AC-e2-e3-54-23-014 | TASK-16(TC-015) |
| AC-e2-e3-54-23-016·017 | TASK-24(TC-017·019) |
| AC-e2-e3-54-23-022 | TASK-7(TC-018) |
| AC-e2-e3-54-23-019~026 | TASK-7(TC-018·022·023·025~032) |
| AC-e2-e3-54-23-027·028 | TASK-16(TC-033), TASK-11(TC-034), TASK-8(배포 전 확인 1) |
| AC-e2-e3-54-23-029 | TASK-11(TC-035), TASK-8(배포 전 확인 1 기록) |
| EVT-e2-e3-54-23-01~05(`observes`) | TASK-0b(TC-018·022·023·025·026·027 을 씀), TASK-7 의 V |

테스트 계획의 TC 35개(001~035)는 모두 어느 활성 task 의 V 에 있고 모두 자동 TC 다(새 판에 device_manual 이 없다). TASK-0b·10·15·20·23 이 쓴다(`authors`). `baseline: green` 은 TC-007·010·027·030·031·032 여섯이다. PRD 의 must AC 는 모두 위 표의 task V 에 있다. dropped 된 TASK-2·5·6·21 의 frontmatter 는 박제라 `status` 말고 고치지 않았고 그 `tested-by` 는 TASK-11·17·24 가 그대로 넘겨받았다(TASK-6 → 21 → 24).

## N. Notes

- 첫 계획(S4a 반복 1). 입력 사본에 `findings/` 가 없어 직전 findings 는 없다. questions.md 가 비어 있다.
- TASK-0c 를 만들지 않은 까닭: Source `.github/workflows/ci.yml` 에 CIC-0001(`CIC-0001 local gates`, `corepack pnpm test --exclude '**/acceptance/**'` 포함 다섯 명령)과 CIC-0002(`CIC-0002 acceptance`, JSON 리포터와 `ultra-acceptance-report` 업로드 포함)가 이미 있고 `pull_request` 트리거에 브랜치 필터가 없어 `epic/e2-e3-54-23` 로 가는 task PR 에서 돈다. ADR-0028 7절은 새 job·새 CIC 를 두지 않았고 인수 테스트는 이미 필수 체크에서 빠져 있어 `plan-infra-05` 는 해당 없다. 로컬 게이트 `ultra.config.json` 은 이 세션에서 읽을 수 없었고(작업 디렉토리 밖 심볼릭 링크) ADR-0028 7절의 「로컬 게이트와 차이 없다」(입력 사본 `settings/local-gates.json` 근거)를 따른다. 모든 task V 의 CIC-0001 명령은 그 다섯 줄이다.
- TASK-0d 를 만든 까닭: 테스트 계획이 integration 층을 TC 열아홉에 배정했다(`plan-qa-05`). nextjs 라 공유 설정 파일 대신 지원 모듈과 `env:` 테스트로 환경을 세운다.
- 웹 venture 기본 task(SEO 파일·지표 이벤트와 동의 배너·바닥 법적 링크, `plan-infra-08`)는 해당 없다. ADR-0028 7절이 release.json `target` 을 `none` 으로 적었다(기존 앱, S6 를 열지 않음). 지표 이벤트는 이 에픽 REQ 라 TASK-7 이 맡고 이벤트 TC 는 TASK-0b 에 있다(`plan-qa-06`). 동의 배너는 epic-20261102 것을 그대로 쓴다.
- epic root 의 전제(ADR-0028 7절): S4a 세션이 본 로컬 `epic/e2-e3-54-23` 에 `.github/workflows/ci.yml` 과 epic-20261102 코드(`apps/web/lib/analytics/*`, `apps/web/components/analytics/*`)가 있다. TASK-0a 가 원격 epic root 에서 다시 확인한다.
- risk 는 엔진 정의·기준 시각·결과 화면·이벤트를 건드리는 task(2·4·5·7·11)를 high, 문장·진입·체크리스트·정비·시험 고쳐 쓰기(1·3·6·8·10)를 medium, 시험 도움 스텁(9)을 low 로 적었다. 최종값은 단계 루프의 규칙이 정한다.
- 상류 확인 요청(엔지니어 → PO·QA·디자이너·사람). 계획은 기본값대로 두고 진행하되 답이 다르면 해당 task 를 blocked 로 둔다. 이 트랙은 질문 파일에 쓰지 않으므로 대화 세션이 옮긴다.
  1. ADR N절의 「TASK-0a 가 이 절에 적는다」·「구현 첫 task 가 이 절에 적는다」(PO·사람): S4b 는 Product 를 쓰지 못한다. TASK-0a 대응표와 TASK-11 의 경계 상수·세 묶음 유형 키 수·빠진 유형 키·인원 표는 PR 본문·구현 문서에 남기고 ADR-0026·0027 N절로 옮기는 일은 PO·사람 몫이다.
  2. ADR-0027 N절 상류 확인 요청 셋(처리방침 GA4 처리 항목 글, MET-e2-e3-54-23-03 측정 방법, 조건부 반응 항목 변화)은 S3 에서 열린 채 승인됐다. 계획은 제안 기본값((a) 처리방침 REQ 를 PRD 에 더함 — 이 계획에는 없음, (a) `type_changed` 그대로, (a) 그대로 둠)으로 짰다. 처리방침 글을 이 에픽에서 고치기로 하면 CR 로 REQ·AC·TC 가 생긴 뒤 task 를 더한다. TASK-8 체크리스트 「epic-20261102 운영 열림」 이 답을 근거로 적는다.
  3. 앞 에픽 인수 시험의 배치 단언(QA·PO, 테스트 계획 5절): result-expectation-gap 시험 가운데 「반응 묶음의 마지막 자식이 성격 특징 항목」 처럼 시기 항목이 끝에 오면 뜻이 깨지는 단언이 있으면 TASK-1 이 고치지 못하고 blocked 로 올린다. 그 에픽 테스트 계획의 CR 대상이다.
  4. GA4 대역 머리 단언과 `baseline: green` 의 충돌(QA, 테스트 계획 1절 「GA4 대역」·N절 7, 제안 표지 `[S3]`): 1절은 이벤트를 보는 widget TC 파일 머리에서 `trackEvent('result_section_view', …)` 1건을 먼저 단언하라고 했지만 `result_section_view` 는 TASK-7 전에는 허용 이름 밖이라 0건이다. 그래서 `baseline: green` 인 027·031·032 파일에서 그 단언을 그대로 두면 작성 직후 red 가 된다. 기본값: 그 세 파일은 같은 거짓 통과 막기를 이미 허용된 `checkout_view`(`product`=`luck-deep`) 1건으로 한다(TASK-0b 2절). 테스트 계획 1절에 이 예외를 적는 일은 QA·사람 몫이다.
  5. TC-018 의 자리(QA): TC-018 은 AC-016(진입)과 AC-022(`checkout_view`)를 함께 보고 GA4 대역을 쓴다. 진입 task(TASK-6) 단독으로는 GA4 머리 단언이 서지 않아 TASK-7 의 V 로 두었다. AC-016 의 진입 쪽은 TASK-6 의 TC-017 이 덮는다.
  6. 경계 상수 절차 실패(PO, ADR-0026 2.6 절차 4 새 판·N절): 다섯 후보 모두 성별을 넣은 집단이나 합친 표본에서 32 유형을 못 내면 TASK-11 이 blocked 로 올리고 범위 질문(`[S1]`)이 된다. 성별을 지운 집단만 31 이하인 것은 멈출 사유가 아니다.
- 2026-11-06 재계획(S4a 새 실행 반복 1). 입력 사본에 `findings/` 가 없다. 계기는 TASK-0b 의 blocked(PR #385, TC-e2-e3-54-23-002 가 스텁 위에서 통과해 `red_first_missing`)이고, S3 가 Q-e2-e3-54-23-01 답 「단언 더하기」 로 테스트 계획·ADR 을 고쳐 다시 승인됐다. 입력에서 바뀐 것과 계획에서 고친 것:
  1. 테스트 계획 TC-e2-e3-54-23-002 관측 결과(성별 있는 입력의 `saju` 가 null 이 아니고 성별 없는 입력은 null)와 ADR-0026 2.1 의 같은 계약: `context/TASK-2.md` 2·4절과 `context/TASK-0b.md` 1·4·5절, `context/TASK-0a.md` 2절 주석을 새 원문으로 고쳤다. 스텁(늘 `saju: null`)에서 TC-002 가 red 가 되어 TASK-0b V2 의 「28개 실패·4개 통과」 가 그대로 선다. 그래서 TASK-0b 본문은 바꾸지 않고 blocked 사유의 재개 조건(테스트 계획 수정)이 채워져 `status: todo` 로 되돌렸다. 워커는 PR #385 를 이어 받아 TC-002 단언을 새 원문대로 고친다.
  2. ADR-0026 2.9·ADR-0027 2.7·ADR-0028 7절 ④(필수 칸 `AxesResult.e2`·`e3`, `ResultReading.timing`·`typeKey`, `ResultBodyModel.timing`·`luckDeepEntryShown`, `assembleResultBody` 입력의 `luckDeepEntryShown` 과 기존 시험의 통째 비교·픽스처 고침): ADR 은 이 일을 TASK-0a 에 맡겼지만 TASK-0a 는 그 절이 생기기 전 판으로 돌아 머지됐다. `AxesResult.e2`·`e3` 는 이미 필수이고 CIC-0001 이 green 이라 남은 일이 없다. 결과 쪽 다섯 칸은 선택 칸으로 남아 있다(`assemble.ts` 26~39행, `result-reading-source.ts` 53·55행). 그래서 앞 에픽 인수 시험(QA 경로) 쪽 고침을 TASK-1 2절 「필수 칸 준비」·V5 로, 필수로 바꾸기와 비인수 시험 고침을 칸을 채우는 TASK-5(`timing`·`typeKey`)·TASK-6(`luckDeepEntryShown`) 2절 「필수 칸」·V3 로 나눴다. 순서는 TASK-1 → … → 5 → 6 이라 엔지니어 PR 이 QA 경로를 고칠 일이 없다. 원문은 `context/TASK-5.md` 5절과 `context/TASK-1.md` 6·7절에 실었다. `ReactionListProps.timingItem` 은 새 판대로 선택 칸이다(지금 Source 도 선택 칸).
  3. 화면 명세 UX-e2-e3-54-23-01 이 진입 글자를 16px 에서 14px 로 낮췄다(DESIGN.md `entry-link` 도 14px). TASK-6 2절의 글자 크기를 고치고 V3 에 확인을 더했다. 원문은 `context/TASK-6.md` 4절이다.
  4. ADR 임시 ID `9002` 가 `0027` 로 번호를 받았다. context 사본의 그 자리를 고쳤다.
  5. 모든 context 사본의 출처 해시를 입력 매니페스트의 `git_blob` 으로 바꾸고 각 파일 1절에 바뀐 발췌와 그대로인 발췌를 적었다.
  - 고친 task 는 아직 시작하지 않은 TASK-1·5·6 셋이고 각 N절에 고친 까닭을 적었다. done 인 TASK-0a·0d 본문은 고치지 않았다. TASK-1 의 검증 항목 수가 4 에서 5 로 늘었다. 구현 task 의 deps·`tested-by`·`authors` 와 TC 배정은 바뀌지 않았다.
  - 작업 디렉토리 루트의 `ultra.config.json` 은 Source 루트로 이어진 심볼릭 링크라 읽지도 고치지도 않았다(sdlc-plan 처리 절차 3).
- 2026-11-06 두 번째 재계획(S4a 새 실행 반복 1). 입력 사본에 `findings/` 가 없다. 계기는 TASK-2 의 blocked(`needs_human`: 배율 후보 다섯 모두 성별을 지운 집단 31 유형, `축적-축적-속전-심화-만기` 0명)이고 Q-e2-e3-54-23-02(`[S1]`) 답 「조건 낮추기」 로 PRD(NFR-e2-e3-54-23-02·AC-e2-e3-54-23-028 본문, 새 AC-e2-e3-54-23-029), ADR-0026(2.6 절차 1·3·4, 새 2.10, 6절 시험 도움 모듈 여섯 심볼·`calibrate-timing` 출력 꼴), ADR-0028(1·2·6절, 7절 CIC-0002 기록 줄 자리), 테스트 계획(TC-034 고침, 새 TC-035)이 다시 승인됐다. ADR-0027·화면 명세 배치·문구는 바뀌지 않았다. 계획에서 고친 것:
  1. TASK-2 를 dropped 로 두었다. 검증 기준(V2 「두 집단 모두 32」)과 멈춤 조건이 바뀌었는데 TASK-2 는 claim 되어 PR 이 열린 박제 문서라 본문을 고치지 않았다. frontmatter 는 `status` 만 바꿨다. 그 범위와 `implements`·`tested-by` 는 새 TASK-11(`supersedes: TASK-2`)이 넘겨받고 `tested-by` 에 TC-035 를 더했다. V2·V4 와 2절의 시험 도움 셈·`calibrate-timing` 출력 꼴·`apps/web/.gitignore`, 3절 멈춤 조건이 새 판이다.
  2. 새 판 TC-034 를 고쳐 쓰고 TC-035 를 쓰는 QA task TASK-10(`authors: [034, 035]`)과, 그 시험이 import·타입 검사로 깨지지 않게 새 시험 도움 심볼 여섯을 스텁으로 두는 엔지니어 task TASK-9 를 TASK-11 앞에 두었다. 진입 웨이브(TASK-0m)는 done 이고 다시 열지 않았다. 두 task 는 TASK-0m 뒤 구현 웨이브 task 다. ADR-0028 7절이 TASK-0a 에 맡긴 「뿌리 vitest 설정이 표준 출력을 거르지 않는지」 확인은 TASK-9 V4 로 옮겼다(S4a 가 본 `vitest.config.ts` 에는 `silent`·`onConsoleLog` 가 없다).
  3. TASK-3·8 의 `deps` 에서 TASK-2 를 TASK-11 로 바꿨다. TASK-8 은 `tested-by` 에 TC-035 를 더하고 2절 「배포 전제 시험」 근거와 V1 에 기록 줄을 더했다. TASK-3·4·5 의 회귀 목록에 TC-035 를 더하고 본문의 TASK-2 언급을 TASK-11 로 바꿨다. 셋 다 아직 시작하지 않은 task 다. TASK-6·7 본문은 바꾸지 않았다.
  4. context: 새 `context/TASK-9.md`·`TASK-10.md`·`TASK-11.md` 를 썼다. `context/TASK-8.md` 의 배포 전 확인 1·6절 근거·TC-034 자리를 새 판으로 고쳤다. `context/TASK-3.md`~`TASK-7.md` 의 출처 해시를 새 판으로 바꿨다(발췌는 글자가 같다). done 인 task 의 context(0a·0b·0d·1)와 dropped 된 TASK-2 의 context 는 고치지 않았다. `context/TASK-2.md` 의 2.6 과 TC-034 는 앞 판이고 `context/TASK-11.md` 1절 표가 어느 절을 그대로 읽고 어느 절을 따르지 않는지 적는다.
  - 남은 위험: (ㄱ) dropped 된 TASK-2 와 TASK-10 이 둘 다 TC-034 를 잇는다(TASK-2 `tested-by`, TASK-10 `authors`). S4a 게이트가 dropped task 를 빼지 않으면 `tc_rewrite_unordered` WARNING 이 날 수 있다. TASK-2 는 claim 되지 않아 실행 경로에는 닿지 않는다. (ㄴ) TASK-2 의 열린 PR 을 닫는 일은 사람 몫이다. (ㄷ) 성별을 넣은 집단이 어느 배율에서 32 유형을 내는지는 TASK-2 워커가 적지 않아 아직 모른다. 다섯 후보 모두 안 되면 TASK-11 이 blocked 로 올린다(상류 확인 요청 6).
  - 작업 디렉토리 루트의 `ultra.config.json` 은 이번에도 Source 루트로 이어진 심볼릭 링크라 읽지도 고치지도 않았다. 새 task V 의 명령(`corepack pnpm …`, `rg -n …`, `git diff --name-only …`, `git status --porcelain …`)은 기존 task V 와 같은 접두다.
- 2026-11-06 S4a 새 실행 반복 1(세 번째 생산 세션). 입력 사본에 `findings/` 가 없다. 입력 매니페스트의 `git_blob` 이 두 번째 재계획이 쓴 context 출처 해시와 모두 같아 계획 구조(task·deps·TC 배정)는 그대로 두었다. TASK-10 2절에 TC-035 테스트 묶기 규칙 한 줄을 더했다. 스텁의 `typeCoveragePasses` 가 늘 `false` 라 판정 규칙 (다)·(라) 만 따로 둔 테스트가 스텁에서 통과해 V1 「모두 실패」 와 어긋나는 것을 막는다(`plan-qa-08`). 루트 `ultra.config.json` 은 이번에도 Source 루트로 이어진 심볼릭 링크라 읽지도 고치지도 않았다.
- 2026-11-07 세 번째 재계획(S4a 새 실행 반복 1). 입력 사본에 `findings/` 가 없다. 계기는 TASK-5 의 blocked(`needs_human`: 「유형 이름 앞말을 화면에서 지울지, TC-020·021 을 앞말 없는 입력으로 한정할지」, 앞 에픽 골든 4건 다시 뽑기)이고 S3 가 Q-e2-e3-54-23-03(`[S3]`) 답 「시험 고치기」 로 ADR-0026(1절 앞말 문단, 2.4 끝 줄 `yearCalendarSnapshot`, 새 2.11, 3절 Risks 두 줄, 6절 `TYPE_NAME_PREFIX_MIN_SPLITS`·`TYPE_NAME_PREFIXES`·`typeNamePrefix`·`shownTypeName`·`splitCountOf`·`TypeSnapshot.shownTypeName`·`YearCalendarSnapshot`·`yearCalendarSnapshot`), ADR-0027(6절 `ResultReading` 주석 한 줄), ADR-0028(7절 ⑤), 테스트 계획(TC-001·020·021 화면 유형 이름, TC-015 앞말 글, TC-033 한 줄, TC-009·012 운세 달력 묶음과 골든 칸 이름)을 다시 승인했다. PRD·UXDR-0021 배치·문구·analytics-spec 은 바뀌지 않았다. 계획에서 고친 것:
  1. TASK-5 를 dropped 로 두었다. claim 되어 blocked 된 박제 문서라 본문·deps 를 고치지 않고 frontmatter `status` 만 바꿨다. 그 범위와 `implements`·`tested-by` 는 새 TASK-17(`supersedes: TASK-5`)이 넘겨받고, 선행에 TASK-16 을 더했으며 V2 의 TC-020·021 설명과 2절의 유형 이름 칸·`typeSnapshot` 줄, 3절 시험 수정 경로가 새 판이다.
  2. 새 심볼 스텁 TASK-14(엔지니어, scaffold) → 바뀐 TC 일곱을 고쳐 쓰고 골든 `year-calendar.<locale>.json` 을 새 칸으로 다시 뽑는 TASK-15(QA, `authors` 일곱) → 앞말·갈림 수를 기준 시각 없이 셈하고 결과 읽기 유형 이름을 `shownTypeName` 으로 그리며 시험 도움 모듈을 채우는 TASK-16(엔지니어, `tested-by` 001·009·012·015·033) 순서로 두었다. TASK-9 → 10 → 11 과 같은 꼴이다. TASK-15 는 「화면 유형 이름」 머리 단언을 파일 머리가 아니라 그 TC 테스트 몸체 첫머리에 두어 같은 파일의 다른 TC 가 함께 red 가 되지 않게 했다(`plan-qa-07`).
  3. TASK-6 의 `deps` 와 3절에서 TASK-5 를 TASK-17 로 바꿨다(dropped 는 선행 완료로 세지 않는다). TASK-7 2·3절의 TASK-5 언급을 TASK-17 로 바꿨다. 둘 다 시작하지 않은 task 이고 V 는 그대로다. TASK-8 은 바꾸지 않았다(TC-033 을 고쳐 쓰는 TASK-15 가 TASK-8 의 간접 선행이다).
  4. context: 새 `context/TASK-14.md`(ADR-0026 2.11·2.4 끝 줄·6절 발췌와 S4a 가 본 앞말·갈림 수 Source 표)·`TASK-15.md`(새 판 TC 일곱과 1절 공통 규칙 원문)·`TASK-16.md`(ADR-0026 3절 Risks 두 줄, ADR-0028 7절 ⑤)·`TASK-17.md`(`context/TASK-5.md` 와의 차이 표)를 썼다. `context/TASK-5.md` 1절에 TC-020·021 이 낡았다는 줄 하나를 더했다. done task 의 context 는 고치지 않았다(그 안의 일곱 TC 앞 판 글은 `context/TASK-15.md` 를 따른다).
  5. 2절 표의 상태 칸을 task 파일에 맞췄다(TASK-3·4·9·10·11·12·13 done, TASK-5 dropped). TASK-12·13 은 하네스가 만든 시험 수정 task 다.
  - 남은 위험: (ㄱ) TASK-16·17 은 앞 에픽 렌더 골든(QA 소유)을 다시 깰 수 있다. 계획 단계에서 미리 고칠 수 없어(엔지니어 변경 뒤에만 다시 뽑을 수 있다) 하네스의 시험 수정 경로(`test_fix: auto`)에 맡긴다. (ㄴ) `splitCountOf` 를 출생 읽기로 세면 같은 기준 시각에서도 앞말이 바뀌는 결과가 생긴다. ADR-0026 3절이 막지 않기로 했고 TASK-16 이 덤프 20행에서 바뀐 수를 PR 에 적는다. (ㄷ) 골든을 다시 뽑는 커밋에 운세 달력 함수가 없으면 TASK-15 가 blocked 로 올린다. (ㄹ) TASK-5 의 열린 PR 을 닫는 일은 사람 몫이다. (ㅁ) dropped 된 TASK-5 와 TASK-15 가 둘 다 TC-020·021 을 잇는다(TASK-5 `tested-by`, TASK-15 `authors`). S4a 게이트가 dropped task 를 빼지 않으면 `tc_rewrite_unordered` WARNING 이 날 수 있다. TASK-5 는 claim 되지 않는다.
  - 작업 디렉토리 루트의 `ultra.config.json` 은 이번에도 Source 루트로 이어진 심볼릭 링크라 읽지도 고치지도 않았다. 새 task V 의 명령(`corepack pnpm …`, `rg -n …`, `git diff --name-only …`, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py …`)은 기존 task V 와 같은 접두다.
- 2026-11-10 네 번째 재계획(S4a 새 실행 반복 1). 입력 사본에 `findings/` 가 없다. 계기는 TASK-6 의 blocked(`needs_human`, PR #429)이고 S3 가 Q-e2-e3-54-23-04(진입은 기존 구매 버튼과 같은 앵커, 결제 폼 없음)·05(EU·영국 접속과 결제 확인 대기에서도 진입 숨김)·06(국내 판매 결과는 구매 버튼이 없어 진입 기준을 그 페이지가 실제로 그린 판매 자리로)·07(TC-010·030 에 `baseline: green`) 답으로 ADR-0027(2.3·2.4·2.7·6절: `luckDeepCheckoutHref`·`luckDeepCheckoutAnchorOf`·`LuckDeepSaleSpot`·`luckDeepSaleSpotOf`·`luckDeepEntryShownFor(view, saleCtx, saleSpot)`·`luckDeepEntryHref`·`LuckDeepEntryProps { href, label }`·`followLuckDeepEntryForTest` 새 관측), ADR-0028(7절 ⑥·「접속 나라와 구매 상태」), 테스트 계획(TC-017·018·019·028·029 판매 자리 기준, TC-010 integration·TC-030 widget 로 자동화하고 둘에 `baseline: green`, 1절 `BUY_BUTTON`·「판매 자리와 판매 갈래」·구매 상태, 골든 `fixed-reference-tests.json`)을 다시 승인했다. PRD·UXDR-0021 은 바뀌지 않았다. 계획에서 고친 것:
  1. TASK-6 을 dropped 로 두었다. claim 되어 blocked 된 박제 문서라 본문을 고치지 않고 frontmatter `status` 만 바꿨다. 그 범위와 `implements`·`tested-by` 는 새 TASK-21(`supersedes: TASK-6`)이 넘겨받는다. 2절의 목적지(앵커 주소)·노출 조건(`view`·`saleCtx`·`saleSpot`)·`luckDeepEntryHref` 필수 칸·`luck-deep-checkout-target.ts` 지우기, 3절 선행 TASK-20, V1·V2 의 새 TC 설명, V4 의 ⑥ 확인이 새 판이다.
  2. 새 심볼 스텁 TASK-19(엔지니어, scaffold) → 바뀐 TC 다섯을 고쳐 쓰고 TC-010·030 을 처음 쓰는 TASK-20(QA, `authors` 일곱) → TASK-21 순서로 두었다. TASK-9 → 10 → 11, TASK-14 → 15 → 16 과 같은 꼴이다. TASK-19 는 옛 인수 시험이 타입 검사에서 깨지지 않게 옛 심볼과 옛 칸을 남기고(더하기만 한다) TASK-21 이 지운다. 테스트 계획이 쓰는 시험 진입점 입력 `salesOpen` 이 Source(`sale-screens.tsx` 의 `SaleScreenInput`)에 없어 TASK-19 가 더한다.
  3. TASK-7 의 `deps` 와 3절에서 TASK-6 을 TASK-21 로 바꿨다(dropped 는 선행 완료로 세지 않는다). V2 의 TC-018 설명, V3 에 TC-030(baseline green), V5 에서 device 서명 준비를 지웠다. 시작하지 않은 task 이고 `tested-by`·2절 범위는 그대로다. TASK-8 은 바꾸지 않았다.
  4. context: 새 `context/TASK-19.md`·`TASK-20.md`·`TASK-21.md` 를 썼다. `context/TASK-7.md` 의 출처 해시를 새 판으로 바꾸고 TC-018·028·029·030 을 새 원문으로 바꿨다. done task 의 context 와 dropped 된 TASK-6 의 `context/TASK-6.md` 는 고치지 않았다(그 안의 앞 판 글은 `context/TASK-21.md` 를 따른다).
  5. 2절 표의 상태 칸을 task 파일에 맞췄다(TASK-14·15·16·17·18 done, TASK-6 dropped). TASK-18 은 하네스가 TASK-17 에 만든 시험 수정 task 다.
  - 상류 확인 요청 7(QA·사람, 제안 표지 `[S3:qa]`): 테스트 계획 TC-017 은 rA(P1)·rB(P2, 성별 없음)의 (결과, 로캘, 나라)·두 문맥 렌더마다 진입이 정확히 1개라고 한다. 그런데 rB 를 다른 브라우저가 국내 판매(`KR`)로 열면 결과 페이지가 결제 구획(열 해 흐름이 없음)도 성별 고르기(결과를 만든 브라우저에만)도 유료 안내 자리 구매 버튼(국내 판매라 `showOffer` 거짓)도 그리지 않는다(`genderPickView`, `page.tsx:226-244`). ADR-0027 2.3 은 판매 자리가 없으면 진입이 없다(`saleSpot !== null`)고 정했으므로 그 렌더의 단언은 TASK-21 뒤에도 설 수 없다. 선택지: (a) TC-017 의 그 렌더 기대를 「진입 0개」 로 고치거나 rB 의 다른 브라우저 국내 판매 렌더를 TC-019 의 「진입이 없어야 하는 것」 으로 옮긴다 / (b) 판매 자리가 없는 결과에도 진입을 그리도록 ADR-0027 2.3 을 고친다(눌러도 갈 판매 자리가 없어 Q-e2-e3-54-23-05·06 답과 어긋난다). 제안: (a). 계획은 그대로 두고 TASK-20 은 TC-017 을 원문대로 쓰되 그 렌더를 따로 된 `it` 로 나누며, TASK-21 은 그 렌더만 실패하면 `needs_human` 으로 멈춘다(TASK-20·21 3절). 답이 (a) 면 TASK-20 의 결과물을 시험 수정 경로로 고친다.
  - 상류 확인 요청 2 의 셋째(결과 페이지 안 결제 구획의 `checkout_view` 가 언제 나는가)는 국내 판매 결과의 진입이 같은 페이지 결제 구획으로 가게 되어 국내 판매 결과 전부에 걸린다. TASK-21 이 확인해 적고 TASK-7 V2 가 TC-018 출력 수를 PR 본문에 옮긴다.
  - 남은 위험: (ㄱ) `apps/web/components/global-launch/__tests__/sale-screens.tsx` 가 엔지니어 소유가 아니면 TASK-19 의 `salesOpen` 더하기가 `scope_violation` 이 된다. S4a 게이트 `task_owns_check` 가 계획 단계에서 잡는다. (ㄴ) 결제 확인 대기·환불됨 구매 기록을 결과 페이지에 넣는 대체가 지금 지원 모듈에 없어 TASK-20 이 넓힌다. (ㄷ) dropped 된 TASK-6 과 TASK-20 이 둘 다 TC-017·019 를 잇는다(TASK-6 `tested-by`, TASK-20 `authors`). S4a 게이트가 dropped task 를 빼지 않으면 `tc_rewrite_unordered` WARNING 이 날 수 있다. TASK-6 은 claim 되지 않는다. (ㄹ) TASK-6 의 열린 PR #429 를 닫는 일은 사람 몫이다.
  - 작업 디렉토리 루트의 `ultra.config.json` 은 이번에도 Source 루트로 이어진 심볼릭 링크라 읽지도 고치지도 않았다. 새 task V 의 명령(`corepack pnpm …`, `rg -n …`, `git diff …`, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py …`)은 기존 task V 와 같은 접두다.
- 2026-11-10 다섯 번째 재계획(S4a 새 실행 반복 1). 입력 사본에 `findings/` 가 없다. 계기는 TASK-21 의 blocked(`needs_human`)다. 워커가 적은 까닭은 셋이다: 성별 없는 결과를 국내 접속의 다른 브라우저가 연 렌더는 판매 자리가 없어 진입이 0개인데 TC-017 이 1개를 요구한다(앞 재계획의 상류 확인 요청 7), 국내 밖에서 한국어로 보는 진입 금액이 1,000원인데 판매가는 2,900원이라는 리뷰 차단 지적을 인수 시험이 1,000원으로 고정한다, 앞 에픽 골든(TC-seo-geo-aeo-010 과 global-launch 쪽 TC)이 red 다. S3 가 Q-e2-e3-54-23-08 답 「시험 기대를 링크 0개로 고침」·09 답 「링크를 판매가 2,900원에 맞춤」 으로 ADR-0027(2.3 판매 자리 없는 렌더 문단, 2.4 `{price}` 줄, 2.7 필수 칸 `luckDeepEntryLabel`, 4절 대안 I·J, 6절 `luckDeepEntryPriceLabel`·`ResultBodyModel.luckDeepEntryLabel`·관측 칸 `entryPriceLabel`·`salePriceLabel`), ADR-0028(7절 ④ 칸 목록·⑦·「접속 나라, 판매 자리와 구매 상태」), 테스트 계획(1절 「판매 자리가 없는 렌더」·「진입 글의 금액」·「문구」, TC-017 열여섯 조합과 금액 견줌, TC-019 진입 틀 머리 글, TC-028·029 문맥 줄)을 다시 승인했다. PRD·UXDR-0021·화면 명세는 바뀌지 않았다. 계획에서 고친 것:
  1. TASK-21 을 dropped 로 두었다. claim 되어 blocked 된 박제 문서라 본문을 고치지 않고 frontmatter `status` 만 바꿨다. 그 범위와 `implements`·`tested-by` 는 새 TASK-24(`supersedes: TASK-21`)가 넘겨받는다. 2절의 금액 글(`luckDeepEntryPriceLabel`, 판매 제안에서만)·필수 칸 `luckDeepEntryLabel`·관측 칸 둘·문맥을 스스로 바꾸지 않는 따라가기, 3절의 멈춤 조건(판매가가 같아 금액 견줌이 설 수 없음은 `needs_human`, 픽스처 갈래 어긋남과 앞 에픽 골든은 `needs_test_fix`), V1 의 새 TC 설명, 새 V4(금액이 판매 제안에서만 오는지와 ⑥·⑦ 기대값 줄)가 새 판이다. 검증 항목 수가 4 에서 5 로 늘었다.
  2. 새 심볼 스텁 TASK-22(엔지니어, scaffold) → 바뀐 TC 넷을 고쳐 쓰는 TASK-23(QA, `authors` 넷) → TASK-24 순서로 두었다. TASK-9 → 10 → 11, TASK-14 → 15 → 16, TASK-19 → 20 → 21 과 같은 꼴이다. TASK-22 는 관측 칸 둘과 금액 함수만 더한다. 필수 칸 `luckDeepEntryLabel` 은 스텁에 넣지 않고 채우는 TASK-24 가 기존 시험 고침(④)과 함께 더한다(인수 시험은 그 칸을 읽지 않는다).
  3. TASK-23 2절에 테스트 묶기 규칙을 두었다. 새 판 TC-017 의 「판매 자리 없는 렌더는 진입 0개」 와 「`saleSpot` 이 null 이면 0」 은 관측이 모두 `0`·`null` 인 스텁에서 그대로 통과한다. 그 단언만 담은 `it` 이 생기면 red-first 가 깨지므로 TC-017 의 모든 `it` 몸체 첫머리에서 금액·틀 채우기 머리 단언(스텁에서 실패)을 부르게 했다(`plan-qa-04`·`07`, TASK-10 의 묶기 규칙과 같은 까닭).
  4. TASK-7 의 `deps` 와 3절에서 TASK-21 을 TASK-24 로 바꿨다(dropped 는 선행 완료로 세지 않는다). 시작하지 않은 task 이고 `tested-by`·2절 범위·V 는 그대로다. TASK-8 은 바꾸지 않았다.
  5. context: 새 `context/TASK-22.md`·`TASK-23.md`·`TASK-24.md` 를 썼다. `context/TASK-24.md` 는 `context/TASK-21.md`·`TASK-19.md` 에서 바뀌지 않은 줄을 가리키고 바뀐 줄만 싣는다(읽는 순서 표). `context/TASK-7.md` 의 출처 해시를 새 판으로 바꾸고 TC-028·029 의 문맥 줄을 새 원문으로 바꿨다. done task 의 context(19·20)와 dropped 된 TASK-21 의 context 는 고치지 않았다(`context/TASK-20.md` 4절의 TC-017·019 는 앞 판이고 `context/TASK-23.md` 를 따른다).
  6. 2절 표의 상태 칸을 task 파일에 맞췄다(TASK-19·20 done, TASK-21 dropped).
  - 상류 확인 요청 7 은 Q-e2-e3-54-23-08 답으로 닫혔다(TC-017 이 그 렌더에 진입 0개를 기대한다).
  - 상류 확인 요청 8(PO·디자이너, 테스트 계획 N절 16 끝 줄을 옮긴다): PRD AC-e2-e3-54-23-016 문장을 「그 페이지가 luck-deep 판매 자리를 그린 사지 않은 결과」 로 고쳐 적을지는 PO 몫이고, 화면 명세 3절의 가격 예시 글 `(1,000원)` 과 keys.md `luck_deep_entry` 설명(판매 자리 없는 렌더가 빠져 있다)을 접속 판매가·판매 자리 기준으로 맞추는 일은 디자이너 트랙 몫이다. 계획은 ADR-0027·테스트 계획의 읽기대로 짰고 이 답을 기다리지 않는다.
  - 상류 확인 요청 2 의 셋째(결과 페이지 안 결제 구획의 `checkout_view` 가 언제 나는가)는 그대로 열려 있다. TASK-24 가 확인해 적고 TASK-7 V2 가 TC-018 출력 수를 PR 본문에 옮긴다.
  - ADR-0027 N절이 TASK-0a 에 맡긴 확인 가운데 새로 더해진 것(결제 화면 가격 칸의 금액 표기 함수와 금액 글을 떼어 낼 꼴, `FOREIGN_SALE_COUNTRY` 의 ko 판매가가 국내와 다른지)은 TASK-0a 가 done 이라 TASK-24 3절·V4 로 옮겼다. S4a 가 본 값은 `context/TASK-24.md` 5절이다.
  - 남은 위험: (ㄱ) TC-017 이 요구하는 렌더(rA 의 `ko` 네 조합 판매 자리 있음, rB 에 진입 있는 조합 하나 이상, 국내 판매 갈래에 `checkout_section` 하나 이상)가 실제 갈래로 나오는지는 구현 전이라 확인하지 못했다. 어긋나면 TASK-24 가 `needs_test_fix` 로 끝내고 시험 수정 경로가 픽스처를 바꾼다. (ㄴ) 진입이 생기면 앞 에픽 렌더 골든·인수 시험(TASK-21 워커가 적은 TC-seo-geo-aeo-010 등)이 다시 red 가 될 수 있다. 엔지니어 변경 뒤에만 다시 뽑을 수 있어 시험 수정 경로에 맡긴다. (ㄷ) dropped 된 TASK-6·21 과 TASK-23 이 둘 다 TC-017·019 를 잇는다(TASK-6·21 `tested-by`, TASK-23 `authors`). S4a 게이트가 dropped task 를 빼지 않으면 `tc_rewrite_unordered` WARNING 이 날 수 있다. 두 task 는 claim 되지 않는다. (ㄹ) TASK-21 의 열린 PR 을 닫는 일은 사람 몫이다. (ㅁ) `salePriceLabel` 을 결제 화면 가격 칸 렌더에서 읽지 않고 `luckDeepEntryPriceLabel` 로 만들면 같은 함수끼리 견줘 틀린 금액도 통과한다. TASK-24 2절이 그것을 금하고 `luckDeepEntryPriceLabel` 단위 시험(V4)이 기존 가격 표기 출력과 견준다.
  - 작업 디렉토리 루트의 `ultra.config.json` 은 이번에도 Source 루트로 이어진 심볼릭 링크라 읽지도 고치지도 않았다. 새 task V 의 명령(`corepack pnpm …`, `rg -n …`, `git diff …`, `python3 ~/.ai-config/scripts/sdlc/ui_lint.py …`)은 기존 task V 와 같은 접두다.
- S4b 워커는 Product 를 읽지 못해 설계 원문을 `context/` 스물네 파일과 brief.md 5절에 옮겼다. 원문과 다르면 원문이 이긴다. 첫 계획 세션이 읽은 Source 는 로컬 `epic/e2-e3-54-23`(`7734b7f6`)이고 `context/TASK-0a.md` 5절 값은 TASK-0a 가 원격 epic root 에서 다시 확인했다. 두 번째 재계획 세션은 epic root `caa97b6e`(TASK-1 머지) 작업 트리를 읽었다.
