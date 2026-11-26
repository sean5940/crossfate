<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-11-01
last-reviewed: 2026-11-27
status: active
epic-key: result-expectation-gap
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
related:
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
  - .planning/epics/result-expectation-gap/context/TASK-23.md
  - .planning/epics/result-expectation-gap/context/TASK-27.md
  - .planning/epics/result-expectation-gap/context/TASK-28.md
  - .planning/epics/result-expectation-gap/context/TASK-29.md
  - .planning/epics/result-expectation-gap/context/TASK-30.md
  - .planning/epics/result-expectation-gap/context/TASK-31.md
  - .planning/epics/result-expectation-gap/context/TASK-32.md
  - .planning/epics/result-expectation-gap/context/TASK-33.md
supersedes: null
superseded-by: null
---

# result-expectation-gap — Task Index

## 1. 개요

개인 무료 결과 페이지의 첫머리를 그 결과의 올해 운세 글을 문장으로 나눈 앞쪽 1~3줄 요약(출생 시각이 없으면 같은 칸 안 정확도 안내 한 줄)으로 바꾸고 바로 뒤에 유료 안내 자리, 그 아래 유형 이름·그림을 두며 나머지 구획은 한 가지 모양으로 접는다(ADR-0016, UXDR-0015). 결과를 만든 브라우저에서만 성격 설명 특징 문장 3~4개에 맞다·아니다를 고르게 하고 항목마다 마지막 선택만 서버에 남기며, 결과를 지우면 반응도 지운다(ADR-0017, UXDR-0016). 운영자는 저장소 기록만으로 반응 집계와 무료 결과 대비 luck-deep 결제 비율을 센다(ADR-0018). 한국어 결과 문장 글만 다시 쓰고 판정·고른 자리·영어 글은 골든으로 지킨다(ADR-0019). 처리방침에 반응 기록 항목을 더해 한 배포로 내고 그 배포 시각 D 로 앞뒤 기간을 견준다(ADR-0020, UXDR-0017).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0016~0020 2·6절 원문, N절 확인 항목, ADR-0020 7절, S4a 가 Source 에서 본 것), [context/TASK-0b.md](../context/TASK-0b.md)(테스트 계획 원문, TC 와 task 짝)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync result-expectation-gap     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify result-expectation-gap   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0016~0020 6절의 새 모듈을 타입 기본값 스텁으로 두고 반응 표 이관과 시험 진입점 둘을 더하며 ADR N절이 맡긴 Source 대응을 적는다 | done | _N/A_ | 6 |
| [TASK-0b](./TASK-0b.md) | 테스트 계획의 자동 TC 32개를 인수 테스트로 쓰고 바꾸기 전 유료 안내 자리 골든을 뽑아 스텁 대상으로 assertion 실패하는지 확인한다 | done | TASK-0a, TASK-0d | 5 |
| [TASK-0d](./TASK-0d.md) | 결과 읽기 픽스처·브라우저 문맥·저장소 대체·반응 다리·HTML 도우미를 QA 경로의 지원 모듈로 두고 테스트 실행 환경을 확인한다 | done | TASK-0a | 3 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브(스텁·인수 테스트·테스트 환경)가 epic root 에 머지된 것을 확인하는 머지 게이트 | done | TASK-0a, TASK-0b, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 결과 읽기 어댑터와 운세 요약·반응 항목·항목 키 고르기를 짓고 바꾸기 전 선택 골든을 뽑아 커밋한다 | done | TASK-0m | 5 |
| [TASK-2](./TASK-2.md) | 반응 저장소 세 구현과 창작자 판정, `POST /api/result-reactions` 를 짓고 결과를 지우는 모든 길이 그 결과의 반응을 같은 묶음에서 지우게 한다 | done | TASK-0m, TASK-1 | 5 |
| [TASK-3](./TASK-3.md) | 접힌 구획 목록과 불러오는 중 표시를 클라이언트 컴포넌트로 짓고 결과 화면 새 문구를 문구 파일에 둔다 | done | TASK-0m, TASK-1 | 4 |
| [TASK-4](./TASK-4.md) | 반응 항목 묶음을 응답 뒤에만 바뀌는 눌림 버튼 두 개로 짓고 진행 중·오류·오프라인 상태와 문구를 둔다 | done | TASK-0m, TASK-1, TASK-2 | 5 |
| [TASK-5](./TASK-5.md) | 결과 페이지를 운세 요약 → 유료 안내 자리 → 유형 이름·그림 → (창작자만) 반응 항목 → 접힌 구획 순서로 조립하고 다른 브라우저 응답에서 반응 묶음을 뺀다 | done | TASK-0m, TASK-1, TASK-2, TASK-3, TASK-4, TASK-14, TASK-15, TASK-17 | 6 |
| [TASK-6](./TASK-6.md) | 운영자 스크립트 `reaction-tally`·`conversion-rate` 와 그 순수 계산을 짓고 전환 대조가 이 에픽 전부터 있던 칸만 읽게 한다 | done | TASK-0m, TASK-2, TASK-12 | 4 |
| [TASK-7](./TASK-7.md) | 개인정보처리방침 지금 판 본문에 결과 반응 기록 항목을 별도 문구 파일에서 끼워 그리고 개정일과 지난 판을 처리한다 | done | TASK-0m, TASK-10 | 4 |
| [TASK-8](./TASK-8.md) | 무료 개인 결과 한국어 문장 사전의 글만 짧고 구체적으로 다시 쓰고 문체 규칙 표와 위반 0 단위 시험을 같은 PR 에 둔다 | done | TASK-0m, TASK-1 | 5 |
| [TASK-9](./TASK-9.md) | 배포 체크리스트에 이관·배포 전 확인·한 배포와 D·배포 뒤 확인·P·전환 대조·다시 묻기 항목을 둔다 | done | TASK-0m | 4 |
| [TASK-10](./TASK-10.md) | global-launch 의 공통 영어 판이 epic root 에 든 뒤 TC-result-expectation-gap-029 를 ko·en 둘 다 통과 조건으로 다시 쓴다 | done | TASK-0m | 4 |
| [TASK-11](./TASK-11.md) | 배포 체크리스트에 「영어 개인정보처리방침 열림」 항목을 더하고 epic root 의 main 머지와 D 를 그 항목에 묶는다 | done | TASK-0m, TASK-9 | 4 |
| [TASK-12](./TASK-12.md) | TC-result-expectation-gap-020·022 를 테스트 결제 기준값 999 판 글로 다시 쓴다 | done | TASK-0m | 4 |
| [TASK-13](./TASK-13.md) | 배포 체크리스트의 테스트 결제 기준값을 999 로 고쳐 실판매가 1000원 구매를 실구매로 읽게 한다 | done | TASK-0m, TASK-11 | 4 |
| [TASK-14](./TASK-14.md) | 운세 요약을 올해 운세 글 문장 나누기로 바꾸고 결과 읽기·결과 문구·조립 모델의 꼴을 ADR-0016 새 판에 맞추며 올해 운세 글 문장 수와 기존 정확도 안내를 센다 | done | TASK-0m, TASK-1, TASK-3, TASK-8 | 5 |
| [TASK-15](./TASK-15.md) | 결과 페이지 인수 시험을 Q-30~33 뒤 판 글로 다시 쓰고 영어 문맥·읽기 변형 도우미를 두며 유료 안내 자리 골든을 지금 main 판 `ko` 세 상태로 다시 뽑는다 | done | TASK-0m, TASK-14 | 4 |
| [TASK-16](./TASK-16.md) | 결과 페이지 새 배치로 깨진 다른 에픽 인수 시험의 위치·접힘 밖 노출 단언만 새 배치에 맞추고 고친 단언 목록을 남긴다 | done | TASK-5 | 4 |
| [TASK-17](./TASK-17.md) | 결과 페이지 인수 시험을 Q-34·35 뒤 판 글로 다시 쓴다 — 판매가 닫힌 `en` 은 사지 않은 결과만 유료 안내 자리를 빼고 산 결과는 자리를 두며, 구획 기대 목록을 읽기에서 만들고, 사지 않음 골든을 결과 아이디가 든 렌더로 다시 뽑는다 | done | TASK-0m, TASK-15, TASK-18 | 4 |
| [TASK-18](./TASK-18.md) | 결제 진입 제출 관측 도우미 `submitPaidCheckoutEntryForTest` 를 지어 결과 페이지가 넘기는 값으로 운영 `unlockReport` 를 한 번 부르고 결제창 요청 값의 상품 id·대상 id 를 돌려준다 | done | TASK-0m | 4 |
| [TASK-19](./TASK-19.md) | 결과 페이지 인수 시험을 2026-11-13 판 글로 다시 쓴다 — ADR-0027·0029 가 더한 시기 특징 덩어리·묶음 접힘·안내 카드를 받아들이고, AC 가 정하지 않은 상대 순서 단언을 걷으며, 유료 안내 자리 골든과 결제 화면 진입 골든을 epic root 가 마지막으로 받아들인 main 커밋에서 다시 뽑는다 | dropped | TASK-0m | 5 |
| [TASK-20](./TASK-20.md) | main(ADR-0027·0029)을 들인 epic root 에서 결제 진입 관측 도우미를 안내 카드 링크 → 결제 화면 길로 옮기고, 결과 페이지가 2026-11-13 판 TC 를 지키게 맞추되 결과 본문 순서와 처음 펼침은 바꾸지 않는다 | dropped | TASK-0m, TASK-19 | 4 |
| [TASK-21](./TASK-21.md) | 배포 체크리스트 「배포 빌드 확인」 이 골든을 다시 뽑은 뒤 에픽의 커밋도 `baseCommit` 출처로 받게 고친다 | done | TASK-0m | 4 |
| [TASK-22](./TASK-22.md) | 결과 페이지 인수 시험을 epic root 기준 2026-11-13 판 글로 맞춘다 — ADR-0027 의 시기 특징 덩어리를 받아들이고 AC 가 정하지 않은 상대 순서 단언을 걷으며 유료 안내 자리 골든을 지금 merge-base 에서 다시 뽑는다 | done | TASK-0m | 5 |
| [TASK-23](./TASK-23.md) | 폭 1024 이상 배치의 새 모듈 `layout.ts`·`ResultPageFrame.tsx` 를 타입 기본값 스텁으로 두고 `ResultBodyProps.layout` 선택 칸을 더한다 | done | TASK-0m | 4 |
| [TASK-24](./TASK-24.md) | TC-result-expectation-gap-036(폭 1024 이상 배치 마크업 계약)을 스텁 대상으로 assertion 실패하게 쓰고 TC-035 (3) 을 틀 요소 기준으로 고쳐 지금 판에서도 green 으로 둔다 | done | TASK-0m, TASK-23 | 5 |
| [TASK-25](./TASK-25.md) | 결과 페이지를 폭 1024 이상 두 단 배치(`ResultPageFrame`·`data-result-layout`·격자 클래스)로 구현하고 판정 함수와 폭 실측 스크립트를 짓는다 | in_progress | TASK-0m, TASK-23, TASK-24 | 6 |
| [TASK-26](./TASK-26.md) | 결과 페이지 틀 마크업(`data-result-layout`·`data-result-part`·클래스)이 더해져 깨진 인수 시험의 통째 마크업 비교 단언만 새 마크업에 맞추고 고친 단언 목록을 남긴다 | todo | TASK-0m, TASK-25 | 4 |
| [TASK-27](./TASK-27.md) | TASK-25 을 막은 QA 소유 시험을 테스트 계획대로 고친다(시험 수정) | done | _N/A_ | 3 |
| [TASK-28](./TASK-28.md) | TC-result-expectation-gap-003 의 처음 접힘 단언을 2026-11-25 판 글(성격 설명 포함 모두 접힘, 조건 없음)로 되돌려 지금 epic root 에서 assertion 으로 실패하게 둔다 | done | TASK-0m | 5 |
| [TASK-29](./TASK-29.md) | TC-result-expectation-gap-003·004 를 Q-40 뒤 판 글(구획 3개 이상이고 성격 설명 구획이 있으면 그 한 구획만 처음부터 펼침)로 다시 쓰고 TC-005 의 전제를 같은 묶음으로 옮긴다 | done | TASK-0m | 7 |
| [TASK-30](./TASK-30.md) | `FoldedSectionList` 가 옛 입력 `sections` 를 받던 갈래를 걷어 입력 꼴을 ADR-0016 6절(`groups` 하나)에 맞춘다 | done | TASK-0m, TASK-29 | 6 |
| [TASK-31](./TASK-31.md) | 유료 안내 자리 골든 셋의 기준 커밋을 지금 merge-base 와 대조하고 다르면 그 커밋에서 다시 뽑아 본문이 그대로인지 확인한다 | blocked | TASK-0m | 5 |
| [TASK-32](./TASK-32.md) | TC-result-expectation-gap-035 (3) 에 서비스 이름 줄을 세지 않는 조건 (ㄷ) 과 대조 마크업 (e)~(j) 를 더한다 | todo | TASK-0m, TASK-25 | 5 |
| [TASK-33](./TASK-33.md) | 결과 페이지와 불러오는 중 표시의 머리 칸 맨 앞에 서비스 이름 줄(`ResultServiceNameLine`)을 두고 모양 상수 `CALM_SERVICE_NAME_LINE` 을 더한다 | todo | TASK-0m, TASK-25, TASK-32 | 7 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁·이관 0006·시험 진입점·Source 대응표)
  ↓
