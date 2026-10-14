<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-10-10
last-reviewed: 2026-10-14
status: active
epic-key: open-to-unlock
input-docs:
  - .planning/epics/open-to-unlock/brief.md
related:
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
  - .planning/epics/open-to-unlock/context/TASK-0c.md
  - .planning/epics/payment-launch/tasks/INDEX.md
supersedes: null
superseded-by: null
---

# open-to-unlock — Task Index

## 1. 개요

유료 리포트 두 상품(luck-deep·match-deep)에서 결제가 확인돼도 본문 대신 목차·"열면 단순 변심으로는 환불할 수 없다" 안내 문구·누구나 열기 고지·열어보기 버튼을 먼저 보이고, 버튼을 누르면(어느 브라우저에서든) 서버가 열람 시각을 구매 기록에 한 번 남긴 뒤에만 본문과 match-deep 의 궁합 점수·카드·조언을 연다. 환불 스크립트는 문의 접수 시각을 받아 열람 우선, 결제 확인 KST 날짜의 다음 날을 1일로 센 7일째 날 끝을 경계로 판정한다. 결제·계약 내용 화면과 약관·환불 정책의 기존 조항도 열어보기 기준 문구로 바꾼다.

이 판은 2026-10-13 승인된 S1·S2·S3 새 판(PRD REQ-open-to-unlock-021~028·AC-open-to-unlock-030~041, ADR-0001~0003 새 판과 새 ADR-0004, UXDR-0003·0004, 화면 04·05, 테스트 계획 TC-open-to-unlock-044~064)에 맞춘 재계획이다. 첫 판(2026-10-12 승인) task 는 모두 main 에 머지됐다. 이번 판은 진입 웨이브(TASK-0a·0b·0d)를 다시 열고, 바뀐 설계를 맡는 구현 task(TASK-2~8)를 다시 열며, 결제·계약 내용 화면을 맡는 TASK-9 를 새로 둔다. TASK-0c·TASK-1 은 바뀌지 않아 done 으로 둔다.

