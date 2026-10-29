<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-10-23
last-reviewed: 2026-10-28
status: active
epic-key: fortune-calendar
input-docs:
  - .planning/epics/fortune-calendar/brief.md
related:
  - .planning/epics/fortune-calendar/context/TASK-0a.md
  - .planning/epics/fortune-calendar/context/TASK-0b.md
  - .planning/epics/fortune-calendar/context/TASK-5.md
  - .planning/epics/open-to-unlock/tasks/INDEX.md
supersedes: null
superseded-by: null
---

# fortune-calendar — Task Index

## 1. 개요

궁합·결과 페이지에 KST 주(월요일 0시)와 해(1월 1일 0시) 축을 넣는다. 한국어 궁합 페이지 맨 앞에 체계가 그 주를 계산한 이번 주 한 줄 운세를 무료로 보이고 이번 주 상세(상세 풀이·데이트 코스·로또 번호 5게임)를 천 원 단건으로 팔며, 6축 점수 앞에 그해 궁합 문장을 더한다. 결과 페이지의 올해 운세를 그해 값으로 바꾸고 올해 상세를 해마다 판다. 결과에서 직장 그룹을 만들어 최대 10명이 자기 기준 일하는 방식 축 궁합을 보고 그룹 상세를 해 단위로 사며, 그룹이 지워지거나 산 멤버가 나가면 산 상세를 그때의 동료로 굳혀 결과 페이지에 남긴다. 세 새 상품은 open-to-unlock 의 열어보기·환불 규칙을 그대로 쓰고 결제를 시작한 시각의 기간을 산다. 이관 0006 이 구매 표를 다시 만들어 표 제약 `unique (product_id, target_id)` 를 유일 색인 `purchases_period_uq` 로 바꾸므로(Q-fortune-calendar-55 답) 같은 기간 키의 환불 안 된 구매는 하나뿐이고, 같은 기간을 거의 같이 시작한 두 결제는 한 주문 id 를 쓰며 두 번째 확인은 승인 없이 끝난다. 주소마다 주간 첫 열람을 남겨 운영 스크립트가 재열람 비율을 낸다. 진입 웨이브(TASK-0a·0b·0d)가 스텁·이관 0006·인수 테스트·테스트 환경을 깔고 머지 게이트 TASK-0m 뒤에 구현 task 열여덟(TASK-1~17·22)이 이번 주 → 올해 → 그룹 단계 순으로 돈다. 게이트 뒤 QA task TASK-18 이 Q-fortune-calendar-56 답으로 고친 테스트 계획(결제 시작 전제·seed 도우미 규칙·TC-fortune-calendar-005)에 인수 테스트를 맞추고 TASK-3 이 그 뒤에 선다. 같은 꼴로 QA task TASK-19 가 Q-fortune-calendar-57 답으로 고친 TC-fortune-calendar-010(스냅숏의 로또는 숫자 배열)에 인수 테스트를 맞추고 TASK-6 이 그 뒤에 선다. QA task TASK-20 은 Q-fortune-calendar-58 답으로 고친 TC-fortune-calendar-017·055·075(세 상품 `confirmPayment` 가 성공 때 산 기간 자리 주소 `redirectTo` 를 돌려줌)에 인수 테스트를 맞추고 TASK-7 이 그 뒤에 선다. QA task TASK-21 은 Q-fortune-calendar-59 답(개인 소축 원값 -2~+2 를 `subAxisPercent` 로 0~100 에 옮김)으로 바뀐 그룹 픽스처와 TC-fortune-calendar-032 에 인수 테스트를 맞추고 모듈 대체 없는 TC-fortune-calendar-088 을 쓰며 TASK-11 이 그 뒤에 선다. 같은 답이 더하라고 한 어댑터 task TASK-22 가 `PersonSource.subAxes` 몸체를 기존 결과 계산에 붙여 운영 경로에서 그룹 점수가 나오게 한다. 세 단계는 단계 표지 `FORTUNE_CALENDAR_PHASES` 로 따로 운영에 연다(ADR-0008).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0005~0008 2·6절과 ADR-0008 7절 원문, TASK-0a 가 확인할 Source 배치), [context/TASK-0b.md](../context/TASK-0b.md)(테스트 계획 원문), [context/TASK-5.md](../context/TASK-5.md)(화면 명세 01~09 의 보이는 문구와 Key 표 원문)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync fortune-calendar     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify fortune-calendar   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0005~0008 6절 공개 API 와 구매 표를 다시 만드는 이관 0006 을 epic root 에 스텁으로 두고 ADR N절이 맡긴 Source 배치를 확인해 적는다 | done | _N/A_ | 7 |
| [TASK-0b](./TASK-0b.md) | 테스트 계획의 자동 TC 83개를 인수 테스트로 쓰고 스텁 대상으로 assertion 실패를 확인한다 | done | TASK-0a, TASK-0d | 5 |
| [TASK-0d](./TASK-0d.md) | 인수 테스트가 함께 쓸 픽스처·모듈 대체·실행 환경 확인을 QA 경로 안에 둔다 | done | TASK-0a | 4 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·인수 테스트·테스트 환경)가 epic root 에 머지된 것을 확인하는 머지 게이트 | done | TASK-0a, TASK-0b, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | KST 주·해 판정과 일진·십신·개인 주 수 계산, 기준 시각과 사람 입력 포트를 순수 함수로 둔다 | done | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 이번 주 한 줄 운세·상세 풀이·데이트 코스·로또 번호와 올해·그해 문장의 사전과 생성 함수를 둔다 | done | TASK-0m, TASK-1 | 5 |
| [TASK-3](./TASK-3.md) | 구매 저장소에 기간 키·멤버 칸과 스냅숏을 더하고 결제 시작 때 서버 시각의 기간으로 결제 확인 전 행을 만들거나 다시 쓴다 | done | TASK-0m, TASK-1, TASK-18 | 6 |
| [TASK-4](./TASK-4.md) | 이번 주·올해 상세 자리를 기간까지 맞는 구매로 판정하고 열어보기가 열람 시각과 스냅숏을 남긴 뒤에만 본문을 돌려준다 | done | TASK-0m, TASK-1, TASK-2, TASK-3 | 5 |
| [TASK-5](./TASK-5.md) | 상세 자리·이번 주 영역·올해 영역의 공용 컴포넌트와 한국어 문구를 화면 명세대로 둔다 | done | TASK-0m, TASK-4 | 5 |
| [TASK-6](./TASK-6.md) | 한국어 궁합 페이지 맨 앞에 이번 주 영역·이번 주 상세 자리·지난 주 목록을, 6축 점수 바로 앞에 그해 궁합 문장을 조립한다 | done | TASK-0m, TASK-4, TASK-5, TASK-19 | 5 |
| [TASK-7](./TASK-7.md) | 기존 결제 시작·확인·복귀에 세 상품 갈래를 붙이고 이번 주·올해 상세 결제 화면과 로또 문구 시험을 둔다 | done | TASK-0m, TASK-3, TASK-5, TASK-6, TASK-20 | 8 |
| [TASK-8](./TASK-8.md) | 한국어 결과 페이지의 기존 올해 문장 자리에 올해 영역·올해 상세 자리·지난해 목록을 조립한다 | done | TASK-0m, TASK-4, TASK-5, TASK-7 | 5 |
| [TASK-9](./TASK-9.md) | 궁합·결과 페이지가 주간 첫 열람을 주소·주마다 한 행으로 남기고 운영 스크립트가 주간·해 단위 재열람 비율과 빠진 월요일을 낸다 | todo | TASK-0m, TASK-1, TASK-6, TASK-8 | 5 |
| [TASK-10](./TASK-10.md) | 배포 체크리스트에 이관·로또 대조·세 단계 배포·개정 방침 대조·운영 항목·배포 뒤 서명 칸을 둔다 | done | TASK-0m | 4 |
| [TASK-11](./TASK-11.md) | 그룹 저장소 세 구현과 소유 쿠키 판정·결과 만들기 포트·결과 지우기 정리, 일하는 방식 축 계산을 둔다 | todo | TASK-0m, TASK-1, TASK-21 | 5 |
| [TASK-12](./TASK-12.md) | 그룹 상세 본문을 해와 상관없는 축 부분과 그 판의 해 요령 부분으로 나눠 만들고 본문 길을 하나로 모은다 | todo | TASK-0m, TASK-2, TASK-4, TASK-11 | 4 |
| [TASK-13](./TASK-13.md) | 그룹 만들기·들어오기·나가기·지우기 route handler 넷과 굳히기, 그룹 상세의 결제 시작·확인·열어보기 접근을 둔다 | todo | TASK-0m, TASK-3, TASK-4, TASK-11, TASK-12 | 5 |
| [TASK-14](./TASK-14.md) | 그룹 자리·들어오기·그룹 페이지·남은 판의 화면 컴포넌트와 그룹 문구를 처리 중·실패·확인 창 규칙대로 둔다 | todo | TASK-0m, TASK-5, TASK-13 | 4 |
| [TASK-15](./TASK-15.md) | 그룹 페이지·들어오기 페이지를 그룹 없음·들어오기·멤버 세 갈래로 조립하고 간단판 카드와 그룹 동작, 주간 열람 기록을 붙인다 | todo | TASK-0m, TASK-9, TASK-13, TASK-14 | 6 |
| [TASK-16](./TASK-16.md) | 그룹 페이지의 내 기준 그룹 상세 자리를 축 부분과 요령 부분으로 판정해 붙이고 지난해 요령·그룹 상세 결제 화면·결제 복귀의 그룹 갈래를 둔다 | todo | TASK-0m, TASK-7, TASK-8, TASK-15 | 6 |
| [TASK-17](./TASK-17.md) | 한국어 결과 페이지에 그룹 자리(만들기·지금 든 그룹 링크)와 남은 그룹 상세 자리를 붙이고 세 상품의 한국어가 아닌 화면·환불 흐름을 끝까지 맞춘다 | todo | TASK-0m, TASK-8, TASK-9, TASK-16 | 6 |
| [TASK-18](./TASK-18.md) | Q-fortune-calendar-56 답대로 고친 테스트 계획에 맞춰 TC-fortune-calendar-005 와 기간 행 seed 도우미, 결제 시작을 바로 부르는 TC 의 전제를 고친다 | done | TASK-0m | 5 |
| [TASK-19](./TASK-19.md) | Q-fortune-calendar-57 답대로 고친 테스트 계획에 맞춰 TC-fortune-calendar-010 의 스냅숏 단언을 숫자 배열 꼴로 고치고 TC-fortune-calendar-013 을 대조한다 | done | TASK-0m | 4 |
| [TASK-20](./TASK-20.md) | Q-fortune-calendar-58 답대로 고친 테스트 계획에 맞춰 TC-fortune-calendar-017·055·075 가 세 상품 `confirmPayment` 의 `redirectTo` 를 보게 고친다 | done | TASK-0m | 4 |
| [TASK-21](./TASK-21.md) | Q-fortune-calendar-59 답대로 고친 테스트 계획에 맞춰 그룹 픽스처를 소축 원값으로 바꾸고 TC-fortune-calendar-032 를 고치며 TC-fortune-calendar-088 을 쓴다 | todo | TASK-0m | 4 |
| [TASK-22](./TASK-22.md) | `PersonSource.subAxes` 몸체를 기존 결과 계산의 개인 소축 원값에 붙여 운영 경로에서 그룹 점수가 나오게 한다 | todo | TASK-0m, TASK-1, TASK-11, TASK-15, TASK-21 | 4 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
[전제, 끝남] open-to-unlock 이 든 main(0b079c8)을 epic/fortune-calendar 에 머지(4c52d73)
  ↓