TASK-0d (지원 모듈·env 테스트)
  ↓
TASK-0b (자동 TC 32개·유료 안내 자리 골든)
  ↓
TASK-0m [머지 게이트]
  ↓
TASK-1 (결과 읽기·고르기·선택 골든)  ‖  TASK-9 (체크리스트)  ‖  TASK-12 (TC-020·022 다시 쓰기, QA)  ‖  [global-launch GLOBAL.en 이 main·epic root 에 듦: 사람 대기] → TASK-10 (TC-029 다시 쓰기, QA)
  ↓
TASK-2 (반응 저장소·API·결과 지우기)  ‖  TASK-3 (접힘·불러오는 중, TASK-1 뒤)  ‖  TASK-8 (한국어 다시 쓰기, TASK-1 뒤)  ‖  TASK-11 (체크리스트 영어 열림 항목, TASK-9 뒤)  ‖  TASK-7 (처리방침, TASK-10 뒤)
  ↓
TASK-4 (반응 항목 화면)  ‖  TASK-6 (운영 스크립트, TASK-2·12 뒤)  ‖  TASK-13 (체크리스트 기준값 999, TASK-11 뒤)  ‖  TASK-14 (운세 요약 문장 나누기·새 꼴, TASK-1·3·8 뒤)
  ↓
TASK-15 (결과 페이지 인수 TC 다시 쓰기·영어 문맥·ko 골든, QA, TASK-14 뒤)  ‖  TASK-18 (결제 진입 제출 관측 도우미, TASK-0m 뒤)
  ↓
TASK-17 (Q-34~38 뒤 판 인수 TC·지금 렌더 그대로 사지 않음 골든, QA, TASK-15·18 뒤)
  ↓
TASK-5 (결과 페이지 조립, TASK-1·2·3·4·14·15·17 뒤)
  ↓
TASK-16 (다른 에픽 인수 시험의 위치·접힘 단언 맞추기, QA, TASK-5 뒤)
  ↓
TASK-22 (epic root 기준 2026-11-13 판 결과 페이지 인수 TC·골든 맞추기, QA, green 으로 끝남)  ‖  TASK-21 (체크리스트 배포 빌드 확인 갈래, done)
  [TASK-19·20 은 ADR-0029 코드가 main 에 들었다는 틀린 전제라 dropped]
  ↓
TASK-23 (폭 1024 이상 배치 스텁, 엔지니어, TASK-0m 뒤, 앞 task 와 독립, done)
  ↓
TASK-24 (TC-036 작성·TC-035 (3) 수정, QA, done)
  ↓
TASK-28 (TC-003 처음 접힘을 앞 판 AC 글대로, QA, done. Q-40 으로 AC 가 바뀌어 TASK-29 가 대신한다)
  ↓
TASK-27 (TC-035 를 Q-40 뒤 판 글로·TC-global-launch-023 의 틀 속성 떼기, QA 시험 수정, TASK-25 PR 가지 위, 하네스가 만듦)  ‖  TASK-29 (TC-003·004 를 Q-40 뒤 판 글로·TC-005 전제, QA, epic root, green 으로 끝남)  ‖  TASK-31 (유료 안내 자리 골든 기준 커밋 대조, QA, epic root)
  ↓
TASK-25 (두 단 배치 구현·폭 실측 스크립트, 엔지니어, TASK-27 이 그 가지에 머지된 뒤 다시 검증)  ‖  TASK-30 (`FoldedSectionList` 옛 `sections` 갈래 걷기, 엔지니어, TASK-29 뒤)
  ↓
TASK-26 (틀 마크업으로 깨진 인수 시험의 통째 비교 단언 맞추기, QA, TASK-25 뒤)  ‖  TASK-32 (TC-035 (3) 서비스 이름 줄 조건 (ㄷ), QA, TASK-25 뒤, green 으로 끝남)
  ↓
TASK-33 (서비스 이름 줄 부품·`CALM_SERVICE_NAME_LINE`·결과 페이지와 불러오는 중 머리 칸, 엔지니어, TASK-25·32 뒤)
  ↓
[상류 확인 요청 「결과 본문 순서」 의 답: TC-001 과 TC-036 의 순서 단언이 계획 글로 green 이 되는 길, 사람]
  ↓