2026-10-14 S3 가 다시 승인됐다. 바뀐 것은 테스트 계획의 `baseline: green` 규칙과 TC-open-to-unlock-058 의 그 칸, ADR-0004 N절의 그 근거 한 줄뿐이고 결정·6절 심볼·TC 의 동작·관측은 그대로다. 그래서 task 분해·deps·V 항목 수는 바꾸지 않고 context 사본과 TASK-0b V2 의 red-first 예외만 맞췄다(N절).

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0001~0004 2·6절 원문과 Source 실제 배치 4.1·4.2), [context/TASK-0b.md](../context/TASK-0b.md)(테스트 계획 원문과 TASK-0a 에 맡긴 값), [context/TASK-0c.md](../context/TASK-0c.md)(ADR-0003 7절 CI 체크)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync open-to-unlock     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify open-to-unlock   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR 6절에 새로 든 공개 API 를 스텁으로 더하고 바뀐 타입을 기존 동작 그대로 맞추며 시험 진입점 몸체를 기존 화면에 묶는다 | done | _N/A_ | 6 |
| [TASK-0b](./TASK-0b.md) | 테스트 계획 새 판의 자동 TC 55개에 맞춰 바뀐 TC 를 고치고 새 TC 18개를 써서 새 관측이 스텁·지금 구현 대상으로 assertion 실패하는지 확인한다 | blocked | TASK-0a, TASK-0c, TASK-0d | 5 |
| [TASK-0c](./TASK-0c.md) | CI 를 CIC-0001 필수 job 과 CIC-0002 인수 테스트 job 으로 나누고 로컬 게이트와 명령이 같은지 확인한다 | done | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 새 TC 가 함께 쓸 궁합 유료 항목 픽스처·두 세션·문구 패턴·시간대 도우미를 QA 경로의 지원 모듈에 더하고 환경을 확인한다 | done | TASK-0a | 4 |
| [TASK-0m](./TASK-0m.md) | 이번 판 진입 웨이브(스텁·인수 테스트·테스트 환경)가 main 에 머지된 것을 확인하는 머지 게이트 | done | TASK-0a, TASK-0b, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 구매 기록에 열람·환불 처리 중·문의 접수 시각 칸을 더하고 조건부 갱신 한 문장으로 쓰는 저장소를 둔다 | done | TASK-0m | 6 |
| [TASK-2](./TASK-2.md) | 서버가 연 match-deep 에만 궁합 유료 항목을 읽어 돌려주고 결제 기록이 없는 브라우저의 열어보기도 같은 판정으로 받는다 | todo | TASK-0m, TASK-0b, TASK-1 | 6 |
| [TASK-3](./TASK-3.md) | 리포트 자리 컴포넌트에 누구나 열기 고지와 새 안내 문구를 넣고 방금 연 match-deep 은 궁합 유료 항목을 본문과 같은 갱신에 그린다 | todo | TASK-0m, TASK-0b, TASK-2 | 5 |
| [TASK-4](./TASK-4.md) | 궁합 페이지가 기존 궁합 유료 항목을 unchanged 갈래에서만 그리고 두 페이지가 고지·궁합 라벨을 넘기며 두 세션 보호 경로 렌더가 누출 0 을 보고한다 | todo | TASK-0m, TASK-0b, TASK-2, TASK-3 | 6 |
| [TASK-5](./TASK-5.md) | 환불 스크립트의 기간 판정을 결제 확인 KST 날짜 + 8일 00:00 KST 로 바꾸고 결과마다 첫 줄에 실행 시각을 적는다 | todo | TASK-0m, TASK-0b, TASK-1 | 8 |
| [TASK-6](./TASK-6.md) | 채우기 스크립트 출력 첫 줄에 실행 시각을 적어 체크리스트의 채우기 실행 시각으로 쓰게 한다 | todo | TASK-0m, TASK-0b, TASK-1 | 5 |
| [TASK-7](./TASK-7.md) | 환불 정책·이용약관 기존 조항의 결제 기준 문장 넷을 열어보기 기준으로 갈고 새 절 문장 2 를 날 단위 기간으로 바꿔 약관만 따로 낼 수 있게 한다 | todo | TASK-0m, TASK-0b | 7 |
| [TASK-8](./TASK-8.md) | 배포 체크리스트에 약관 배포 가지·약관 배포 뒤 문의 보류 항목·새 결제 화면 문구가 선 시각과 동의 문구 판 규칙·이 에픽 보강안 근거를 더한다 | todo | TASK-0m, TASK-0b | 6 |
| [TASK-9](./TASK-9.md) | 결제 화면의 다섯 요소와 계약 내용 화면의 제공 방법 칸을 열어보기 흐름 문구로 바꾸고 동의 기록 경로는 그대로 둔다 | todo | TASK-0m, TASK-0b, TASK-3 | 7 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (스텁)                     [TASK-0c CI: 첫 판 done]
  ↓
TASK-0d (테스트 환경, TASK-0a)
  ↓
TASK-0b (인수 테스트, TASK-0a·0c·0d)
  ↓
TASK-0m [머지 게이트, 상태 칸은 첫 판 done] + 구현 task 전부가 TASK-0b 를 직접 기다림   [TASK-1 저장소: 첫 판 done]
  ↓
TASK-2 (서버)  ‖  TASK-5 (환불 기간)  ‖  TASK-6 (채우기 출력)  ‖  TASK-7 (약관 기존 조항)  ‖  TASK-8 (체크리스트)
  ↓
TASK-3 (리포트 자리 컴포넌트, TASK-2)
  ↓