TASK-0a (스텁·구매 표 다시 만드는 이관 0006·충돌 대상 SQL 고침·Source 배치 확인)
  ↓
TASK-0d (테스트 환경)
  ↓
TASK-0b (인수 테스트 83개)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (기간·계산)  ‖  TASK-10 (배포 체크리스트)  ‖  TASK-18 (인수 테스트 고침, QA)  ‖  TASK-21 (그룹 픽스처 원값·TC-032 고침·TC-088, QA, 0m)
  ↓
TASK-2 (콘텐츠)  ‖  TASK-3 (구매 저장소·결제 시작, 1·18)  ‖  TASK-11 (그룹 저장소·축·소축 옮기기, 1·21)
  ↓
TASK-4 (상세 자리 판정·열어보기, 2·3)
  ↓
TASK-5 (공용 컴포넌트)  ‖  TASK-12 (그룹 상세 본문, 2·4·11)  ‖  TASK-19 (TC-010 고침, QA, 0m)  ‖  TASK-20 (TC-017·055·075 고침, QA, 0m)
  ↓                          ↓
TASK-6 (궁합 페이지, 4·5·19)    TASK-13 (그룹 동작, 3·4·11·12)
  ↓                          ↓
TASK-7 (결제 연결·승인 전 확인·복귀 주소 반환·결제 화면, 6·20)  ‖  TASK-14 (그룹 컴포넌트, 5·13)
  ↓