[S5 뒤 epic root 의 main 머지와 운영 배포 D: 체크리스트 「영어 개인정보처리방침 열림」 확인됨 뒤, 사람]
```

- 크리티컬 패스: TASK-0a → TASK-0d → TASK-0b → TASK-0m → TASK-1 → TASK-2 → TASK-4 → TASK-5. 2026-11-02 Q-34·35 재계획 뒤 남은 길은 TASK-17 → TASK-5 → TASK-16 이고 Q-38 재계획 뒤 그 앞에 TASK-18 이 선다(TASK-18 → TASK-17 → TASK-5 → TASK-16). 바깥 대기가 길면 global-launch 머지 → TASK-10 → TASK-7 이 더 길다.
- TASK-14·15·16 을 둔 까닭(Q-30~33 재계획): TASK-5 가 멈춘 넷(이달 운세 없음, `en` 404, 옛 결제 폼 골든, 빈 구획 충돌)이 S3 재진입으로 풀렸지만 새 심볼(엔지니어)과 TC 글(QA)이 바뀌었다. TASK-14 가 새 심볼을 먼저 두어 TASK-15 가 다시 쓴 TC 가 import 오류가 아니라 assertion 으로 red 다. TASK-16 은 TASK-5 의 배치가 들어와야 무엇이 깨지는지 보이고 그 쓰기 범위가 QA 소유라 따로 둔다. 셋 다 진입 웨이브가 아니라 TASK-0m 에 들지 않는다.
- TASK-17 을 둔 까닭(Q-34·35 재계획): TASK-5 가 두 번째로 멈춘 두 시험 충돌(결과 순서, 결제 진입)이 Q-35 로, `en` 유료 안내 자리 규칙이 Q-34·UXDR-0020 으로 바뀌어 TASK-15 판 TC 의 글이 다시 바뀌었다. TC 작성은 QA 소유 경로라 엔지니어 task(TASK-5)에서 떼었다. 새 심볼은 없다(`paidSaleOpen` → `paidSlotShown` 이름 바꾸기는 TASK-5 가 몸체와 함께 한다. 인수 시험은 CIC-0001 타입 검사 대상이 아니라 TASK-17 의 red-first 에 영향이 없다). 진입 웨이브가 아니라 TASK-0m 에 들지 않는다.
- TASK-18 을 둔 까닭(Q-38 재계획): TC-006 「진입을 누른 결과」 가 결제창 요청 값을 ADR-0016 6절 시험 도우미 `submitPaidCheckoutEntryForTest` 로 보게 바뀌었고 그 도우미 자리 `apps/web/test-support/` 는 엔지니어 소유라 QA task(TASK-17)가 쓸 수 없다. TASK-17 이 그 import 로 끝나지 않고 assertion 으로 red 이려면 도우미가 먼저 있어야 해 TASK-17 앞에 둔다. 진입 웨이브가 아니라 TASK-0m 에 들지 않는다.
- TASK-10 을 TASK-7 과 나눈 까닭: 재진입 판 테스트 계획이 TC-029 를 global-launch `GLOBAL.en` 뒤에 다시 쓰라고 했고(작성 시점) TC 작성은 QA 소유 경로(`integration_test/acceptance/**`)다. 처리방침 항목은 엔지니어 소유라 TASK-7 이 TASK-10 뒤에 그 TC 로 검증한다. TASK-10 은 진입 웨이브가 아니라 TASK-0m 에 들지 않는다(TASK-0m 은 done 이다).
- TASK-11 을 둔 까닭: 재진입 판 ADR-0020 6절이 체크리스트 항목을 열로 늘렸고(「영어 개인정보처리방침 열림」) TASK-9 는 done 이다. 같은 파일이라 TASK-9 뒤에 둔다.
- TASK-12 를 TASK-6 과 나눈 까닭: Q-result-expectation-gap-29 뒤 판 테스트 계획이 TC-020·022 의 기준값 전제와 경계 값을 바꿨고 TC 작성은 QA 소유 경로다. TASK-6 은 TASK-12 뒤에 그 TC 로 검증한다. TASK-12 는 진입 웨이브가 아니라 TASK-0m 에 들지 않는다.
- TASK-13 을 둔 까닭: 같은 판 ADR-0020 배포 순서 2·6절 근거 줄이 기준값을 999 로 고쳤고 TASK-9·11 은 done 이다. 체크리스트의 `amount > 1000` 쿼리는 실판매가 1000원 구매를 놓쳐 P 를 잘못 읽는다. 같은 파일이라 TASK-11 뒤에 둔다.
- TASK-0c 를 두지 않는 까닭: 대상 저장소에 `.github/workflows/ci.yml`(CIC-0001 필수·CIC-0002 acceptance 비필수, `pull_request` 가지 필터 없음)이 있고 ADR-0020 7절이 이 에픽에서 새 CI 체크와 job 을 두지 않기로 했다. CIC-0001 테스트 명령은 이미 `--exclude '**/acceptance/**'` 꼴이다(`context/TASK-0a.md` 3절).
- TASK-0d 를 두는 까닭: 테스트 계획이 integration 층을 배정했다(TC 19개).
- TASK-1 이 TASK-8 앞인 까닭: ADR-0019 2절 골든 만드는 순서. 골든은 사전 글이 바뀌기 전 판정·자리·`en` 글로 뽑혀야 하고, 골든 단위 시험이 TASK-1 PR 에서 green 으로 필수 체크에 들어가야 다시 쓰기 PR 이 고르기를 바꿀 때 막힌다.
- TASK-1 을 TASK-0b 뒤(TASK-0m 뒤)에 둔 까닭: 테스트 계획 N절 8. 골든이 먼저 머지되면 TC-024·026 이 작성 직후 green 이어서 red-first 에 걸린다.
- TASK-8 이 문체 단위 시험을 다시 쓰기와 같은 PR 에 두는 까닭: ADR-0020 7절 머지 순서.
- TASK-5 를 끝에 두는 까닭: 페이지가 결과 읽기(TASK-1), 창작자 판정과 반응 저장소(TASK-2), 접힘 목록·결과 문구(TASK-3), 반응 항목 화면(TASK-4)을 모두 부른다.
- 사람 대기: 진입 웨이브 PR 머지, N절 상류 확인 요청의 답, global-launch 의 `GLOBAL.en` 판 코드가 main 에 머지된 뒤 그 main 을 epic root 에 들이는 머지(TASK-10·7 착수 조건, ADR-0020 2절 「작업 대기」), S5 뒤 epic root 의 main 머지(체크리스트 「영어 개인정보처리방침 열림」 이 확인됨일 때만, ADR-0020 2절 「대기 중의 상태」), 그 뒤 TASK-9·11 체크리스트대로 운영 이관·배포, device_manual TC 셋(030·031·032)의 서명(D 뒤).

### 커버리지

| 대상 | task V |
|---|---|
| REQ-result-expectation-gap-001·002·003·006·007·024, NFR-result-expectation-gap-04, UX-result-expectation-gap-01 | TASK-5(REQ-002 의 문장 나누기·요약 줄 고르기는 TASK-14 도) |
| REQ-result-expectation-gap-004·005·016, UX-result-expectation-gap-02 | TASK-3(UX-02 는 TASK-5 도) |
| REQ-result-expectation-gap-008·023 | TASK-2(서버), TASK-4(화면) |
| REQ-result-expectation-gap-009·017·019 | TASK-1, TASK-8(017·019 유지) |
| REQ-result-expectation-gap-010·011, UX-result-expectation-gap-03 | TASK-4 |
| REQ-result-expectation-gap-012·020 | TASK-2 |
| REQ-result-expectation-gap-013·014·015 | TASK-6(TC-020·022 작성은 TASK-12) |
| REQ-result-expectation-gap-018 | TASK-8, TASK-14(올해 운세 글 1문장 이상) |
| REQ-result-expectation-gap-021, UX-result-expectation-gap-04 | TASK-7(화면), TASK-11(영어 판이 열린 뒤에만 내는 운영 조건) |
| REQ-result-expectation-gap-022 | TASK-4(화면 상태), TASK-5(페이지가 저장 값을 넘김) |
| NFR-result-expectation-gap-01·02·03 | TASK-9, TASK-11(NFR-03 의 D 조건), TASK-13(NFR-03 의 P·전환 대조 기준값) |
| AC-result-expectation-gap-001·002·003·006·007·008·026·030·033 | TASK-5(TC-001·002·003·006·007·008·009·028·033·035, Q-30~33 뒤 판 글은 TASK-15 가, Q-34·35 뒤 판 글(001·003·006·007·008·035)과 Q-36·37 뒤 판 글(006 의 「진입을 누른 결과」, 008 의 결과 아이디 없는 골든)과 Q-38 뒤 판 글(006 의 결제창 요청 값 관측)은 TASK-17 이 다시 씀. 006 의 관측 도우미는 TASK-18(TC-006)) |
| AC-result-expectation-gap-004·005·020 | TASK-3(TC-004·005·023) |
| AC-result-expectation-gap-009·010·012·013·014·032 | TASK-4(TC-010·011·014·015·016·017), TASK-2(TC-012) |
| AC-result-expectation-gap-011·015·024 | TASK-2(TC-013·018·027) |
| AC-result-expectation-gap-016~019 | TASK-6(TC-019~022), TASK-12(TC-020·022 다시 쓰기) |
| AC-result-expectation-gap-021·023 | TASK-1(TC-024·026), TASK-8·TASK-14(TC-024·026 유지), TASK-5(TC-001·003 의 en 배치) |
| AC-result-expectation-gap-022 | TASK-8(TC-025), TASK-14(TC-025 유지) |
| AC-result-expectation-gap-025 | TASK-7(TC-029, 작성은 TASK-10) |
| AC-result-expectation-gap-027·028·029 | TASK-9(TC-030·031·032), TASK-11(TC-032), TASK-13(TC-032) |
| AC-result-expectation-gap-031 | TASK-5(TC-034) |
| 2026-11-13 판(S4b 수리 정정 뒤) AC-result-expectation-gap-001·003·004·005·006·007·008·023·026, NFR-result-expectation-gap-04 | TASK-22(TC-001·003·004·005·006·007·008·009·035 를 새 판 글로 맞추고 epic root 코드에서 green, `tested-by`). TASK-19·20 은 dropped |
| 2026-11-13 판 NFR-result-expectation-gap-03(배포 빌드 확인) | TASK-21(TC-032) |
| 2026-11-21 판 폭 1024 이상 배치(UXDR-0043, UX-result-expectation-gap-01 1절 「폭 1280 구성」, PRD AC 없음) 와 AC-result-expectation-gap-001·006·026 의 마크업 계약 | TASK-23(스텁), TASK-24(TC-036 작성 `authors`, TC-035 (3) 수정), TASK-25(구현, `tested-by` TC-036·035), TASK-26(통째 마크업 비교 단언 맞추기) |
| 2026-11-25 판(Q-39 답 뒤) NFR-result-expectation-gap-04·AC-result-expectation-gap-026 의 세는 법(TC-035) | TASK-27(TC-035 를 새 판 글로 고침, TASK-25 PR 가지 위), TASK-25(`tested-by` TC-035) |
| 2026-11-25 판 AC-result-expectation-gap-003 의 처음 접힘(TC-003) | TASK-28(TC-003 을 AC 글대로 되돌림, `authors`, red 로 끝남). `tested-by` 는 TASK-5(done) 그대로이고 green 은 상류 확인 요청의 답 뒤다 |
| 2026-11-25 Q-40 뒤 판(PRD 재승인) AC-result-expectation-gap-003·004·023(TC-003·004), AC-result-expectation-gap-005(TC-005) | TASK-29(TC-003·004 를 새 AC 글로 다시 씀 `authors`, 두 TC 는 `baseline: green`. TC-005 는 전제만 옮기고 `tested-by`). TASK-30(`tested-by` TC-004·005, REQ-004·UX-02 의 `FoldedSectionList` 입력 꼴) |
| 같은 판 NFR-result-expectation-gap-04·AC-result-expectation-gap-026(TC-035, `baseline: green`) | TASK-27(TC-035 를 새 판 글로 고침, TASK-25 PR 가지 위), TASK-25(`tested-by` TC-035) |
| 같은 판 AC-result-expectation-gap-006·007 의 골든(TC-008) | TASK-31(`tested-by` TC-008, 골든 기준 커밋 대조). TC-006·007·008 의 시험 줄은 epic-20261104 가 이미 `GUIDE_CARD`·`GUIDE_BUTTON` 판으로 옮겼고 다시 쓰지 않는다(테스트 계획 N절 24) |
| 2026-11-27 판 서비스 이름 줄(UXDR-0048, UX-result-expectation-gap-01 1절·3절·loading, PRD AC 없음) | TASK-33(`implements` UX-01, `tested-by` TC-023·035, 비인수 단위 시험 셋) |
| 같은 판 NFR-result-expectation-gap-04·AC-result-expectation-gap-026 의 세는 법(TC-035 (3) 조건 (ㄷ), `baseline: green`) | TASK-32(`authors` TC-035), TASK-33(`tested-by` TC-035) |

2026-11-27 판에서도 TC 수는 36개다(새 TC 없음, 다음 새 TC 는 037). `baseline: green` 셋도 그대로다.

2026-11-25 Q-40 뒤 판에서도 TC 수는 36개다(다음 새 TC 는 037). `baseline: green` 을 단 TC 는 003·004·035 셋이다(아래 문단의 「없다」 는 앞 판 기록이다).

2026-11-25 판에서 TC 수는 그대로 36개다(다음 새 TC 는 037). 테스트 계획의 TC 36개(001~036)는 모두 어느 task 의 V 에 있다(TC-036 은 2026-11-21 판이 더했고 TASK-24 가 쓰고 TASK-25 가 `tested-by` 한다). 자동 TC 32개는 TASK-0b 가 쓰고(`authors`, TC-029 는 재진입 판 글로 TASK-10 이, TC-020·022 는 Q-29 뒤 판 글로 TASK-12 가, TC-001·002·003·006·007·008·009·028·035 는 Q-30~33 뒤 판 글로 TASK-15 가, 그 가운데 001·003·006·007·008·035 는 Q-34·35 뒤 판 글로 TASK-17 이 다시 쓴다), device_manual TC 셋(030·031·032)은 TASK-9 의 V 가 서명 근거 자리를 맡는다. `baseline: green` 을 단 TC 는 없다. PRD 의 must AC 는 모두 위 표의 task V 에 있다. 범위 밖(PRD 5절) 항목을 구현하는 task 는 없다.

## N. Notes

- 2026-11-01 S4a 반복 1. 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. questions.md 에 `[S3]` 표지 질문이 없다(ADR·테스트 계획 N절).
- 계획 세션은 Source 작업 트리(HEAD `f5662a4`)를 읽어 `context/TASK-0a.md` 3절에 적었다. 그 값은 TASK-0a 가 원격 epic root 에서 다시 확인한다. Source `ultra.config.json` 은 작업 트리 밖 심볼릭 링크라 읽지 못했다. CIC-0001 명령이 로컬 게이트와 같다는 것은 ADR-0020 7절과 `ci.yml` 머리 주석에 기댄다.
- 결과 지우기 메서드는 ADR-0017 이 가정한 `deleteResult` 가 아니라 기존 `Store.deleteReading(id): Promise<boolean>` 이다. TASK-0a·2 는 이 이름을 쓴다. 보관 기간 지우기(`purgeExpired`)도 결과 행을 지우는 길이라 TASK-2 범위에 넣었다.
- 상류 확인 요청(엔지니어 → PO·디자이너·QA·사람). 계획은 아래를 권고대로 두고 진행하되 답이 다르면 해당 task 를 blocked 로 두고 재계획한다. 이 트랙은 질문 파일에 쓰지 않으므로 대화 세션이 옮긴다.
  1. (PO, 운세 요약의 이달 문장, REQ-result-expectation-gap-002·AC-result-expectation-gap-002, TASK-1·5) S4a 가 Source `packages/` 를 검색한 결과 이달 운세 문장이 0건이고 올해 운세는 `thisYearLine` 이 내는 문자열 하나(`"{year}년에는 {headline} {body}"`)였다. 이대로면 `pickFortuneSummary` 가 결과마다 `short: true` 이고 TC-002 의 "줄 수 3" 이 설 수 없다. ADR-0016 2절은 이 경우 PRD N절대로 CR 로 돌리라고 했다. 선택지: (a) 올해 문자열 안의 문장을 나누어 목록으로 보고 이달 목록은 빈 채 3줄을 채울 수 있는지 TASK-0a 가 세고, 모자라면 CR / (b) 운세 요약 출처에 다른 고른 문장(대운 흐름 등)을 넣는 CR(PRD REQ-002 문장 변경) / (c) 이달 운세 문장을 새로 만드는 별도 에픽 뒤로 이 에픽을 미룸. 권고: TASK-0a 대응표의 수를 본 뒤 정한다. (a) 로 3줄이 서지 않으면 (b). 답 전에 TASK-1 은 진행할 수 있고(고르기 함수와 골든은 정의가 같다) TASK-5 는 TC-002 가 서지 않으면 머지할 수 없다. 표지 `[S2]`(PRD 문장이 바뀌면) 또는 `[S3]`(ADR-0016 의 `ResultReading.yearFortune` 정의만 바뀌면).
  2. (PO·디자이너, 로캘과 처리방침 판, REQ-result-expectation-gap-019·021, TASK-3·4·7) ADR-0016·0017·0020 은 로캘을 `ko`·`en`(ADR-0014 global-launch)으로, 처리방침 판을 `KR.ko`·다른 `<국가>.ko`·`GLOBAL.en` 으로 가정했다. 이 epic root 가 딴 main 에는 로캘 디렉터리 아홉(ar·en·id·ja·ko·th·vi·zh-hans·zh-hant)과 `ENABLED_LOCALES` 스위치, 약관 판 열두 개가 있고 `GLOBAL.en.json` 이 없다. 켠 로캘이 ko·en 밖에 있으면 "지원하는 언어 판마다"(REQ-021, NFR-04, AC-001·003·025)의 범위와 새 문구(`resultLayout.*`·`resultReaction.*`·처리방침 항목)의 다른 로캘 값이 정해지지 않았다. 선택지: (a) global-launch 가 먼저 main 에 머지되고 이 epic root 를 그 위로 다시 딴다 / (b) 지금 켠 로캘을 TASK-0a 가 적고 그 로캘마다 문구를 더하는 CR / (c) 이 에픽의 지원 판을 ko·en 으로 한정하고 다른 로캘은 기존 대체 규칙에 맡긴다고 PRD 에 적는 CR. 권고: TASK-0a 대응표에서 켠 로캘이 ko·en 뿐이면 (c) 없이 진행, 그 밖이면 (a). 표지 `[S2]`.
  3. (디자이너, 화면 명세 3절 문구, TASK-4·7) S4b 사본(brief.md 5절)에 UX-result-expectation-gap-03·04 의 3절 문구 표가 없다. 반응 문구 en 여섯 값(heading·saved·clearHint·processing·errorServer·errorOffline)과 처리방침 항목 ko·en 본문은 그 표가 정본이다(테스트 계획 N절 4). brief.md 5절에 3절 표를 옮기거나 사람이 TASK-4·7 PR 에 값을 준다. 그 전에는 두 task 가 문구 값에서 멈춘다.
  4. (PO·디자이너, fortune-calendar 자리, ADR-0016 N절, TASK-5) ADR-0016 상류 확인 요청 그대로다. 이 epic root 가 딴 main 에는 fortune-calendar 이관(0006)과 결과 페이지 자리가 없어 지금은 해당 없다. fortune-calendar 가 먼저 main 에 머지되면 TASK-5 는 ADR-0016 2절 규칙((a) 접힌 구획 안)대로 짓고, 이관 번호는 TASK-0a 가 그 다음으로 올린다.
  5. (PO, 테스트 결제 정의, ADR-0018 N절, TASK-6·9) ADR-0018 상류 확인 요청 그대로다. (a) 면 계획 그대로, (b)·(c) 면 TASK-6 을 다시 연다.
  6. (사람, TASK-0b red-first) 테스트 계획에 `baseline: green` 이 없다. 스텁 대상에서 통과하는 TC 가 나오면 이 계획은 task 글로 풀지 않는다(`plan-qa-04`). QA 가 S3 테스트 계획을 고칠지 정하고 사람이 다시 승인한다.
  7. (QA·사람, 쓰기 범위) Product `pipeline.yaml` 의 QA 소스 쓰기 범위가 `dart_test.yaml`·`flutter_test_config.dart` 를 담으면 nextjs 의 `test/acceptance/**`·`integration_test/acceptance/**` 와 맞는지 사람이 본다. TASK-0b·0d 는 그 두 경로 안에서만 쓴다.
- 2026-11-02 S4a 재진입 반복 1. 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. 상류가 S3 재진입으로 바뀌었다: ADR-0020(Q-result-expectation-gap-28 답 「영어 판 열릴 때까지 대기」, 배포·작업·main 머지 대기, 체크리스트 「영어 개인정보처리방침 열림」), UXDR-0017 N절, 테스트 계획 TC-029(ko·en 둘 다 통과 조건, `GLOBAL.en` 뒤 작성, `isGlobalLaunchEnabled` 모듈 대체)와 5절·N절 10. 다른 ADR·PRD 는 같다. 바꾼 것:
  - TASK-10(QA, `authors` TC-029)을 더했다. TC-029 첫 판은 TASK-0b(done)가 썼고 영어 판 404 로 red 였다. TASK-10 이 global-launch `GLOBAL.en` 판 코드가 epic root 에 든 뒤 재진입 판 글로 다시 쓴다. TC 는 `it` 하나로 두어 얼린 TC 별 테스트 수(1)를 바꾸지 않는다.
  - TASK-7 의 deps 에 TASK-10 을 더하고 3절 외부 자원에 global-launch 머지 대기를 적었다. N절에 재계획 소절을 덧붙였다. 상태는 blocked 그대로이고 재개 조건은 TASK-10 done 이다.
  - TASK-11(엔지니어)을 더했다. done 인 TASK-9 의 체크리스트에 열째 항목과 epic root main 머지·D 의 대기 조건, 배포 뒤 영어가 꺼지는 경우를 더한다.
  - TASK-3 의 3절 「선행 task」 를 frontmatter `deps`(TASK-0m, TASK-1)에 맞췄다. 2026-11-01 대화 세션이 deps 만 고쳐 둘이 어긋나 있었다.
  - `context/TASK-0a.md` 1절 sha·2.5(ADR-0020 새 판)·3절 마지막 행(`en` 약관 404 자리와 `GLOBAL.en` 없음, ADR N절이 TASK-0a 에 맡긴 Q-28 확인 둘)과 `context/TASK-0b.md`(테스트 계획 새 판의 TC-029·5절·N절)를 고쳤다.
  - 상류 확인 요청 2(로캘과 처리방침 판)는 처리방침 쪽이 Q-28 답과 ADR-0020 으로 정해졌다(`ko` 판 목록과 `GLOBAL.en`). 결과 화면 새 문구의 다른 로캘 값(TASK-3·4)은 그대로 열려 있다.
  - 이 계획 세션은 Source 작업 트리(HEAD `9010ae6`)의 task 파일 상태(done·blocked·todo)를 고치지 않았다. TASK-6 은 파일 상태가 todo 이고 N절에 2026-11-02 blocked 사유가 있다. 상태 전이는 L0 몫이다.
- 2026-11-02 S4a 재진입(Q-result-expectation-gap-29 답 뒤) 반복 1. 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. 상류가 S3 재진입으로 바뀌었다: ADR-0018(`TEST_PAYMENT_MAX_AMOUNT.KRW` 1000 → 999, 인수 시험 전제 "실판매가는 기준값 초과"), ADR-0020(배포 순서 2·6절 근거 줄의 기준값 999), 테스트 계획 TC-020·022(기준값 999 확인, 경계 999 → 참·1000 → 거짓, 결제 확인 행 금액 `LUCK_DEEP_AMOUNT`)와 N절 9 끝·11. 다른 ADR·UXDR·PRD 는 같다. 바꾼 것:
  - TASK-12(QA, `authors` TC-020·022)를 더했다. 첫 판은 TASK-0b(done)가 썼고 999 기준으로는 통과할 수 없어 TASK-6 이 `spec_gap` 으로 멈췄다. 각 TC 는 `it` 하나로 두어 얼린 TC 별 테스트 수를 바꾸지 않는다. TASK-6 이 epic root 에 없으므로 스텁(`{ KRW: 1000 }`) 위에서 기준값 단언으로 red 다.
  - TASK-6 의 deps 와 3절 선행 task 에 TASK-12 를 더하고 N절에 재계획 소절을 덧붙였다(경계 값과 기준값 조건을 새 판으로 읽는다). 상태는 blocked 그대로이고 재개 조건은 TASK-12 done 이다.
  - TASK-13(엔지니어)을 더했다. done 인 TASK-9·11 의 체크리스트 2.4·2.8·2.9 쿼리와 설명이 `amount <= 1000`·`amount > 1000` 이라 실판매가 1000원 구매를 테스트 결제로 세고 P 를 찾지 못한다.
  - `context/TASK-0a.md` 1절 sha(ADR-0018·0020·테스트 계획)와 2.3(ADR-0018 2절 결정·테스트 결제, 6절 주석)·2.5(체크리스트 근거 줄)를, `context/TASK-0b.md` 머리·1절 표·TC-020·022·원문 N절 9·11 을 새 판으로 고쳤다.
  - 상류 확인 요청 5(테스트 결제 정의)는 Q-29 답으로 (a) 소액 기준이 쓰여 닫혔다.
  - INDEX 표의 TASK-6(blocked)·TASK-11(done) 상태를 task 파일에 맞췄다. 이 세션은 task 파일 상태를 고치지 않았다.
  - 같은 날 새 단계 루프 실행(입력 매니페스트 created 2026-11-02T08:47:01+0900)의 반복 1에서 다시 대조했다. 입력 사본의 sha256 이 `context/TASK-0a.md` 1절 값과 모두 같고 `findings/` 가 없었다. TASK-12·13 범위는 테스트 계획 TC-020·022 원문, 그리고 체크리스트 2.4(97·101·102·108행)·2.8(201행)·2.9(229행)의 1000 기준 줄과 맞는다. task 와 context 는 바꾸지 않았다.
- 2026-11-02 S4a 재실행 반복 1(입력 매니페스트 created 2026-11-02T11:00:52+0900). 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. ADR-0016~0020 과 테스트 계획의 blob 이 S3 재실행으로 바뀌었다(PRD 는 같다). `context/TASK-0a.md` 2.1~2.5 인용(2절 결정·부연, 6절 시그니처)과 새 판을 대조했고 다른 곳이 없었다. 바뀐 것은 ADR 1절·N절의 「Q-result-expectation-gap-28·29 가 이 ADR 에 닿지 않는다」 기록, ADR-0018·0020 N절 글, 테스트 계획 N절 12(TC 기대값 그대로)뿐이라 task 를 더하거나 고치지 않았다. 바꾼 것:
  - `context/TASK-0a.md` 1절 sha 표와 바뀐 범위 문단, 2.5 의 7절 요약에 CIC-0002 리포트 두 단계(ADR-0020 7절 원문)를 적었다. 그 두 단계는 epic root `.github/workflows/ci.yml` 84~92행에 이미 있어 새 infra task 가 필요 없다.
  - `context/TASK-0b.md` 머리에 새 blob 을, 2절 사본 끝에 원문 N절 12 를 옮겼다.
  - INDEX 표 상태를 task 파일에 맞췄다(TASK-3·10·12·13 done, TASK-5 blocked). task 파일 상태는 고치지 않았다.
  - TASK-7 재개 조건(TASK-10 done, epic root 에 `apps/web/i18n/legal/GLOBAL.en.json` 있음)이 채워졌다. todo 로 되돌리는 것은 L0 몫이다.
  - TASK-5 는 2026-11-02 `needs_human` 으로 멈췄다. 워커가 든 넷은 계획으로 풀 수 없는 상류·사람 판단이라 task 를 나누거나 V 를 고치지 않았다. (1) 이달 운세 문장 없음 → 위 상류 확인 요청 1(TC-002 의 줄 수 3, PRD REQ-002 CR 또는 ADR-0016 `yearFortune` 정의). (2) 인수 시험 하네스의 `en` 결과 페이지가 404 → TC-001·003·006·007·035 가 `en` 렌더를 요구한다. global-launch `GLOBAL.en` 코드가 epic root 에 들어온 지금도 결과 페이지 `en` 이 열리는지는 TASK-5 워커가 다시 본다. 막히면 QA 가 테스트 계획에 `en` 문맥 주는 방식(TC-029 의 `isGlobalLaunchEnabled` 모듈 대체와 같은 꼴)을 적는 S3 수정이 필요하다. (3) TC-008 골든이 옛 결제 폼 마크업으로 뽑혔다는 지적 → 골든 파일은 TASK-0b(QA) 소유라 QA·사람이 골든 재추출 여부를 정한다. (4) TC-003(`section_toggle` 목록 = `assembleResultBody` 의 `sections`)과 ADR-0016 「본문이 빈 구획은 목록에 두지 않는다」 의 충돌 → 워커 PR 본문의 구체 예를 보고 QA(테스트 계획)나 엔지니어(ADR-0016)가 S3 에서 고친다. 이 넷의 답이 오면 TASK-5 를 그 답대로 다시 연다.
- 2026-11-02 S4a 재진입(Q-result-expectation-gap-30~33 답 뒤) 반복 1(입력 매니페스트 created 2026-11-02T14:20:39+0900). 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. 상류가 S3 재진입(PRD 재승인 포함)으로 바뀌었다: ADR-0016(운세 요약은 올해 운세 글을 `splitFortuneSentences` 로 나눈 앞쪽 1~3줄, `pickFortuneSummary(year)` 의 `{ lines, sentenceCount }`, `monthFortune` 빼고 `birthTimeKnown`, `birth_time_notice`, `en` 의 빈 `paid_slot`(ADR-0021), 빈 구획 빼기, 기존 인수 시험 맞추기, 새 문구), ADR-0019(올해 운세 글 1문장 이상, `listYearFortuneTexts`), ADR-0020(0문장 로그, `privacyPageElement` 의 영어 켜기 방식), 테스트 계획(1절 「읽기 변형」·「영어 문맥」, TC-001·002·003·006·007·008·035, 5절, N절 13). ADR-0017·0018 은 N절 기록만 바뀌었다. 바꾼 것:
  - TASK-14(엔지니어)를 더했다. 새 심볼과 문구, 결과 읽기 꼴, 조립 모델 꼴, 불러오는 중 자리표시, `listYearFortuneTexts` 와 1문장 이상 단위 시험, ADR N절이 TASK-0a 에 새로 맡긴 확인(올해 운세 글 문장 수, 출생 시각 칸, 지금 정확도 안내 문구)을 맡는다. 선택 스냅숏의 `month_fortune` 빈 구획은 골든 비교 때문에 남긴다.
  - TASK-15(QA, `authors` TC-001·002·003·006·007·008·009·028·035)를 더했다. 009·028 은 글이 그대로지만 `en` 렌더가 새 영어 문맥을 따라야 한다. TC-029 는 TASK-10 판이 이미 `enabledLocales()`(ko·en)와 `isGlobalLaunchEnabled` 를 대체해 다시 쓰지 않는다. 유료 안내 자리 골든은 `en` 셋을 지우고 `ko` 셋을 merge-base 판으로 다시 뽑는다.
  - TASK-16(QA)을 더했다. TASK-5 배치로 깨지는 open-to-unlock·fortune-calendar·seo-geo-aeo·global-launch 인수 시험의 위치·접힘 밖 노출 단언만 고친다(Q-33). 엔지니어 쓰기 범위 밖이라 TASK-5 에서 떼었다.
  - TASK-5 의 deps 와 3절 선행 task 에 TASK-14·15 를 더하고 N절에 재계획 소절을 덧붙였다(운세 요약 1~3줄과 출생 시각 없음 안내, `en` 의 빈 `paid_slot`, 빈 구획 빼기, epic root 에 이미 있는 fortune-calendar 자리를 접힌 구획 안에, V4 의 다른 에픽 시험은 목록만 적고 TASK-16 이 고침). 상태는 blocked 그대로이고 재개 조건은 TASK-14·15 done 이다.
  - `context/TASK-0a.md` 1절 sha·2.1·2.4·2.5·3절과 `context/TASK-0b.md` 머리·1절 표·2절 사본(1절 두 줄과 문구, TC-001·002·003·006·007·008·035, 5절, 원문 N절 13)을 새 판으로 고쳤다.
  - 상류 확인 요청 1(이달 운세)은 Q-30 답으로 닫혔다. 요청 4(fortune-calendar 자리)는 fortune-calendar 가 epic root 에 들어와 지금 해당한다. ADR-0016 N절 제안 (a)(접힌 구획 안)대로 TASK-5 가 짓고 답이 다르면 TASK-5·16 을 다시 연다. ADR-0016 N절에 새로 생긴 요청(영어 화면의 유료 안내 자리, 제안 (a) 빈 `paid_slot`)도 같은 꼴이다. 답이 (b) 면 `[S2]` CR 이라 TASK-15·5 를 다시 연다.
  - 이 세션은 task 파일 상태를 고치지 않았다. INDEX 표의 상태는 task 파일 그대로다.
- 2026-11-02 S4a 재진입(Q-result-expectation-gap-34·35 답 뒤) 반복 1(입력 매니페스트 created 2026-11-02T19:13:42+0900). 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. 상류가 S3 재진입으로 바뀌었다: UXDR-0020 새로 생김(판매가 꺼진 언어 판에서도 산 결과에는 유료 안내 자리를 보이고 사지 않은 결과만 뺀다), ADR-0016(`shouldOmitPaidOffer(locale, purchased)`, `paidSlotShown`, 빈 `data-empty` 요소 걷음, `ResultBodyProps.paidSlot` 은 `JSX.Element | null`, 「기존 인수 시험 맞추기」 에 Q-34·35 줄), ADR-0020(7절 다른 에픽 인수 시험 문단에 Q-34·35 줄만), 테스트 계획(1절 「영어 문맥」, TC-001·003·006·007·008·035, 5절, N절 14). ADR-0017~0019·PRD 는 같다. 바꾼 것:
  - TASK-17(QA, `authors` TC-001·003·006·007·008·035)을 더했다. TASK-15 판의 `en` 빈 자리(`data-empty`) 기대를 걷고, `en` 사지 않음·결제 확인 전·환불은 자리 없음, `en` 산 결과는 자리 있음과 `ko` 와 같은 Key 목록·가격 없음으로, TC-003 기대 구획 목록을 읽기에서 만들게, 사지 않음 골든을 결과 아이디가 든 렌더로 다시 뽑게 한다. 판매가 닫힌 `en` 산 결과의 자리 없음을 단언하는 다른 에픽 줄이 있으면 그 줄도 고친다.
  - TASK-5 의 deps 와 3절 선행 task 에 TASK-17 을 더하고 N절에 재계획 소절을 덧붙였다(`shouldOmitPaidOffer` 로 자리 유무, `purchased` 는 `getReportView` 결과에서, `paidSaleOpen` → `paidSlotShown`, 덩어리 세기 예외 없음, 결제 진입 마크업은 merge-base 판 그대로). 상태는 blocked 그대로이고 재개 조건은 TASK-17 done 이다.
  - `context/TASK-0a.md` 1절 sha 표(ADR-0016·0020·테스트 계획 새 blob, UXDR-0020 행)와 2.1(페이지 조립 2, 덩어리 세기, 기존 인수 시험 맞추기, 1절 제약 요약, 6절 `ResultBodyModel`·`assembleResultBody`·`ResultBodyProps`·`ResultBody` Key 주석·`page.tsx` 주석, 상류 확인 요청 (1) 닫힘)을, `context/TASK-0b.md` 머리·1절 표·2절 사본(1절 「영어 문맥」, TC-001·003·006·007·008·035, 5절 두 줄, 원문 N절 14)을 새 판으로 고쳤다.
  - INDEX 표 상태를 task 파일에 맞췄다(TASK-6·14·15 done). 이 세션은 task 파일 상태를 고치지 않았다. TASK-7 은 blocked 그대로다(재개 조건 판단은 L0 몫).
  - ADR-0016 N절의 상류 확인 요청 「영어 화면의 유료 안내 자리」 는 UXDR-0020 으로 닫혔다. 「fortune-calendar 자리」 요청은 그대로 열려 있고 TASK-5·16 은 제안 (a) 대로 간다.
  - 위험(TASK-17 외부 자원): TASK-15 가 merge-base `5a7e733` 에서 뽑은 사지 않음 골든 본문(`section#paywall`)에는 결과 id 가 없다(결제 폼에 `action`·숨은 입력 칸이 없다). merge-base 의 어느 렌더에도 `R_MAIN` 결과 id 가 든 결제 진입이 없으면 TC-006 `ko` 의 결과 id 단언과 TC-008 의 골든 id 단언은 구현을 바꾸지 않고는 설 수 없다. 그때 TASK-17 은 골든을 뽑지 않고 `needs_human` 으로 멈추며 QA·사람이 두 단언을 S3 에서 다시 정한다. 계획은 진입 마크업을 바꾸는 엔지니어 task 를 두지 않는다(Q-35 「구현을 시험에 맞추지 않는다」, AC-result-expectation-gap-007).
- 2026-11-02 S4a 재진입(Q-result-expectation-gap-36·37 답 뒤) 반복 1(입력 매니페스트 created 2026-11-02T20:29:45+0900). 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. 상류가 S3 재진입으로 바뀌었다: ADR-0016(1절 제약에 두 답, 2절 「기존 인수 시험 맞추기」 의 `ENABLED_LOCALES` 대입 조건을 이 에픽 시험 폴더로 좁힘과 결제 진입 줄, N절에 TASK-0a 의 Q-36 확인과 상류 확인 요청 「AC-result-expectation-gap-006 관측」), ADR-0020(7절 CIC-0002 「다른 에픽 인수 시험」 문단만, job 정의 그대로), 테스트 계획(1절 「영어 문맥」, TC-006·008, 4절 대입 검사, 5절 두 줄, N절 15). 결정 문장·6절 시그니처와 다른 ADR·UXDR·PRD 는 같다. 새 task 는 두지 않았다. 바꾼 것:
  - TASK-17(blocked, `needs_human`: 결과 아이디가 든 골든을 뽑지 못함)은 Q-36 이 그 단언을 걷어 같은 task·같은 PR(#313)로 잇는다. N절에 재계획 소절을 덧붙여 TC-006 의 결과 id 단언 빼기와 「진입을 누른 결과」 단언 더하기, TC-008 사지 않음 골든을 지금 렌더 그대로, 3절 멈춤 조건 바꾸기, V3 의 결과 id 줄 빼기와 대입 검사 범위를 이 에픽 두 폴더로 좁히기를 적었다. 재개 조건은 채워졌다(todo 전이는 L0 몫).
  - TASK-5 N절에 재계획 소절을 덧붙였다: 진입 마크업 그대로, `paid_slot` 으로 옮길 때 `Paywall` 의 `targetId`·`action` prop 을 바꾸지 않아 TC-006 「진입을 누른 결과」 가 선다.
  - TASK-16 N절에 Q-37 소절을 덧붙였다: fortune-calendar 시험의 `process.env.ENABLED_LOCALES` 대입 줄은 그대로 둔다.
  - ADR-0016 N절이 TASK-0a(done)에 맡긴 Q-36 확인 가운데 결과 id 를 넘기는 길은 이 계획 세션이 Source(HEAD `8ce4237`)를 읽어 `context/TASK-0a.md` 3절에 적었다: `page.tsx` 가 `Paywall` 에 `targetId={id}`·`action={unlockReport}` 를 넘기고, `SaleCheckoutForm.baseStart()` 가 그 prop 으로 만든 `FormData` 로 서버 액션 `unlockReport` 를 부른다(마크업에 숨은 칸 없음). 그래서 상류 확인 요청 「AC-result-expectation-gap-006 관측」 은 지금 묻지 않는다. 구매 기록 `target_id` 는 TASK-17 의 TC-006 이 관측하고, 서지 않으면 TASK-17 이 멈춰 그 요청으로 올린다.
  - `context/TASK-0a.md` 1절 sha 표(ADR-0016·0020·테스트 계획)·2.1·2.5·3절·N절과 `context/TASK-0b.md` 머리·1절 표·2절 사본(1절 「영어 문맥」, TC-006·008, 4절, 5절, 원문 N절 15)을 새 판으로 고쳤다.
  - INDEX 표 상태를 task 파일에 맞췄다(TASK-5 todo, TASK-17 blocked). 이 세션은 task 파일 상태를 고치지 않았다. TASK-17 의 제목(「결과 아이디가 든 렌더로 다시 뽑는다」)은 박제 본문이라 고치지 않았고 N절 재계획 소절이 그 뜻을 바꿔 읽는다.
- 2026-11-02 S4a 재진입(Q-result-expectation-gap-38 답 뒤) 반복 1(입력 매니페스트 created 2026-11-02T21:32:44+0900). 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. 상류가 S3 재진입으로 바뀌었다: ADR-0016(1절 제약에 Q-38 답, 2절 결제 진입 줄의 AC-result-expectation-gap-006 관측을 진입 뒤 구매 기록 `target_id` 대신 결제창을 여는 요청 값 `FormState.checkout` 의 상품 id·대상 id 로, 6절에 시험 도우미 `apps/web/test-support/paid-entry-flow.ts` 의 `PaidEntryCheckoutObservation`·`submitPaidCheckoutEntryForTest`, N절 확인 항목과 상류 확인 요청 전제), ADR-0020(7절 CIC-0002 문단에 Q-38 줄, job 정의 그대로), 테스트 계획(1절 oracle 표 심볼, TC-006 「진입을 누른 결과」, 원문 N절 16). 결정 문장·운영 코드 시그니처와 ADR-0017~0019·UXDR·PRD 는 같다. 바꾼 것:
  - TASK-18(엔지니어, `tested-by` TC-006, `derived: true`)을 더했다. ADR-0016 6절 도우미를 짓는다. 그 자리는 QA 쓰기 범위 밖이다. 이 계획 세션이 Source(HEAD `9064388`)를 읽어 결제창 요청 값에 상품·대상 칸이 따로 없고 `customData`(`encodeCustomData` 의 `{ p, t }`)·`redirectUrl` 에 실린다는 것과, 기존 `runUnlockReportForTest` 의 대역 어댑터가 instant 모드라 `checkout` 이 생기지 않는다는 것을 보아 `context/TASK-0a.md` 3절에 적고 TASK-18 2절에 넣었다.
  - TASK-17(blocked, `needs_human`: 결제창 단계에서 구매 기록이 생기지 않아 TC-006 의 구매 기록 단언을 세우지 못함)은 Q-38 이 그 단언을 걷어 같은 task·같은 PR(#313)로 잇는다. deps 와 3절 선행 task 에 TASK-18 을 더하고 N절에 재계획 소절을 덧붙였다. 재개 조건은 TASK-18 done 이다(todo 전이는 L0 몫).
  - TASK-5 N절에 재계획 소절을 덧붙였다: TC-006 「진입을 누른 결과」 는 도우미 반환으로 읽고, 리포트 자리를 옮긴 뒤 도우미가 진입을 찾지 못하면 찾는 길만 고친다. deps 는 그대로다(TASK-17 을 거쳐 TASK-18 뒤).
  - `context/TASK-0a.md` 1절 sha 표·바뀐 범위 문단·2.1(결제 진입 줄, 1절 제약 요약, 6절 도우미 블록, N절 확인 항목, 상류 확인 요청 (3))·2.5(7절 Q-38 줄)·3절 「결제창 요청 값의 꼴」 행·N절과 `context/TASK-0b.md` 머리·1절 표·2절 사본(oracle 표 심볼, TC-006, 원문 N절 16)·N절을 새 판으로 고쳤다.
  - ADR-0016 N절 상류 확인 요청 「AC-result-expectation-gap-006 관측」 은 지금 묻지 않는다. 결제창 요청 값의 `customData` 가 운영 코드에서 대상 id 를 싣는 것을 이 세션이 보았다. TASK-18 이 관측에서 그렇지 않다고 보면 멈추고 그 요청으로 올린다.
  - INDEX 표 상태는 task 파일 그대로다(TASK-5 todo, TASK-7·17 blocked). 이 세션은 task 파일 상태를 고치지 않았다.
- 2026-11-13 S4a 재진입 반복 1(입력 매니페스트 created 2026-11-13T11:09:44+0900). 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. questions.md 의 `[S3]` 질문은 Q-38 까지 답이 났고 새 답이 없다. 상류가 S3 재진입으로 바뀌었다: ADR-0016(2절 「ADR-0029 와의 관계」, `paid_slot` 안 모양과 「결제 진입」 끝 문장을 ADR-0029 판으로, 「페이지 조립」 순서와 「접힘 구현」 처음 펼침은 상류 확인 요청 답 전 구현 지시가 아님, 6절 머리·도우미 주석, 3절 리스크 한 행, N절 상류 확인 요청 「결과 본문 순서와 처음 펼침」), ADR-0020(배포 순서 2 「배포 빌드 확인」 과 6절 근거 줄에 다시 뽑은 에픽 커밋 갈래), 테스트 계획(1절 Key 줄·「뒤 결정과의 관계」·widget 행, TC-001·003·004·005·006·007·008·009·035, TC-030~032 `phase: post_deploy`, 5절 epic-20261104·e2-e3-54-23 줄, N절 17). ADR-0017~0019·UXDR·화면 명세는 시안 색과 N절 기록만 바뀌었다. 바꾼 것:
  - TASK-19(QA, `authors` TC-001·003·004·005·006·007·008·009·035)를 더했다. 착수 조건은 ADR-0026·0027·0029 판 main 이 epic root 에 드는 머지(사람)다. 이 계획 세션이 본 epic root(HEAD `c9b6c61`)에는 `RESULT_BODY_CHILD_ORDER`·`guide_button`·`timing_block` 이 0건이라 아직 들지 않았다.
  - TASK-20(엔지니어, `tested-by` TC-004·005·006·007·008·009·035)을 더했다. 도우미 `submitPaidCheckoutEntryForTest` 를 안내 카드 링크 → 결제 화면 길로 옮기고 병합된 결과 페이지가 이 판 TC 를 지키게 맞춘다. ADR-0016 2절대로 `RESULT_BODY_CHILD_ORDER`·`initiallyOpenSectionKeys`·유료 안내 자리 안·결제 화면 폼은 바꾸지 않는다(V2 가 diff 로 본다).
  - TASK-21(엔지니어, `tested-by` TC-032)을 더했다. done 인 TASK-9·11·13 의 체크리스트 2.5 가 `baseCommit` 을 갈라진 main 커밋 하나로만 받는다.
  - `context/TASK-19.md`(테스트 계획 바뀐 줄 원문)·`context/TASK-20.md`(ADR-0016 바뀐 줄 원문)·`context/TASK-21.md`(ADR-0020 바뀐 줄 원문)를 새로 두고 `context/TASK-0a.md` 1절 sha 표와 바뀐 범위 문단을 고쳤다. `context/TASK-0b.md` 의 같은 TC 사본은 고치지 않았고 `context/TASK-19.md` 가 이긴다고 그 파일 머리에 적었다.
  - INDEX 표의 TASK-7 상태를 task 파일(done)에 맞췄다. 이 세션은 task 파일 상태를 고치지 않았다.
  - TC-001·003 은 새 task 의 판정 대상에 두지 않았다. ADR-0016 2절이 상류 답 전에 순서·처음 펼침을 바꾸는 task 를 두지 말라고 했다. 두 TC 는 TASK-5(done) V 에 남고 ADR-0029 판 코드에서 red 라 S5 의 AC-001·003 판정은 답이 나야 선다.
  - 상류 확인 요청(엔지니어 → PO·QA·사람). 이 트랙은 질문 파일에 쓰지 않으므로 대화 세션이 옮긴다.
    1. (PO, 결과 본문 순서와 처음 펼침, 표지 없음 = S1) ADR-0016 N절의 질문 그대로다. ADR-0016 은 「답을 S4a 전에 받는다」 고 했지만 이 S4a 입력의 questions.md 에 그 질문이 없고 답도 없다. 이 계획은 답 없이 설 수 있는 일만 두었다. 답이 (b) 면 순서·처음 펼침을 되돌리는 엔지니어 task, (a)·(c) 면 AC CR 뒤 TC-001·003 다시 쓰기(QA) task 를 재계획에서 둔다. fortune-calendar 자리 질문(`[S2]`)도 같은 처리다.
    2. (QA·사람, red-first) main 머지 뒤 코드가 ADR-0029 판이라 TASK-19 가 다시 쓰는 TC 가운데 TC-004·005·007·008·009 는 작성 직후 green 일 가능성이 높다(prop 꼴·안내 카드·골든 기준 커밋이 머지된 코드와 같다). 승인된 테스트 계획에 `baseline: green` 이 없어 TASK-19 는 그때 멈춘다(`plan-qa-04`). QA 가 S3 테스트 계획에서 해당 TC 에 `baseline: green` 을 달지 정하고 사람이 다시 승인하면 TASK-19 가 그대로 이어진다. 그러면 TASK-20 의 `tested-by` 가운데 그 TC 는 처음부터 green 이다.
    3. (엔지니어 → QA, 골든 기준 커밋, `[S3]`) 테스트 계획 N절 17 의 확인 요청이다. main 을 들인 직후에는 「갈라진 main 커밋」(ADR-0016)과 「마지막으로 받아들인 main 커밋」(TC-008)이 `git merge-base` 하나로 같아 계획은 TC 글을 따른다(TASK-19 N절).
- 2026-11-13 S4a 새 단계 루프 실행 반복 1(입력 매니페스트 created 2026-11-13T11:20:11+0900). 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. 입력 사본의 ADR-0016~0020·PRD·테스트 계획·UXDR-0020 blob 과 sha256 이 `context/TASK-0a.md` 1절 표와 `context/TASK-19.md`·`TASK-20.md`·`TASK-21.md` 1절 값과 모두 같아 앞 실행(11:09:44) 뒤 상류가 바뀌지 않았다. questions.md 에 새 답이 없다(「결과 본문 순서와 처음 펼침」 질문도 아직 없다). 앞 실행이 둔 TASK-19·20·21 과 세 context 를 체크리스트 plan-qa·plan-infra·plan-po 로 다시 대조했고 고칠 곳이 없어 task·context 는 바꾸지 않았다. 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크라 읽지도 고치지도 않았다.
- 2026-11-13 S4a 재진입(S4b 수리 정정 뒤) 반복 1(입력 매니페스트 created 2026-11-13T12:45:00+0900). 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. questions.md 에 새 질문·답이 없다. 상류가 S3 재진입으로 바뀌었다: ADR-0016(blob `a619424…`, N절 S4b 수리 정정 — ADR-0029 코드는 `origin/main` 7eb59099 에도 epic root 4feec4e1 에도 없고 `origin/epic/epic-20261104` 스텁에만 있다. 이 에픽 기준은 epic root 의 지금 코드(main 과 ADR-0026·0027)이고 ADR-0029 의 것을 짓지 않으며, 순서·처음 모두 접힘은 다시 구현 지시, 결제 진입은 결과 화면 안 `Paywall` 폼, 상류 확인 요청 「결과 본문 순서와 처음 펼침」 은 거둠, N절 끝 「TASK-19 처럼 ADR-0029 심볼을 찾거나 만드는 task 를 걷고 다시 짠다」), ADR-0020(blob `03f69fa…`, 7절 「다른 에픽 인수 시험」·전제 줄에 같은 사실, job 정의·배포 순서 그대로), 테스트 계획(blob `5b7610c…`, N절 18·19 — ADR-0029 몫 단언을 epic root 기준으로 되돌림). 바꾼 것:
  - TASK-19(blocked, `needs_human` 두 번)와 TASK-20(todo, TASK-19 뒤)을 `dropped` 로 두고 N절에 재계획 소절을 덧붙였다. 둘 다 ADR-0029 코드가 main 을 거쳐 epic root 에 든다는 틀린 전제에 섰다.
  - TASK-22(QA, `tested-by` TC-001·003·004·005·006·007·008·009·035)를 더했다. 테스트 계획 새 판 글로 시험을 맞추고 epic root 코드에서 green 으로 끝낸다. 구현(TASK-5·14·18)은 done 이고 작성 task 는 TASK-0b·15·17 이라 `authors` 로 두지 않았다(TASK-16 과 같은 꼴). 착수 조건 머지를 기다리지 않는다. 고친 TC 가 코드 때문에 red 면 코드를 고치지 않고 멈추고 재계획이 엔지니어 task 를 둔다.
  - `context/TASK-22.md`(테스트 계획 새 판의 바뀐 TC 원문, 1절 바뀐 줄, 5절 두 줄, N절 19 요지, ADR-0016·0020 바뀐 줄)를 새로 두고 `context/TASK-0a.md` 1절 sha 표와 바뀐 범위 문단을 고쳤다. `context/TASK-19.md`·`TASK-20.md` 는 걷은 task 의 옛 사본이라 지우지 않고 `context/TASK-22.md` 머리에 따르지 않는다고 적었다. `context/TASK-21.md` 의 ADR-0020 sha 는 옛 값이지만 그 task 가 done 이고 인용한 2절 배포 순서 2·6절 근거 줄은 새 판과 같다.
  - TASK-21(done)은 그대로다. ADR-0020 의 바뀐 곳은 7절 글이고 TASK-21 이 맞춘 「배포 빌드 확인」 갈래는 같다.
  - 앞 실행이 남긴 상류 확인 요청 1(결과 본문 순서와 처음 펼침)은 ADR-0016 이 거둬 닫혔다. 요청 3(골든 기준 커밋)은 테스트 계획 N절 19 가 `git merge-base origin/main <epic root>` 로 정해 닫혔다. 요청 2(red-first)는 TASK-22 를 `tested-by` 로 두어 해당 없다. 검증이 TASK-22 를 작성 task 로 읽으면 QA 가 S3 테스트 계획에서 아홉 TC 의 `baseline: green` 을 정할 일이다(TASK-22 N절).
  - 남은 열린 요청: ADR-0016 N절 fortune-calendar 자리(`[S2]`). epic root 에서 그 자리들이 이미 접힌 구획 안에 있는지는 TASK-5·16(done)이 지었다. TASK-22 의 TC-035 (3) 이 `result_body` 밖 덩어리를 세어 n ≤ 5 를 판정하므로 그 자리가 밖에 남아 넘치면 거기서 드러난다.
  - 로컬 작업 트리(HEAD `c5fd3c26`)는 원격 epic root 4feec4e1 보다 뒤라 ADR-0027 의 `timing_block` 이 없다. 이 세션은 원격 코드를 보지 못했다. 이 세션은 TASK-19·20 의 상태만 `dropped` 로 바꿨고 다른 task 파일 상태는 고치지 않았다.
- 2026-11-13 S4a 새 단계 루프 실행 반복 1(입력 매니페스트 created 2026-11-13T12:52:34+0900). 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. 입력 사본의 테스트 계획·ADR-0016·ADR-0020 blob 과 sha256 이 `context/TASK-22.md` 1절 값과 같아 앞 실행(12:45) 뒤 상류가 바뀌지 않았다. 로컬 작업 트리가 이제 원격 epic root 와 같은 `4feec4e1` 이라 앞 실행이 보지 못한 코드를 읽었다: `RESULT_BODY_CHUNK_ELEMENTS` 에 `timing_block` 이 있고 ADR-0029 심볼은 0건이다. 그래서 TASK-22 의 전제(epic root 코드에서 새 판 TC 가 green 이 될 수 있다)가 선다. 그 확인을 `context/TASK-22.md` N절에 한 줄 더했다. task 파일은 바꾸지 않았다(TASK-19·20 dropped, TASK-22 todo 그대로). 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크라 읽지도 고치지도 않았다.
- 2026-11-15 S4a 재진입 반복 1(입력 매니페스트 created 2026-11-15T10:20:10+0900). 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. questions.md 에 새 질문·답이 없고 PRD·ADR-0018~0020·UXDR-0020 blob 은 앞 실행과 같다. 바뀐 상류는 ADR-0016(blob `04b3111…`)·ADR-0017(blob `46e3e3c…`)·테스트 계획(blob `0964bf5…`)과 화면 명세 01~04 인데, 모두 N절의 2026-11-15 줄(Product 루트 DESIGN.md 에 다른 에픽 몫 줄이 더해진 것을 대조한 기록, 테스트 계획 N절 20)과 `last-reviewed` 뿐이다. 2절 결정·6절 시그니처·TC 글·기대값·Key·문구가 그대로라 새 task 를 두지 않았고 task 파일은 바꾸지 않았다. 바꾼 것:
  - `context/TASK-0a.md` 1절 sha 표(ADR-0016·0017·테스트 계획)와 바뀐 범위 문단, `context/TASK-22.md` 1절 sha 표와 N절 한 줄.
  - INDEX 표의 TASK-22 상태를 task 파일(done, PR #479 머지)에 맞췄다. 이 세션은 task 파일 상태를 고치지 않았다.
  - 남은 일은 S5 판정과 사람 대기(epic root 의 main 머지·운영 배포 D·device_manual TC 030~032 서명)뿐이다. 열린 상류 확인 요청은 ADR-0016 N절 fortune-calendar 자리(`[S2]`) 그대로다.
  - 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크라 읽지도 고치지도 않았다.
- 2026-11-21 S4a 재진입 반복 1(입력 매니페스트 created 2026-11-21T22:14:44+0900). 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. questions.md 에 새 질문·답이 없다(Q-38 까지). PRD·ADR-0017~0019·UXDR-0020 blob 은 앞 실행과 같다. 바뀐 상류는 UXDR-0043(폭 1280 두 단 배치, 새로 들어옴)과 그것을 받은 ADR-0016(blob `4ad1000…`)·ADR-0020(blob `29f2d4f…`)·테스트 계획(blob `ed3fc3b…`, TC-036 신설과 TC-035 (3) 수정, 다음 새 TC 는 037)이다. 바꾼 것:
  - TASK-23(엔지니어, `layout.ts`·`ResultPageFrame.tsx` 타입 기본값 스텁과 `ResultBodyProps.layout?`), TASK-24(QA, `authors` TC-036, `tested-by` TC-035), TASK-25(엔지니어, `tested-by` TC-036·035, `derived: true`, UX-01 구현), TASK-26(QA, 틀 마크업으로 깨진 통째 마크업 비교 단언 맞추기)를 더했다. 스텁을 따로 둔 까닭은 TASK-14·18 과 같다. TC-036 이 import 오류가 아니라 assertion 으로 red 여야 한다. 스텁 함수 몸체는 타입 기본값이라 (가)도 처음엔 red 다. 진입 웨이브가 아니라 TASK-0m 에 들지 않는다. TASK-23 은 앞 task 와 독립이라 TASK-0m 바로 뒤에서 시작한다.
  - 의존 사슬 TASK-0m → 23 → 24 → 25 → 26 은 길다. 줄일 수 없는 까닭: 스텁 → TC red-first → 구현 `tested-by` → 구현이 깨뜨린 다른 시험 맞추기가 각각 쓰기 범위(엔지니어·QA)가 갈리고 앞 결과가 뒤 입력이다(TASK-18 → 17 → 5 → 16 과 같은 꼴). 한 줄로 이어지지만 이 일 하나뿐이고 다른 task 는 모두 done 이라 병렬을 막지 않는다.
  - `context/TASK-23.md` 를 새로 두어 ADR-0016 폭 배치 원문·6절 블록·ADR-0020 7절 폭 줄·TC-036·TC-035 바뀐 줄·실행 환경 줄과 Source 에서 본 것을 옮겼다. `context/TASK-0a.md` 1절 sha 표는 고치지 않았다(폭 배치 줄만 바뀌었고 이 task 들은 `context/TASK-23.md` 1절 blob 이 이긴다). 그 파일 아래에 포인터 한 줄을 더했다.
  - 이 세션이 Source 작업 트리(HEAD `6f6ba1d6`)를 읽어 확인한 것: epic root 가 main 을 따라잡아 ADR-0029 코드(`RESULT_BODY_CHILD_ORDER`·`paidSlotContent`·`guideCard`·`reportArea`·`StickyBuyBar` 등)가 지금 들어 있다. ADR-0016 2절 「ADR-0029 와의 관계」 첫째·둘째 불릿(epic root 에 ADR-0029 코드가 없다)은 사실이 아니게 됐고 셋째 불릿(먼저 들면 그 판을 되돌리지 않고 지금 코드의 칸으로 남은 task 를 짓는다)이 맞다. 새 task 는 셋째 불릿대로 지금 `ResultBody` 칸 위에 `layout?` 만 더한다. 폭 배치는 직계 자식 순서에 기대지 않아 ADR-0029 순서와 부딪치지 않는다. TASK-22(done)가 맞춘 이 에픽 인수 시험이 ADR-0029 판 코드에서 지금도 green 인지는 이 세션이 돌려 보지 못했다. TASK-24·26 이 base 실패 목록을 PR 본문에 적고 폭 배치와 무관한 red 는 고치지 않는다.
  - 상류 확인 요청(엔지니어 → PO·디자이너·QA·사람). 이 트랙은 질문 파일에 쓰지 않으므로 대화 세션이 옮긴다.
    1. (QA·엔지니어, ADR-0016 2절 「ADR-0029 와의 관계」 첫째·둘째 불릿과 테스트 계획 「기준 코드」, `[S3]`) epic root 코드가 이제 ADR-0029 판이다. ADR-0016 6절 `ResultBodyProps`(`paidSlot` 한 칸)·`ResultBodyModel`(`paidSlotShown`)·테스트 계획 TC-001·003·004·005·006·007·008·009·035 의 기대값(이 에픽 순서, 처음 모두 접힘, `paid_checkout_entry`, 다섯 덩어리 이름)이 지금 코드와 맞는지 S3 가 다시 대조해야 한다. 이 계획은 TASK-22 이후 그 TC 들을 다시 쓰는 task 를 두지 않았다(범위를 폭 배치로 한정). S5 가 그 TC 들의 red 를 먼저 드러내면 재계획에서 다룬다.
    2. (PO·디자이너, ADR-0016 N절 「폭 1024 에서 오른쪽 단 약 307」, `[S3]`) TASK-25 가 스크립트로 확인한다. 좁으면 분기점을 올릴지 정한다(제안: 1100).
    3. (디자이너, `[S3]`) 판매 불가 나라 안내(`sales_off`)와 광고 열기 카드(`reward_card`) 자리는 ADR-0016·UXDR-0043 이 다루지 않은 ADR-0029 이후 갈래라 `paidSlotStateOf` 가 `offer`(두 단)로 판정한다. 이 갈래가 두 단이 맞는지 UXDR-0043 에 적어야 한다. 답 전에는 TASK-25 V 의 갈래별 값 표로 드러내고 멈춘다.
- 2026-11-25 S4a 재진입(Q-result-expectation-gap-39 답 뒤) 반복 1(입력 매니페스트 created 2026-11-25T11:45:29+0900). 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. 새 질문은 `[S3:qa]` Q-result-expectation-gap-39 하나이고 답은 선조치(추천안)다. PRD·ADR-0016~0020·UXDR·화면 명세 blob 은 앞 실행과 같다. 바뀐 상류는 테스트 계획(blob `3b8c5df…`)뿐이다: 1절 「main 을 받아들인 뒤의 epic root」, TC-035 (3)·(4)·대조·기준값, TC-003 의 처음 접힘(조건 없이 모두 접힘, 지금 epic root 에서 red), 5절 epic-20261104 줄, N절 22·23. TC-036 글은 같다. 바꾼 것:
  - TASK-27(하네스가 만든 QA 시험 수정, `needs_human` 으로 멈춤)은 새 task 로 바꾸지 않고 같은 task·같은 가지로 잇는다. 멈춘 까닭(계획 원문대로 세어도 6)을 새 판 글이 풀었다. N절에 재계획 소절을 덧붙이고 `context/TASK-27.md`(TC-035 전체 원문, Q-39 질문과 답, Source 에서 본 것)를 새로 두었다. TC-035 를 epic root 에서 고치는 task 를 따로 두지 않은 까닭: 같은 파일을 TASK-25 가지와 epic root 에서 따로 고치면 겹치고, TASK-27 이 다른 에픽 시험(TC-global-launch-023)도 그 가지 위에서만 고칠 수 있다. 그래서 epic root 의 TC-035 는 TASK-25 PR 이 머지될 때까지 red(6)다.
  - TASK-28(QA, `authors` TC-003)을 더했다. Source `page-order.test.ts` 의 TC-003 은 epic-20261104 가 「CR 대기」 로 처음 펼침을 받게 풀어 두었고(`expectedOpenIds`·`isOpenAt`) 테스트 계획 5절이 그 줄을 「이 계획과 어긋난 것」 이라고 적었다. TASK-28 이 그 줄만 AC 글대로 되돌린다. 끝 상태는 assertion red 다. TASK-27 과 파일이 달라 나란히 돈다. 진입 웨이브가 아니라 TASK-0m 에 들지 않는다.
  - TASK-25 N절에 재계획 소절을 덧붙였다(V1 의 TC-035 는 새 판 글, TC-003 의 red 는 이 task 몫이 아님, 열린 사람 판단). deps 는 그대로다. TASK-27 은 TASK-25 가지 위에서 도는 시험 수정이라 deps 로 잇지 않는다(하네스의 `test-fix-for` 가 잇는다).
  - TASK-26 은 그대로다. TASK-27 이 TC-global-launch-023 을 먼저 고치므로 TASK-26 은 TASK-25 머지 뒤 남은 통째 비교 단언만 본다.
  - `context/TASK-28.md`(TC-003 전체 원문, 1절·5절 줄, N절 23 요지, Source 에서 본 것)를 새로 두고 `context/TASK-23.md` 끝에 TC-035 줄이 옛 판이라는 포인터를 더했다.
  - INDEX 표 상태를 task 파일에 맞췄다(TASK-23·24 done, TASK-25·27 blocked). 이 세션은 task 파일 상태를 고치지 않았다. 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크라 읽지도 고치지도 않았다.
  - 상류 확인 요청(엔지니어 → PO·디자이너·QA·사람). 이 트랙은 질문 파일에 쓰지 않으므로 대화 세션이 옮긴다.
    1. (PO, 표지 없음 = S1 또는 `[S2]`) 테스트 계획 N절 23 의 질문 그대로다. 처음 화면에서 성격 설명 구획을 펼친 채로 둘 것인가? (a) AC-result-expectation-gap-003·REQ-003 을 CR 로 고치고 TC-003 을 다시 쓴다 / (b) AC 그대로 두고 코드가 처음에 모두 접게 맞춘다(ADR-0016 2절 「되돌리지 않는다」 와 ADR-0029 2.2 를 먼저 고친다) / (c) 이 에픽 화면에서만 접는다. 답 전에는 TASK-28 뒤 TC-003 이 red 이고 S5 의 AC-003(must) 이 pass 가 아니다. 이 계획은 답 없이 설 수 있는 일(시험을 AC 글로 맞추기)만 두었다. (b)·(c) 면 재계획이 엔지니어 task 를 둔다.
    2. (엔지니어·QA, `[S3]`) 테스트 계획 N절 22 의 엔지니어 확인 요청과 2026-11-21 요청 1 이 같은 일이다. ADR-0016 1절·2절 「ADR-0029 와의 관계」·6절 머리의 「ADR-0029 코드는 epic root 에 없다」 가 사실과 다르다. ADR-0016 을 고치면 TC-001·006·007·008·036 의 순서·`01.paid_checkout_entry` 줄도 S3 에서 다시 대조해야 한다. 이 계획은 그 TC 를 다시 쓰는 task 를 두지 않았다.
    3. (디자이너, `[S3]`) 2026-11-21 요청 3 그대로다. `sales_off`·`reward_card` 갈래와 TASK-25 워커가 PR #826 에 남긴 갈래(무료 기간 기록 본문, 오른쪽 칸이 비는 경우)의 두 단·한 단을 UXDR-0043·ADR-0016 이 아직 정하지 않았다.
    4. (사람, 배포 뒤) 테스트 계획 N절 22 「사람이 배포 뒤 확인할 것」: 궁합 버튼 아래 한 줄 안내를 세지 않는 읽기를 받는지, `ko` 창작자 문맥의 접힘 밖 덩어리가 상한과 같은 5 라 여유가 0 인 것을 받는지. 받지 않으면 `[S2]` 다.
- 2026-11-25 S4a 재진입(Q-result-expectation-gap-40 답으로 PRD 재승인 뒤) 반복 1(입력 매니페스트 created 2026-11-25T13:35:52+0900). 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. 새 답은 `[S2]` Q-result-expectation-gap-40 하나이고 선조치(추천안 「성격 설명 한 구획은 처음부터 펼친다」)다. 상류가 S3 재진입으로 바뀌었다: PRD(blob `96510b0…`, REQ-003·004, NFR-04, AC-003·004·026), UXDR-0046 새로 들어옴(성격 설명 처음 펼침의 모양), ADR-0016(blob `0eb2a33…`, 1절 「2026-11-25 사실」, 2절 「ADR-0029 와의 관계」·「처음 펼침」·「접힘 밖 덩어리 세기」·「처음 펼침 시험」, 6절 `section-groups.ts`·`FoldedSectionList.tsx` 블록, N절 상류 확인 요청 「결과 본문 순서」), ADR-0020(blob `530571d…`, 7절), 테스트 계획(blob `4afad8a…`, 1절 「기준 코드」·「처음 펼침 픽스처」, TC-003·004·005·006·007·008·035, `baseline: green` 셋, 5절 epic-20261104 줄, N절 24). 바꾼 것:
  - ADR-0016 2절 「처음 펼침」 이 S4a 첫 task 에 맡긴 확인을 이 세션이 Source(HEAD `b0700865`)를 읽어서 했다(`context/TASK-29.md` 5절 표). `initiallyOpenSectionKeys`·`buildSectionGroups`·`FoldedSectionList` 의 상태 초깃값·접기와 다시 펼치기는 ADR 대로다. 어긋난 줄은 하나다. `FoldedSectionList` 가 타입에 없는 옛 입력 `sections` 를 캐스팅으로 받아 묶음 소제목 없이 그리는 갈래가 남아 있다(이 에픽 인수 시험이 옛 꼴로 부르는 동안 둔 것).
  - TASK-29(QA, `authors` TC-003·004, `tested-by` TC-005)를 더했다. TASK-28(done)이 되돌린 「조건 없이 모두 접힘」 판을 새 AC 글로 다시 쓴다. 운영 코드가 이미 이 판이라 끝 상태가 green 이고 승인된 테스트 계획이 TC-003·004 에 `baseline: green` 을 달았다. TC-005 는 그 표지가 없고 단언이 그대로라 `authors` 가 아니라 `tested-by` 다.
  - TASK-30(엔지니어, `implements` REQ-004·UX-02, `tested-by` TC-004·005)을 더했다. 위 어긋난 갈래만 걷는다. 시험이 `groups` 로 부르게 된 뒤여야 해 TASK-29 에 기댄다(QA task 를 앞에 두는 규칙).
  - TASK-31(QA, `tested-by` TC-008)을 더했다. 테스트 계획 TC-008 과 N절 24 가 TASK 에 맡긴 골든 기준 커밋 대조다. 커밋된 골든 머리의 sha 는 `f1855dba…` 이고 지금 merge-base 와 같은지는 이 세션이 git 을 돌리지 못해 보지 못했다. TASK-29 와 파일이 달라 나란히 돈다. git 명령이 거부되면 이 task 만 멈춘다.
  - TASK-27(하네스가 만든 시험 수정, todo)은 같은 task·같은 가지로 잇는다. N절에 재계획 소절을 덧붙이고 `context/TASK-27.md` 에 6절(TC-035 새 판 전체 원문, 픽스처, 앞 판과 달라진 것)을 더했다. TC-035 를 epic root 에서 고치는 task 를 따로 두지 않은 까닭은 앞 실행과 같다(같은 파일을 두 가지에서 고치면 겹친다). 그래서 `R_OPEN`·`R_TWO_SECTIONS` 도우미는 `page-order.test.ts`(TASK-29)와 `page-chunks.test.ts`(TASK-27)가 각자 파일 안에 둔다.
  - TASK-25 N절에 재계획 소절을 덧붙였다(V1 의 TC-035 는 새 판 글, TC-003 은 TASK-29 몫, `FoldedSectionList.tsx` 는 TASK-30 몫). deps 는 그대로다. TASK-26·28 은 그대로다.
  - `context/TASK-29.md`·`TASK-30.md`·`TASK-31.md` 를 새로 두었다. `context/TASK-28.md` 는 걷지 않고 `context/TASK-29.md` 머리에 따르지 않는다고 적었다.
  - 순서를 단언하는 줄(TC-001, TC-036 의 첫 요소 자식)을 다시 쓰는 task 는 두지 않았다. ADR-0016 2절 「처음 펼침 시험」 끝 줄과 N절 「S4a 에 남기는 것」 이 답 전에는 고치지 않고 직계 자식 순서를 바꾸는 task 도 두지 않는다고 했다. Source 의 그 줄은 지금 코드 순서(유형 먼저)로 적혀 green 이고 테스트 계획 글로는 red 다. S5 의 AC-result-expectation-gap-001(must) 판정은 그 답이 나야 선다.
  - TC-006·007 의 시험을 다시 쓰는 task 는 두지 않았다(테스트 계획 N절 24: 계획 글을 epic-20261104 가 이미 옮긴 줄에 맞춘 것이다).
  - 진입 웨이브 task 를 더하지 않아 TASK-0m(done)은 그대로다. 새 구현 task 는 TASK-30 하나이고 TASK-0m → TASK-29 → TASK-30 으로 사슬이 둘이다. TASK-0m 다음 줄에 TASK-27·29·31 셋이 나란히 선다.
  - INDEX 표 상태를 task 파일에 맞췄다(TASK-27 todo, TASK-28 done). 이 세션은 task 파일 상태를 고치지 않았다. 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크라 읽지도 고치지도 않았다. 그래서 TASK-31 의 `git merge-base` 와 V 의 `rg`·`corepack pnpm test` 가 허용 목록에 드는지는 보지 못했다(앞 task 들의 V 가 같은 명령 꼴을 썼다).
  - 남은 위험: epic root 의 TC-035 는 TASK-27 이 든 TASK-25 PR 이 머지될 때까지 앞 판 글로 red 다. TASK-25 는 PR #826 의 사람 판단(한 단 전환 갈래)에 걸려 있다. 그 답이 늦어지면 재계획에서 TC-035 고침을 epic root task 로 옮기고 TASK-27 범위를 `offer-area.test.ts` 로 줄인다.
  - 상류 확인 요청(엔지니어 → PO·QA·사람). 이 트랙은 질문 파일에 쓰지 않으므로 대화 세션이 옮긴다.
    1. (PO, 표지 없음 = S1) ADR-0016 N절 2026-11-25 상류 확인 요청 「결과 본문 순서」 그대로다. AC-result-expectation-gap-001(운세 요약이 첫 덩어리)과 지금 코드 순서(유형 먼저, ADR-0029 2.1)가 맞선다. 답이 AC 를 고치는 쪽이면 S3 가 TC-001·036 을 다시 쓰고 재계획이 QA task 를 둔다. 코드를 맞추는 쪽이면 엔지니어 task 를 둔다.
    2. (엔지니어 → QA, `[S3]`) ADR-0016 6절 `FoldedSectionList.tsx` 블록은 입력을 `groups` 하나로 적었고 epic root 코드에는 옛 `sections` 갈래가 남아 있었다. TASK-30 이 걷는다. ADR N절에 이 확인을 옮겨 적는 일은 S3 몫이다(워커는 Product 에 쓰지 못한다).
    3. (사람, 배포 뒤) PRD N절 (가)·(나)와 ADR-0016 N절 「선조치」: 성격 설명을 처음부터 펼친 채로 받는지, 접힘 밖 덩어리가 상한과 같은 5 라 여유가 0 인 것을 받는지. 받지 않으면 PRD 부터 되돌리고 TASK-29·27 의 시험을 다시 쓴다.
    4. 앞 실행의 요청 1(처음 화면에서 성격 설명 구획을 펼친 채로 둘 것인가)은 Q-result-expectation-gap-40 답으로 닫혔다. 요청 3(`sales_off`·`reward_card`·무료 기간 기록 본문의 두 단·한 단)은 그대로 열려 있다.
- 2026-11-27 S4a 재진입(UXDR-0048 서비스 이름 줄 뒤) 반복 1(입력 매니페스트 created 2026-11-27T01:08:00+0900). 입력 사본에 `findings/` 가 없어 고칠 지문이 없었다. questions.md 에 새 질문·답이 없다(마지막은 Q-result-expectation-gap-40). PRD 는 2026-11-25 재승인본 그대로다. 바뀐 상류는 UXDR-0048 새로 들어옴(결과 페이지 머리줄을 서비스 이름 줄 한 줄로), UX-result-expectation-gap-01 1절·3절·loading(-02·-03 은 N절만), ADR-0016(blob `bd101e6…`, 결정 끝 문장, 2절 「결과 본문 밖」·「서비스 이름 줄」·「불러오는 중」·여유 줄, 6절 `getResultServiceName`·`ResultServiceNameLine`·`ResultLoadingFrameHeader`·`CALM_SERVICE_NAME_LINE`·`page.tsx`·`loading.tsx` 주석, N절 확인 항목 넷과 상류 확인 요청 둘), ADR-0020(blob `0dd7316…`, 7절 한 줄. job 정의는 그대로), 테스트 계획(blob `f149c98…`, 1절 「서비스 이름 줄」, TC-035 (3) 조건 (ㄷ)·대조 (e)~(j), TC-023 한 문장, 5절 한 줄, N절 25)이다. 바꾼 것:
  - ADR-0016 N절이 TASK-0a 에 맡긴 확인 넷을 이 세션이 Source(HEAD `6482d2b1`)를 읽어서 했다(`context/TASK-33.md` 6절 표). 머리 칸은 `ResultHeader` 의 `h1` 하나이고 `p`·공유 조작·서비스 이름이 없다. `calm.ts` 에 `CALM_SERVICE_NAME_LINE` 이 없다. 영어 판 서비스 이름은 `en/ui.json` `meta.brand`(「Crossfate」)에 있다. 이 줄 때문에 red 가 될 인수 시험은 찾지 못했다.
  - TASK-32(QA, `authors` TC-035)를 더했다. TC-035 (3) 에 조건 (ㄷ) 과 대조 (e)~(j) 를 더한다. 승인된 계획이 `baseline: green` 이라 끝 상태가 green 이다. `page-chunks.test.ts` 는 TASK-27(done)이 TASK-25 가지에서 이미 고쳤고 epic root 판은 그 앞 판이라 TASK-25 에 기댄다(같은 파일을 두 가지에서 고치지 않는다).
  - TASK-33(엔지니어, `implements` UX-01, `tested-by` TC-023·035)을 더했다. 부품·이름 함수·불러오는 중 감쌈·`calm.ts` 상수·`page.tsx`·`loading.tsx` 머리 칸과 비인수 단위 시험 셋을 맡는다. `ResultPageFrame` 이 TASK-25 몫이라 TASK-25 에, TC-035 가 이름 줄을 세지 않아야 green 이라 TASK-32 에 기댄다(QA task 를 앞에 두는 규칙).
  - 의존 사슬: TASK-0m → TASK-25(in_progress) → TASK-32 → TASK-33 으로 TASK-0m 뒤 셋이다. 새 task 둘이 이미 도는 TASK-25 의 틀과 시험 파일에 기대어 줄일 수 없다. TASK-25 다음 줄에 TASK-26·32 가 나란히 선다. 진입 웨이브 task 를 더하지 않아 TASK-0m(done)은 그대로다.
  - 상류 확인 요청 「영어 판 서비스 이름」 은 묻지 않는다(코드에 값이 있다). 「결과 페이지 머리의 제목」(`[S3]`, 제안 (a))은 열린 채이고 TASK-33 은 답 전 (a) 모양으로 짓는다. 답이 (b)·(c) 면 TASK-33 을 다시 연다.
  - TASK-31 은 2026-11-27 `needs_human`(사지 않음 골든 본문이 기준 커밋 렌더와 다름)으로 멈췄다. 이번 상류는 TC-008·골든을 바꾸지 않아 이 계획은 그 task 를 고치지 않았다. 답은 사람·S3 몫이다.
  - INDEX 표 상태를 task 파일에 맞췄다(TASK-25 in_progress, TASK-27·29·30 done, TASK-31 blocked). 이 세션은 task 파일 상태를 고치지 않았다. 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크라 읽지도 고치지도 않았다. 그래서 TASK-33 V5 의 `ui_lint.py` 가 허용 목록에 드는지는 보지 못했다.
- 2026-11-27 같은 재진입 반복 2. 지문 하나를 고쳤다. 게이트 `tc_rewritten_after`: TASK-25(엔지니어, 끝나지 않음)가 `tested-by` 로 쥔 TC-035 를 TASK-25 에 기대는 TASK-32(QA)가 `authors` 로 다시 쓴다.
  - 고친 법은 게이트가 든 둘째 길이다. TASK-25 의 `tested-by` 에서 TC-035 를 빼고 TC-036 만 남겼다. TASK-25 N절에 재계획 소절을 덧붙였고 4절 V 글은 바꾸지 않았다. V1 이 여전히 TC-035 통과를 요구하고 V2 가 새 red 를 막는다.
  - 첫째 길(시험 수정을 TASK-25 앞에 둠)은 쓰지 않았다. TASK-32 가 고칠 `page-chunks.test.ts` 판(TASK-27 판)은 TASK-25 가지에만 있다. epic root 에서 앞서 고치면 같은 파일을 두 가지에서 고쳐 겹친다.
  - TASK-32 의 deps(TASK-0m·TASK-25)와 TASK-33 의 deps·`tested-by`(TC-023·035)는 그대로다. TC-035 를 `tested-by` 로 쥔 끝나지 않은 엔지니어 task 는 이제 TASK-33 하나이고 TASK-33 은 TASK-32 뒤에 선다.
  - 위 커버리지 표의 2026-11-21·2026-11-25 줄에 적힌 「TASK-25(`tested-by` TC-035)」 는 그때 판이다. 지금 TC-035 를 판정하는 task 는 TASK-32(`authors`)와 TASK-33(`tested-by`)이다.
- 운영 위험(task 없음): 결과 페이지가 공유 캐시에 실리면 창작자 응답이 다른 브라우저에 나간다(ADR-0016 3절). TASK-5 가 요청 쿠키를 읽어 동적 렌더로 두고 TASK-9 체크리스트의 배포 뒤 확인이 운영 `Cache-Control` 을 본다.