TASK-4 (페이지 연결, TASK-2·3)  ‖  TASK-9 (결제·계약 내용 화면, TASK-3)
```

- 크리티컬 패스: TASK-0a → TASK-0d → TASK-0b → TASK-0m → TASK-2 → TASK-3 → TASK-4(또는 TASK-9).
- TASK-9 가 TASK-3 뒤인 까닭: 둘 다 `apps/web/components/open-step/` 의 안내 띠 클래스와 메시지 사전 파일을 쓴다. 결제 화면 두 안내 띠는 TASK-3 이 누구나 열기 고지에 쓴 꼴을 그대로 가져온다(ADR-0004 2절).
- 배포 순서(ADR-0003 2절, TASK-8 체크리스트): (1) 마이그레이션 0005(첫 판에서 머지됨) → (2) 약관 배포 가지 P2(뿌리 R = 배포 직전 운영 main 커밋, 그 위에 `R..main` 의 약관 커밋(TASK-0a 약관 스텁 커밋·이번 판 TASK-7 커밋 등)만 `git cherry-pick -x`, 배포 전 확인 셋 뒤 배포. ADR-0003 2절, Q-open-to-unlock-30) → (3) 지침 대조·보강안 확인 → (4) D 를 정해 채우기(TASK-6 스크립트) → (5) 이번 판 TASK-2~7·9 가 머지된 main 커밋 H 배포(H 확인: `git merge-base --is-ancestor R H`, `git diff --quiet P2 H -- <약관 파일>`, 5 직전 운영 커밋이 P2). 이번 판에서는 main 머리에 첫 판 TASK-2·4 가 이미 있어 (2) 를 main 커밋으로 낼 수 없다. 그래서 첫 판의 "TASK-2 가 TASK-7 을 기다림" 의존을 걷고, 약관 커밋을 따로 얹을 수 있게 TASK-0a 는 약관 스텁을 따로 된 커밋에, TASK-7 은 약관 파일만 바꾸는 PR 에 두며 TASK-7 V6 이 PR 때 P2' 로 그 절차를 돌린다.
- 사람 대기: TASK-0a·0b·0d PR 머지와 TASK-0m 다시 열기(N절 상류 확인 요청 7), TASK-7 의 상류 확인 요청 1 답, 구현 task 가 모두 머지된 뒤 TASK-8 체크리스트를 따른 운영 배포 다섯 단계(배포 가지 만들기와 wrangler 원격 명령은 `ultra.config.json` deny 예시라 사람 몫), device_manual TC 아홉 개(028·029·030·032·034·039·056·057·064)의 서명.

### 커버리지

| 대상 | task V |
|---|---|
| REQ-open-to-unlock-001·002·004·005·007·009 | TASK-2, TASK-3(001·004·007), TASK-4(001·009), TASK-1(005) |
| REQ-open-to-unlock-003·006·008, UX-open-to-unlock-01·02 | TASK-3, TASK-4(006·UX) |
| REQ-open-to-unlock-021·022·023 | TASK-2(021·023), TASK-3(022·023), TASK-4(021·022·023) |
| REQ-open-to-unlock-010~013·020 | TASK-5 |
| REQ-open-to-unlock-014·015, NFR-open-to-unlock-01·03 | TASK-1(014), TASK-6 |
| REQ-open-to-unlock-016, UX-open-to-unlock-03 | TASK-7 |
| REQ-open-to-unlock-017~019 | TASK-8 |
| REQ-open-to-unlock-024~026, UX-open-to-unlock-04·05 | TASK-9 |
| REQ-open-to-unlock-027 | TASK-5(TC-054·055), TASK-8(TC-056) |
| REQ-open-to-unlock-028 | TASK-9(TC-058·059), TASK-8(TC-057) |
| NFR-open-to-unlock-02·04 | TASK-4(TC-040·041) |
| AC-open-to-unlock-001·002·008·012·024·026 | TASK-4(TC-001·002·011·016·040·041), TASK-2(TC-003·017) |
| AC-open-to-unlock-003·005·006·007·009 | TASK-2(TC-004·007·009·010·012), TASK-3(TC-005·008·013), TASK-1(TC-009·010·042) |
| AC-open-to-unlock-004·010·011 | TASK-3(TC-006·014·015) |
| AC-open-to-unlock-013~017·027·028·030 | TASK-5(TC-018~023·035~038·043·044), TASK-1(TC-042) |
| AC-open-to-unlock-018·019·023·025 | TASK-6(TC-024~026·031~034), TASK-1(TC-042) |
| AC-open-to-unlock-020·041 | TASK-7(TC-027·028·060~064) |
| AC-open-to-unlock-021·022·029·038·039 | TASK-8(TC-029·030·039·056·057), TASK-5(TC-055) |
| AC-open-to-unlock-031 | TASK-2(TC-045) |
| AC-open-to-unlock-032·033 | TASK-3(TC-047·049), TASK-4(TC-046·048) |
| AC-open-to-unlock-034·035·036·040 | TASK-9(TC-050~053·058·059) |
| AC-open-to-unlock-037 | TASK-5(TC-054) |

테스트 계획의 TC 64개(001~064)는 모두 어느 task 의 V 에 있다. 자동 TC 55개는 TASK-0b 가 쓰고(`authors`), device_manual TC 아홉(028·029·030·032·034·039·056·057·064)은 TASK-6·7·8 의 V 가 서명 준비를 맡는다.

## N. Notes

- 2026-10-13 재계획(S4a 재실행 반복 1, 직전 findings 없음): 상류가 2026-10-13 다시 승인됐다(brief.md 1절). 고친 것: context 두 파일(TASK-0a·0b)을 새 원문으로 바꾸고 Source 실제 배치 4.2 를 더함, context/TASK-0c 에 ADR-0003 7절 무변경 확인을 적음, 진입 웨이브 TASK-0a·0b·0d 를 이번 판 범위로 다시 엶, TASK-2·3·4 를 다른 브라우저·누구나 열기 고지·궁합 유료 항목으로, TASK-5 를 KST 날짜 단위 기간·실행 시각 첫 줄로, TASK-6 을 채우기 출력의 실행 시각으로, TASK-7 을 기존 조항 고치기·새 절 문장 2 로, TASK-8 을 배포 가지·문의 보류·동의 문구 판·보강안 근거로 다시 엶, 결제·계약 내용 화면 TASK-9 를 새로 둠. TASK-0c·TASK-1 은 설계가 바뀌지 않아 done 으로 둔다. 다시 연 task 의 첫 판 evidence 는 각 task N절에 남겼다.
- 다시 연 구현 task 가 TASK-0b 를 deps 에 직접 두는 까닭: 첫 판 TASK-0m 이 done 으로 남아 있어 상태 칸만으로는 이번 판 진입 웨이브가 끝나기 전에 구현 task 가 열린 것으로 읽힐 수 있다. 그래서 다시 연 구현 task 전부(TASK-2~8)와 새 TASK-9 가 TASK-0b 를 함께 기다린다. TASK-0b 는 TASK-0a·0d 를 deps 로 두어 셋이 모두 done 이어야 열린다.
- 2026-10-13 재계획 반복 2(findings `TASK-open-to-unlock-0m|plan-infra-04`): 반복 1 은 새 TC 가 없는 TASK-6·8 에 TASK-0b 를 두지 않아 두 task 가 이번 판 진입 웨이브 전에 claim 될 수 있었다(TASK-0a 는 `run-refund.ts` 의 `RefundRunResult.ranAt` 같은 공유 타입을 바꾼다). 두 task 에 TASK-0b 를 더했다. 이 세션은 TASK-0m 을 todo 로 고치고 evidence 를 지웠으나 그 값이 작업 트리에서 곧바로 done·evidence 로 되돌아갔다. task 상태는 task_claim·L0 몫이라 계획 세션이 다시 덮지 않았다.
- 2026-10-13 S4a 재기동 반복 1(직전 findings 없음): 작업 트리의 task 15개·context 3개를 이번 입력 사본(테스트 계획·PRD·ADR-0001~0004·UXDR-0001~0004·화면 01~05)과 다시 대조했다. TC 64개가 모두 어느 task V 에 있고 V 의 게이트 층이 테스트 계획 oracle 과 같으며(widget 18·integration 37·device_manual 9), TASK-0b `authors` 55개가 자동 TC 전부이고, `context/TASK-0a.md` 3절 시그니처가 ADR 6절 원문과 같음을 확인했다. 고칠 곳이 없어 task 파일은 바꾸지 않았다.
- 2026-10-13 S4a 재기동 반복 2(findings `TASK-open-to-unlock-7|plan-infra-03`): TASK-7 V6·TASK-8 (2)·V1·이 INDEX 3절이 ADR-0003 4절 G 가 거절한 배포 가지(첫 판 TASK-7 머지 커밋에서 따고 파일을 옮김)를 실었고 TASK-7 V6 은 CIC-0001 명령 가운데 둘만 돌렸다. 입력 사본의 ADR-0003(sha256 `4ff1e5f8…`)은 Q-open-to-unlock-30 답으로 2절에 약관 배포 가지를 더한 판이다. 고친 것: TASK-7 V6 을 뿌리 R(운영 main) + `git cherry-pick -x` + 확인 (2)·(3) + P2' 에서 CIC-0001 다섯 명령으로, 2절에 약관 파일만 바꾸는 「PR 꼴」 을 더함. TASK-8 (2) 를 ADR 2절 절차(운영 배포 기록, R, 얹을 커밋, 확인 셋)로, (5) 에 H 확인을, 두 항목 근거 칸에 R·P2·H 칸을, V1·V2·V4 를 그에 맞춤. TASK-0a 에 약관 스텁 세 파일을 따로 된 커밋에 두는 규칙(2절, V4)을 더함. context/TASK-0a 2.3·3.3·4.2 와 context/TASK-0c 1절을 새 ADR 원문으로 고침. V 항목 수는 바뀌지 않았다.
- 2026-10-14 S4a 재기동 반복 1(직전 findings 없음, S3 2026-10-14 재승인): 입력 사본 sha256 을 context 의 기록과 견주니 테스트 계획(`a161ca92…` → `333e48f8…`)과 ADR-0004(`743e67a7…` → `bae0cfab…`)만 달랐다. ADR-0001~0003 은 같다. 테스트 계획은 머리말에 `baseline: green` 규칙 줄을, TC-open-to-unlock-058 링크 줄에 `baseline: green` 을, N절 21 을 더했고 TC 의 동작·관측은 바꾸지 않았다. ADR-0004 는 N절에 그 근거 한 줄만 더했다. 고친 것: context/TASK-0b 의 1절 머리말 규칙과 2절 원문(TC-058 링크 줄, 원문 N절 20·21, 그리고 지난 사본이 빠뜨린 N절 20 반영분인 TC-029 의 R·P2·H 근거 칸·TC-064 의 배포 순서 5 뒤 재확인·5절 약관 배포 전 운영 변경 회귀 줄)과 sha256, context/TASK-0a 의 1절 sha256 과 2.4 끝 ADR-0004 N절 줄, TASK-0b V2 의 red-first 예외(새 TC 는 S3 승인본 `baseline: green` 만, 첫 판 TC 는 기준 커밋에서 green 인 유지 TC, 체크리스트 `plan-qa-04`·pipeline.md S4b task 검증), TASK-0a·TASK-9 노트의 TC-058 근거, 2절 표 상태 칸(TASK-0a·0d done, TASK-0b blocked 를 task 파일과 맞춤). task 수·deps·V 항목 수·`authors`·`tested-by` 는 바뀌지 않았다.
- 남는 차이: TASK-0b done 은 task 검증 통과이고 PR 머지가 아니다. 그래서 TASK-0b 직접 deps 만으로는 "진입 웨이브가 main 에 머지된 뒤" 를 보장하지 못한다. 그 보장은 TASK-0m 을 다시 여는 것으로만 선다(상류 확인 요청 7).
- 상류 확인 요청(엔지니어 → QA·PO·디자이너·사람). 계획은 아래를 권고대로 두고 진행하되 답이 다르면 해당 task 를 blocked 로 둔다.
  1. TC-open-to-unlock-062·063 과 약관 페이지 구조(QA·PO, TASK-7): (가) legal 페이지가 같은 페이지 아래 `PreviousVersions` 로 그리는 바뀌기 전 판(`apps/web/i18n/legal/KR.ko.json` 136·137·660·666행)에 AC-open-to-unlock-041 의 다섯 문장이 있고, 개정하면 지금 판도 바뀌기 전 판으로 옮겨진다. (나) UXDR-0004 가 그대로 두라는 조항 제목 「청약철회가 제한되는 경우」(`h2`), 같은 조항 둘째 문장(608행 "결제 화면에서 결제 전에 청약철회가 제한된다는 사실을 알리고 …"), 조항 제목 「청약철회 제한과 관계없이 환불받는 경우」(612행)가 `LEGAL_TIMING_PATTERNS` 의 `/청약철회[^.]*제한/` 에 맞고 "열어보기" 를 담지 않는다. 두 TC 는 지금 글대로면 Hold 를 지켜도 실패한다. 권고: 판정 범위를 지금 판 본문(`PreviousVersions` 밖)으로 좁히고 (나) 는 조항 제목 요소와 때를 적지 않는 문장을 빼도록 TC 를 고친다. 바뀌기 전 판의 글을 고치면 지난 계약 조건 기록이 바뀐다.
  2. UXDR-0004 N절 "168시간 이 든 기존 약관 문장" (디자이너): 2026-10-13 Source 의 `apps/web/i18n/legal/*.json` 에는 "168시간" 이 첫 판 새 절 문장 2(`open-step-terms.json` `clauseRefundWindow`) 하나뿐이고 기존 조항에는 없다. `refundWindowPhrase` 로 갈 기존 문장이 없어 TASK-7 은 새 절 문장 2 만 UXDR-0002 새 문구로 바꾼다.
  3. ADR 이 TASK-0a 에 맡긴 값(ADR-0001 N절 세션 P 쿠키·`getReportAccess` 저장소·기존 궁합 계산 대응, ADR-0003 N절 slug·약관 본문 위치·검색 결과, ADR-0004 N절 결제·계약 내용 화면 컴포넌트 경로와 대기·실패 표시 고르는 법·`labelAs`·`valueAs`·체크 시각 기록 경로): S4b 는 Product 를 쓰지 못해 TASK-0a PR 대응표와 `context/TASK-0a.md` 4.2 에 남긴다. ADR N절에 옮겨 적는 일은 PO·사람 몫이다.
  4. ADR-0003 2절은 다른 로캘 기존 조항의 번역 값을 TASK-0a 가 정해 사전에 두라고 했다. 이 계획은 TASK-0a 가 렌더를 바꾸지 않게 사전 쓰기를 TASK-7(약관)·TASK-9(결제·계약 내용 화면)로 옮겼고 TASK-0a 는 고칠 파일·줄을 대응표에 적는다.
  5. device_manual TC 서명 시점(테스트 계획 N절 6): 028·064 는 약관 배포 뒤, 029·030·056·057 은 열어보기 단계 운영 배포 뒤, 032·034 는 그 뒤 한 달, 039 는 지침 대조 기록 확정 뒤라 S5 출구와 때가 어긋날 수 있다. PO 가 S5 에서 면제(WVR)나 서명 시점을 정한다.
  6. Product `pipeline.yaml` 의 QA 쓰기 범위가 `dart_test.yaml`·`flutter_test_config.dart` 를 담는다(테스트 계획 N절 7). TASK-0b·0d 는 `test/acceptance/**`·`integration_test/acceptance/**` 안에서만 쓴다. 범위 줄은 사람이 고친다.
  7. TASK-0m 다시 열기(사람·L0): 이번 판 진입 웨이브 머지를 게이트로 다시 세우려면 S4b 기동 전에 `python3 ~/.ai-config/scripts/task_claim.py set open-to-unlock TASK-0m todo` 로 연다(task_claim 이 `task_reopened` 행을 쓰고 evidence 를 지운다). 그러면 L0 의 진입 웨이브 해제가 이번 판 TASK-0a·0b·0d 머지를 확인해 done 을 다시 쓴다. 열지 않으면 위 "남는 차이" 대로 구현 task 가 TASK-0b 검증 통과 뒤, 머지 전에 열릴 수 있다.
  8. 약관 배포 가지에 얹을 커밋(사람·PO, TASK-7·8): ADR-0003 2절은 약관 task 가 main 에 낸 커밋만 R 위에 얹는다. 운영 커밋 R 에 첫 판 약관 파일(`terms-messages.ts`·`OpenStepTermsSection.tsx`·`open-step-terms.json`)이 없으면 그 파일을 만든 첫 판 커밋도 얹어야 하는데, S4a 는 git 기록을 읽지 못해 그 커밋이 약관 파일만 바꿨는지 확인하지 못했다(첫 판 TASK-0a 스텁 커밋은 다른 파일과 섞였을 수 있다). 권고: 사람이 `git merge-base --is-ancestor <첫 판 TASK-7 머지 sha> R` 로 R 이 첫 판 약관을 담는지 먼저 본다. 담으면 이번 판 커밋만 얹고, 담지 않고 섞인 커밋이 나오면 TASK-7 을 blocked 로 두고 ADR-0003 이 그 경우의 얹을 것을 정하게 한다. 운영 배포 기록(R 을 읽는 곳)도 S4a 가 확정하지 못해 TASK-8 이 정하고 없으면 사람이 적는 칸으로 둔다.
  9. TASK-0b red-first 의 `baseline: green` 밖 green(QA·사람, TASK-0b): S3 테스트 계획은 `baseline: green` 을 TC-open-to-unlock-058 하나에만 달았다. 새 TC 가운데 접근 규칙만 보는 것(예: TC-open-to-unlock-045 의 다른 브라우저 열기 뒤 환불 거절 가운데 지금 main 이 이미 만족하는 단언)이 스텁·지금 main 에서 통과하고 대조군 단언으로도 assertion 실패가 되지 않으면 red-first 가 `red_first_missing` 으로 막는다. 이 계획은 그 TC 를 task 글로 풀지 않는다(`plan-qa-04`). TASK-0b PR 의 TC 별 결과에서 그런 TC 가 나오면 S3 테스트 계획에 `baseline: green` 을 달지 관측을 바꿀지 QA 가 정하고 사람이 S3 를 다시 승인한다. 2026-10-14 PR #73 의 `red_first_missing` 세 번이 이 경우인지는 이 세션이 TC 별 결과를 보지 못해 확인하지 못했다.
- 닫힌 확인: 배포 체크리스트·지침 대조 기록 경로(`.planning/epics/open-to-unlock/deploy-checklist.md`·`measurements/ftc-guideline-review.md`)는 첫 판 TASK-8 이 엔지니어 범위로 머지했다. 결제한 브라우저를 알아보는 장치는 S4a 검색에서 나오지 않았다(`context/TASK-0a.md` 4.2, TASK-0a 가 넓혀 다시 본다). 지목된 결제 화면 문구 셋은 다섯 요소 안에서만 나왔다(같은 표). 환불 스크립트 종료 코드 대응은 첫 판 TASK-5 에서 정했다.
- 운영 위험(PRD N절, task 없음): 배포 전 실구매는 열기 전 안내와 목차 없이 본문을 받았고 배포 순서 4 가 열람 시각을 D 로 채워 그 뒤 문의는 "열람함" 으로 거절된다. 약관 배포 뒤 들어온 문의도 보류했다가 같은 판정을 받는다(AC-open-to-unlock-037). 이 구매자에 대한 청약철회 제한이 고지 요건을 갖추는지는 지침 대조(TASK-8 양식)에서 운영자가 함께 본다.
- 다른 에픽 파일: TASK-5 는 payment-launch TASK-4 가 만든 `scripts/ops/refund*.mjs` 를, TASK-7 은 payment-launch TASK-5 약관 본문을, TASK-9 는 payment-launch 결제 화면(`components/premium/CheckoutForm.tsx`)·계약 내용 화면(`PurchaseReceipt.tsx`)을 고친다(ADR-0003 2절 겹침 정리). payment-launch TASK-6 체크리스트와 TASK-11 체크 시각 기록 경로는 고치지 않는다.
- S4b 워커는 Product 를 읽지 못해 설계 원문을 `context/` 세 파일과 brief.md 5절에 옮겼다. 원문과 다르면 원문이 이긴다.