TASK-8 (결과 페이지 올해)
  ↓
TASK-9 (열람 기록·재열람 집계, 6·8)
  ↓
TASK-15 (그룹 페이지·들어오기, 9·13·14)
  ↓
TASK-16 (그룹 상세 자리·그룹 결제, 7·8·15)  ‖  TASK-22 (`subAxes` 어댑터, 11·15·21)
  ↓
TASK-17 (결과 페이지 그룹 자리·남은 판, 8·9·16)
```

- 크리티컬 패스: TASK-0a → TASK-0d → TASK-0b → TASK-0m → TASK-1 → TASK-3 → TASK-4 → TASK-5 → TASK-6 → TASK-7 → TASK-8 → TASK-9 → TASK-15 → TASK-16 → TASK-17.
- 끝난 것(2026-10-28 판): TASK-0a·0b·0d·0m·1~8·10·18·19·20 이 done 이다. 남은 크리티컬 패스는 TASK-9 → TASK-15 → TASK-16 → TASK-17 이고, 그룹 쪽 선행 줄은 TASK-21 → TASK-11 → TASK-12·13 → TASK-14 → TASK-15 다.
- 단계와 task: 이번 주 단계는 TASK-1~7·9·10·18·19·20, 올해 단계는 TASK-8, 그룹 단계는 TASK-11~17·21·22 다. 단계 표지가 닫힌 단계의 코드를 운영에서 닫아 두므로 머지 순서와 운영 공개 순서는 따로다(ADR-0008 2절).
- 사람 대기: TASK-0m 머지, TASK-0a·3 이 ADR 결정을 바꿔야 하는 Source 사실(일진식, 소유 쿠키 꼴, 결제 시작이 행을 만드는지, 결제 대행사의 한 주문 id 한 번 승인과 승인 안 한 주문 id 재요청, D1 이관 트랜잭션)을 찾으면 그 상류 수정, TASK-7 머지 전 포트원 확인(`context/TASK-0a.md` 5절 행 22. TASK-0a 가 "미확인" 으로 남겼고 사람이 연동 문서 구절이나 시험 결제 기록으로 두 성질을 "예" 로 적는다. 하나라도 "아니오" 면 TASK-3·7 을 spec_gap 으로 돌린다), 배포 순서 0(TASK-0a 가 고친 `lib/db/d1.ts` 충돌 대상 SQL 커밋을 이관 0006 운영 적용 전에 단계 표지 없이 운영에 배포), TASK-10 의 대조와 배포 뒤 서명, 그룹 단계 운영 배포 전 TASK-22 머지 확인(머지 전이면 운영 그룹 카드에 점수가 나오지 않는다).

### 커버리지

| 대상 | task V |
|---|---|
| REQ-fortune-calendar-001·002·016 | TASK-1, TASK-6(001), TASK-4(016) |
| REQ-fortune-calendar-010~013, NFR-fortune-calendar-01 | TASK-2, TASK-6(013), TASK-7(012) |
| REQ-fortune-calendar-003·006~009·014·039·040·044 | TASK-6, TASK-4(008·009·014), TASK-3·7(006) |
| REQ-fortune-calendar-004·005·018·042, NFR-fortune-calendar-02 | TASK-3, TASK-7, TASK-16(042) |
| REQ-fortune-calendar-017·019~021·043 | TASK-8, TASK-2(017), TASK-4(019·021) |
| REQ-fortune-calendar-015·034, NFR-fortune-calendar-03 | TASK-10 |
| REQ-fortune-calendar-036~038, NFR-fortune-calendar-04·05 | TASK-9, TASK-15(036·NFR-05), TASK-10(NFR-04) |
| REQ-fortune-calendar-022~024·026·028~030·032·050·055·065 | TASK-11, TASK-13, TASK-15, TASK-17(022·065), TASK-22(026) |
| REQ-fortune-calendar-025·031·035·045·049·057·059·061 | TASK-15, TASK-2(045), TASK-16(059), TASK-22(045) |
| REQ-fortune-calendar-027·046~048·051·058·064 | TASK-16, TASK-12(048·064), TASK-17(058) |
| REQ-fortune-calendar-033·060 | TASK-14 |
| REQ-fortune-calendar-041·052~054·056·062·063 | TASK-17, TASK-6·8(041), TASK-13(062·063) |
| UX-fortune-calendar-01·03 | TASK-5, TASK-6(01), TASK-8(03) |
| UX-fortune-calendar-02·04 | TASK-7 |
| UX-fortune-calendar-05·06·07·09 | TASK-14, TASK-15(06·07), TASK-16(07), TASK-17(05·09) |
| UX-fortune-calendar-08 | TASK-16 |
| TC-fortune-calendar-001~018 | TASK-1(002), TASK-2(012), TASK-3(005), TASK-4(015), TASK-5(018), TASK-6(001·003·007·008·009·010·011·013·016), TASK-7(004·014·017), TASK-16(006) |
| TC-fortune-calendar-019·042·052·053(device_manual) | TASK-10 |
| TC-fortune-calendar-020~026·049·050·056 | TASK-4(020), TASK-3(022), TASK-8(021·023·024·025·026·049·050·056) |
| TC-fortune-calendar-027~041·043 | TASK-11(032), TASK-13(038), TASK-14(028·039·040), TASK-15(029·030·031·035·036·037·041·043), TASK-16(033·034), TASK-17(027) |
| TC-fortune-calendar-044~048·054·055·057·058 | TASK-15(044·058), TASK-9(045·046·047·054), TASK-6(048·057), TASK-16(055) |
| TC-fortune-calendar-051·059~081 | TASK-17(051·059·065~067·069·071·075~080), TASK-16(060·061·064·072), TASK-15(062·063·070·074), TASK-13(068), TASK-14(073), TASK-12(081) |
| TC-fortune-calendar-082~088 | TASK-2(082), TASK-7(083), TASK-15(084·085), TASK-17(086), TASK-14(087), TASK-22(088) |

테스트 계획의 TC 88개는 모두 어느 task 의 V 에 있다. 자동 TC 84개 가운데 83개는 TASK-0b 가 쓰고 새 TC-fortune-calendar-088 은 TASK-21 이 쓴다(`authors`. Q-fortune-calendar-56 답으로 다시 쓰는 TC-fortune-calendar-005 는 TASK-18, Q-fortune-calendar-57 답으로 다시 쓰는 TC-fortune-calendar-010 은 TASK-19, Q-fortune-calendar-58 답으로 다시 쓰는 TC-fortune-calendar-017·055·075 는 TASK-20, Q-fortune-calendar-59 답으로 다시 쓰는 TC-fortune-calendar-032 는 TASK-21 의 `authors` 에도 있다), device_manual TC 넷(019·042·052·053)은 TASK-10 의 V 가 서명 근거 칸을 맡는다. 승인된 PRD 의 AC-fortune-calendar-001~075 는 모두 그 AC 를 verifies 하는 TC 가 하나 이상 있고(테스트 계획 N절 11) 그 TC 가 위 task V 에 있으므로, must AC 전부와 should AC(should REQ 를 refines 하는 AC-fortune-calendar-006·031·033·061·063·065·066, should NFR 의 AC-fortune-calendar-045)가 모두 어느 task V 에 든다. TC-fortune-calendar-017 의 `verifies` 에 더해진 AC-fortune-calendar-005 는 TC-fortune-calendar-005·006 이 이미 덮고 있고 TASK-7 V 에서도 덮인다.

## N. Notes

- 이 판(2026-10-28 S4a 다섯째 다시 돌기, 반복 1, 직전 findings 없음): S4b TASK-11(PR #130) 워커가 개인 소축 값이 -2~+2 실수라 ADR-0007 의 "소축 값(0~100)의 평균" 과 맞지 않고 `PersonSource.subAxes` 를 채우는 task 가 없다는 것을 찾아 `needs_human` 으로 멈췄다. `[S3]` 질문 Q-fortune-calendar-59 의 답("0~100 으로 옮김": `(v + 2) × 25` 를 설계에 적고 `subAxes` 를 채우는 task 를 더함)으로 ADR-0007 2절(소축 값 옮기기·한 사람의 축 값)·3절 리스크 두 줄·6절 `work-axes.ts`·N절, ADR-0005 6절 `SubAxisValues`·`subAxes` 주석, 테스트 계획 1절 그룹 픽스처(원값)·TC-fortune-calendar-032·새 TC-fortune-calendar-088·N절 2·4·17 이 바뀌었다. ADR-0008 은 7절(CIC-0002 인수 리포트 단계, 이미 epic root 59e64ef 로 들어감)과 배포 명세 줄이 바뀌었고 2·6절은 이 계획에 닿는 변경이 없다고 보았다. 바꾼 것: 새 QA task TASK-21(그룹 픽스처를 원값으로, TC-fortune-calendar-032 를 바뀐 원문으로, TC-fortune-calendar-088 새로 씀. TASK-0b·0d 는 done 이라 다시 열지 않았다), 새 엔지니어 task TASK-22(`PersonSource.subAxes` 어댑터 몸체와 ADR-0007 3절 리스크의 모듈 대체 없는 단위 시험, TC-fortune-calendar-088 의 `tested-by`), TASK-11(in_progress → todo, deps 에 TASK-21, 범위에 `subAxisPercent`·`SubAxisRangeError`·범위 상수, V1 을 바뀐 TC 원문으로, `person-source.ts` 몸체는 제외), `context/TASK-0a.md`(ADR-0007 2절 두 항목·6절 `work-axes.ts`, ADR-0005 6절 주석 둘, ADR-0008 7절 CIC-0002·운영 항목·배포 명세 줄, 출처 sha, 5절 행 2 확인값과 새 행 27), `context/TASK-0b.md`(1절 그룹 픽스처 문단·표, TC-fortune-calendar-032, TC-fortune-calendar-088, N절 2·4·17, 출처 sha), 이 INDEX 의 상태 칸을 task 파일에 맞춤(TASK-7·8·20 done, TASK-11 todo). 지운 task 는 없다.
  - TC-fortune-calendar-088 은 그룹 페이지 카드까지 렌더하므로 green 이 되는 마지막 task 는 TASK-15 뒤다. 그래서 TASK-22 를 TASK-15 뒤에 두고 TC 를 그 task 의 `tested-by` 에만 두었다(아래 "green 이 되는 마지막 task" 규칙). TASK-15 의 deps 와 V 는 바꾸지 않았다. 그 task 의 TC 는 `person-source` 를 모듈 대체한다.
  - 그룹 픽스처를 쓰는 다른 TC(058·060·061·073·081 등)는 옮긴 축 값이 같아 기대값이 그대로다. 그 TC 를 V 로 가진 TASK-12~17 은 TASK-11 을 거쳐 TASK-21 뒤에 서므로 deps 를 더하지 않았다.
  - TASK-22 머지 전에 그룹 단계를 운영에 열면 카드에 점수가 나오지 않는다. 배포 체크리스트(TASK-10, done)는 고치지 않고 위 사람 대기 줄에 그룹 단계 배포 전 확인으로 적었다.
- 2026-10-27 S4a 다시 돌기(반복 1, 직전 findings 없음): 아래 넷째 판의 산출물이 승인되지 않은 채 작업 트리에 남아 있어 이번 입력 사본과 다시 견줬다. ADR-0006(ad7fbd73…)·ADR-0008(11b9b217…)·테스트 계획(f9f24a48…)은 `context/TASK-0a.md`·`context/TASK-0b.md` 의 출처 sha 와 같고, Q-fortune-calendar-58 뒤의 새 `[S3]` 답이나 PRD·화면 명세 변경이 없다. 그래서 TASK-20·7·16·17 과 두 context 사본을 그대로 두고 task 를 더하거나 지우지 않았다.
- 앞 판(2026-10-24 S4a 넷째 다시 돌기, 반복 1, 직전 findings 없음): S4b TASK-7(PR #139)이 독립 검토 차단(`review_block`, PC 팝업 결제처럼 결제 대행사 화면이 결제 화면 밖에서 끝나면 결제가 확인돼도 결제 화면에 머묾, REQ-fortune-calendar-042)으로 멈췄고, 그 고침(세 상품 `confirmPayment` 가 성공 때 `{ redirectTo }` 를 돌려줌)이 TC-fortune-calendar-017 (나)의 `toEqual({})` 에 걸려 `tc_mismatch` 로 다시 멈췄다. `[S3]` 질문 Q-fortune-calendar-58 의 답(성공 반환값에 복귀 주소를 싣고 테스트 계획을 고침)으로 ADR-0006 1·2절(결제 확인 서버 액션의 복귀 주소)·5절·6절(`periodConfirmRedirect`·`PeriodConfirmPaymentActionResult`·`confirmPayment`·결제 복귀 route 주석)·N절, ADR-0008 7절 한 문장, 테스트 계획 TC-fortune-calendar-017 (나)·055 (마)·075 (가)·5절·N절 4·16 이 바뀌었다. 바꾼 것: 새 QA task TASK-20(머지된 세 TC 의 인수 테스트를 바뀐 원문에 맞춤. TASK-0b 는 done 이라 다시 열지 않았다), TASK-7(blocked → todo, deps 에 TASK-20, 범위에 `redirectTo` 반환·결제 화면 `window.location.assign`·`periodConfirmRedirect` 의 week·year 갈래, V3·V6 단언, 새 V7 이동 widget 시험, CIC-0001 항목을 V8 로), TASK-16(`periodConfirmRedirect` 의 group-deep 갈래, V4 에 TC-fortune-calendar-055 (마)), TASK-17(V3 에 TC-fortune-calendar-075 (가)의 `redirectTo`), `context/TASK-0a.md`(ADR-0006 2절 항목 하나·6절 주석, ADR-0008 7절 한 문장, 출처 sha), `context/TASK-0b.md`(세 TC·5절·N절 4·16, 출처 sha), 이 INDEX 의 상태 칸을 task 파일에 맞춤(TASK-6·19 done). 지운 task 는 없다. TASK-16·17 은 TASK-7 을 거쳐 TASK-20 뒤에 서므로 deps 를 더하지 않았다. 테스트 계획 N절 4 의 결제 화면 이동 widget TC 는 계획에 없어 TASK-7 V7 은 TC 가 아닌 비인수 단위 시험이다.
- 앞 판(2026-10-24 S4a 셋째 다시 돌기, 반복 1, 직전 findings 없음): S4b TASK-6 워커가 `needs_human` 으로 멈췄다(TC-fortune-calendar-010 인수 테스트가 스냅숏 JSON 안에서 화면 로또 글자를 찾는데 설계는 로또를 숫자 배열로 담음). `[S3]` 질문 Q-fortune-calendar-57 의 답(테스트 계획을 고치고 설계는 그대로)으로 테스트 계획 TC-fortune-calendar-010·013 관측 결과·N절 2·15 와 ADR-0006 1·2절 스냅숏 꼴·5절·6절 주석·N절, ADR-0008 7절 한 문장이 바뀌었다. 바꾼 것: 새 QA task TASK-19(머지된 TC-fortune-calendar-010 단언을 숫자 배열 꼴로 고치고 TC-fortune-calendar-013 을 대조. TASK-0b 는 done 이라 다시 열지 않았다. TC-fortune-calendar-013 파일은 이미 `lottoLines(…).map(formatLottoLine)` 과 견주어 바뀐 원문과 같다고 보았다), TASK-6(blocked → todo, deps 에 TASK-19, V2 문장, Notes), `context/TASK-0b.md`(두 TC 관측 결과·N절 2·15, 출처 sha), `context/TASK-0a.md`(ADR-0006 2절 스냅숏 꼴 항목·6절 주석 셋, ADR-0008 7절 한 문장, 출처 sha), 이 INDEX 의 상태 칸을 task 파일에 맞춤(TASK-3·4·5·18 done). 지운 task 는 없다. 결정이 바뀌지 않아 done 인 TASK-3·4·5 의 구현(스냅숏을 `PeriodDeepBody` JSON 으로 넣음)은 그대로 맞다.
- 앞 판(2026-10-23 S4a 둘째 다시 돌기, 반복 1, 직전 findings 없음): S4b TASK-3(PR #129)이 `needs_human` 으로 멈췄다(TC-fortune-calendar-005 가 단계 표지를 열지 않고 없는 궁합으로 `started` 를 기대함, 인수 시험 도우미가 결제 확인 전 행을 `findPeriodPurchase` 로 다시 읽음, 포트원 확인이 남음). `[S3]` 질문 Q-fortune-calendar-56 의 답(테스트 계획을 고치고 설계는 그대로)으로 테스트 계획 1절·TC-fortune-calendar-005·N절 4·14 와 ADR-0006 2절 판정 차례·대상 존재, 6절 주석, ADR-0008 7절 한 줄이 바뀌었다. 바꾼 것: 새 QA task TASK-18(머지된 인수 테스트와 지원 모듈을 바뀐 테스트 계획에 맞춤. TASK-0b·0d 는 done 이라 다시 열지 않았다), TASK-3(blocked → todo, deps 에 TASK-18, 판정 차례와 대상 확인을 부르는 쪽에 둠, 포트원 확인을 TASK-7 머지 전 사람 확인으로 옮김, V1·V4), TASK-7(`unlockReport` 의 week-deep·year-deep 대상 확인, 포트원 사람 확인 조건, V6), `context/TASK-0b.md`(테스트 계획 바뀐 곳과 출처 sha), `context/TASK-0a.md`(ADR-0006 2절 두 줄·6절 주석 둘, ADR-0008 7절 한 줄, 출처 sha, 5절 행 26), 이 INDEX 의 상태 칸을 task 파일에 맞춤. 지운 task 는 없다. 포트원 확인(행 22)은 저장소 코드가 그 성질에 기대지 않고 결제 대행사 승인을 부르는 것은 TASK-7 이라, ADR-0006 3절 리스크의 "아니오면 spec_gap" 은 그대로 두고 확인 시점만 TASK-7 머지 전으로 정했다.
- 앞 판(2026-10-23 S4a 다시 돌기, 반복 1, 직전 findings 없음): 승인됐던 INDEX(5f137ce) 뒤 S4b TASK-0a 가 `spec_gap`(구매 표 `unique (product_id, target_id)`)으로 멈췄고, `[S3]` 질문 Q-fortune-calendar-55 의 답(이관 0006 에서 구매 표를 다시 만들어 유일 색인으로 바꿈)으로 ADR-0006·0008 과 테스트 계획이 고쳐졌다. 바뀐 설계에 맞춰 고친 것: TASK-0a(이관 다시 만들기, `lib/db/d1.ts` 충돌 대상 SQL 의 두 스키마 꼴 고침, 비인수 칸 비교 시험 둘의 `sqliteD1UpTo(5)` 묶기, 다시 만들기 저장소 시험, 새 확인 항목, `todo` 로 되돌림), TASK-3(`createPendingPeriodPurchase` 의 `created`·`reused`·`already_bought`, 세 구현의 유일성 판정, `precheckPeriodPayment`, 파일 저장소 키), TASK-6·7(TC-fortune-calendar-008 을 TASK-3 에서 TASK-6 으로, 017 을 TASK-6 에서 TASK-7 로 옮김. 둘 다 그 TC 가 green 이 되는 마지막 task 다), TASK-7(`confirmPayment` 의 승인 전 확인), TASK-10(배포 순서 0 과 이관 전후 행 수), TASK-0d·0b(세 구매 저장소 도우미와 승인 호출 대역, TASK-0d 의 TC-open-to-unlock-058 비교 DB 묶기), TASK-4 Notes, `context/TASK-0a.md`(ADR-0006·0008 원문과 출처 sha, 5절 확인 항목 21~25, 6절 Source 관찰), `context/TASK-0b.md`(테스트 계획 원문의 바뀐 1·2·4·5·N절). 새 task 와 지운 task 는 없다.
- TASK-0c 를 두지 않은 이유: 대상 저장소에 CI 가 있다(sdlc-plan 처리 절차 3의 "CI 가 없을 때만" 이 아니다). ADR-0008 7절은 이 에픽이 새 CI 체크와 job 을 두지 않고 ADR-0003 7절의 CIC-0001(필수, `--exclude '**/acceptance/**'`)·CIC-0002(비필수 acceptance)를 그대로 쓴다고 정했다. 계획 세션이 본 epic root(4c52d73)의 `.github/workflows/ci.yml` 에 두 job 이 있고 브랜치 필터 없는 `pull_request` 트리거라 epic root 로 가는 PR 에서 돈다. TASK-0a V1 이 착수 커밋에서 두 job 과 로컬 `ultra.config.json` 게이트가 ADR-0008 7절과 같은지 다시 본다. 다르면 open-to-unlock TASK-0c 의 결함이라 이 계획을 고쳐 인프라 task 를 더한다(plan-infra-05). `purchases` 다시 만들기를 지키는 시험은 ADR-0008 7절대로 `acceptance` 디렉터리 밖에 두어 필수 CIC-0001 에서 돈다(TASK-0a V6).
- 상류 전제: 이 에픽은 open-to-unlock 이 만든 ADR-0001~0004 의 모듈(`PurchaseStore`·`markOpened`·환불 스크립트·결제 화면 다섯 요소)과 이관 0005 위에 선다. 그 전제 머지는 끝났다(4c52d73). PRD N절 A-fortune-calendar-06 대로, 올해 단계(TASK-8 까지)가 2026-12-28 목표일 안에 epic root 에 머지되기 어려워 보이면 사람에게 출시 순서를 다시 묻는다. 2026-10-23 기준으로 올해 단계 머지까지 남은 task 는 진입 웨이브 넷(0a·0b·0d·0m)과 TASK-1~8 여덟이다.
- 상류 확인 요청(테스트 계획 N절 5·6, ADR-0007 N절)은 계획이 권고대로 두고 진행한다. 세 사전의 판 안 순번 식은 TASK-2 가 ADR-0005 2절 문장 안에서 정해 적고, 그룹 상세 결제 화면 noindex 는 TASK-16 이 결제 화면 route 의 `generateMetadata` 로 둔다. 새 페이지 둘의 첫 로딩 표시는 기존 `loading.tsx` 꼴(TASK-15)이다. 답이 다르면 해당 task 를 blocked 로 두고 고친다.
- 각 TC 는 green 이 되는 마지막 task 의 `tested-by` 에 둔다. 앞선 task 가 같은 TC 의 일부 단언을 먼저 통과시켜도 그 task 의 V 로 두지 않고 Notes 에 적었다(예: TASK-1 N절의 TC-fortune-calendar-001·020, TASK-3 N절의 TC-fortune-calendar-008·017).
- S4b 워커는 Product 를 읽지 못해 설계·테스트 계획·화면 명세 원문을 `context/` 세 파일에 옮겼다. 원문과 다르면 원문이 이긴다.
- 다른 에픽·기존 파일: TASK-0a 는 open-to-unlock 이 둔 환불 스크립트 진입점의 상품 id 거르기에 세 상품 id 를 더하고(ADR-0006 2절 환불), 기존 `apps/web/lib/db/d1.ts` `recordPurchase` 의 충돌 대상 SQL 을 고치며(ADR-0008 배포 순서 0), open-to-unlock 이 둔 비인수 칸 비교 시험 둘을 `sqliteD1UpTo(5)` 로 묶는다. open-to-unlock 인수 시험 TC-open-to-unlock-058 의 같은 묶기는 ADR-0008 7절이 TASK-0a 의 같은 PR 로 적었지만 QA 경로(`integration_test/acceptance/**`)라 엔지니어 task 가 고치면 S4b 소유 범위 검증에 걸리므로 QA task TASK-0d 가 TASK-0m 전에 고친다. 그 사이 red 는 비필수 CIC-0002 의 그 TC 하나다(TASK-0a N절).
