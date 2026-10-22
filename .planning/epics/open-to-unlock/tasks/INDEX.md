<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-10-10
last-reviewed: 2026-10-22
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

2026-10-13 판은 S1·S2·S3 새 판(PRD REQ-open-to-unlock-021~028·AC-open-to-unlock-030~041, ADR-0001~0003 새 판과 새 ADR-0004, UXDR-0003·0004, 화면 04·05, 테스트 계획 TC-open-to-unlock-044~064)에 맞춘 재계획이었다. 그 판의 진입 웨이브(TASK-0a·0b·0d)와 TASK-1·2·5·6·8 은 done 이고 TASK-3·4·9 는 todo, TASK-7 은 2026-10-14 워커가 사람 판단을 기다리며 멈췄다(PR #79).

2026-10-21 판은 그 멈춤에서 나온 사람 답 둘(Q-open-to-unlock-31 "지난 판 그대로", Q-open-to-unlock-32 "약관 파일만 가져오기")을 반영해 S2·S3 가 다시 승인된 데 맞춘 재계획이다. 바뀐 것은 약관 두 페이지의 판정 범위(「이전 판」 접힘을 뺀 지금 판 본문, 접힘 Key 둘, ADR-0003 6절 `PREVIOUS_VERSIONS_UX_KEY`·`currentVersionBodyText`), 때 문장 판정(테스트 계획 N절 23), 약관 배포 가지(epic root 끝 E 의 약관 파일 경로 가져오기, P2 로컬 게이트)다. ADR-0001·0002·0004 와 다른 TC 는 바뀌지 않았다. 그래서 진입 웨이브 가운데 TASK-0a(새 심볼 둘 스텁)·TASK-0b(TC-open-to-unlock-060~063)를 다시 열고, TASK-7(약관)·TASK-8(체크리스트 (2)·(5))을 다시 연다. task 는 15개 그대로이고 새 task 는 없다.

2026-10-22 판은 2026-10-21 TASK-7 PR #84 에서 나온 사람 답 하나(Q-open-to-unlock-33 "확정 문장에 괄호 넣기")를 반영해 S3 가 다시 승인된 데 맞춘 재계획이다. 그 사이 TASK-0a·0b·3·4·8·9 는 done 이 되었고 TASK-7 만 blocked(`scope_violation`)로 남았다. 바뀐 것은 환불 정책 「청약철회가 제한되는 경우」 확정 문장이 법 조항 괄호를 마침표 앞에 담는 것(UXDR-0004 2절, ADR-0003 2절·6절 주석)과 그에 맞춘 TC-open-to-unlock-061·062 의 괄호 판정·대조 (마), TC-open-to-unlock-029·064 의 관측 한 줄씩이다(테스트 계획 N절 24). 심볼·Key·TC 번호는 바뀌지 않았다. 그래서 TASK-0b(TC-061·062)와 TASK-7(괄호 자리)을 todo 로 다시 열고 나머지는 그대로 둔다. task 는 15개 그대로다.

2026-10-22(Q-open-to-unlock-34·35·36) 판은 TASK-7 PR #89 의 `review_block`(다른 판 9개 번역을 되돌린 사용자 결정이 설계에 없었다)에서 나온 사람 답 셋("한국 약관만 고침", "한국 판만 본다", "별도 파일 둘")을 반영해 S2·S3 가 다시 승인된 데 맞춘 재계획이다. 그 사이 TASK-0b 는 PR #88 로 done 이 되었고 TASK-7 은 blocked 로 남았다. 바뀐 것은 고치는 약관 판이 KR.ko 하나라는 것(다른 판 번역 없음, `Page` 의 바꾸기는 KR.ko 판에서만, 새 상수 `OPEN_STEP_LEGAL_EDITION`), 열어보기 약관 문구가 `KR.ko.json` 옆 별도 파일 둘(`open-step-terms.json`·`open-step-legal.json`)에 있고 `KR.ko.json` 은 고치지 않고 렌더할 때 간다는 것, 약관 배포 가지의 약관 파일 목록·확인 (3)·H 확인이 파일 단위가 되고 jq 단계가 없어졌다는 것이다(ADR-0003 1·2·4·6절, UXDR-0002·0004 2절, UX-open-to-unlock-03 1절, 테스트 계획 N절 25·27). 심볼 이름·인자·Key·한국어 문구·TC 번호는 바뀌지 않았다. 그래서 TASK-0a(새 상수와 `open-step-legal.json` 스텁), TASK-0b(TC-027·060~063), TASK-7(약관 구현), TASK-8(체크리스트 약관 파일 목록과 확인 (3)·H 확인)을 todo 로 다시 연다. task 는 15개 그대로다.

- brief: [brief.md](../brief.md)
- 설계 사본(S4b 워커용): [context/TASK-0a.md](../context/TASK-0a.md)(ADR-0001~0004 2·6절 원문과 Source 실제 배치 4.1·4.2·4.3), [context/TASK-0b.md](../context/TASK-0b.md)(테스트 계획 원문, 접힘 Key 원문, TASK-0a 에 맡긴 값), [context/TASK-0c.md](../context/TASK-0c.md)(ADR-0003 7절 CI 체크와 지금 CI)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync open-to-unlock     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify open-to-unlock   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0003 6절에 새로 든 약관 판 상수와 고친 조항 문구 파일을 스텁으로 더하고 판 고르기·문구 파일·렌더 갈기 자리의 Source 대응을 적는다 | todo | _N/A_ | 5 |
| [TASK-0b](./TASK-0b.md) | 테스트 계획 2026-10-22(Q-34·35·36) 판대로 약관 TC 다섯에 약관 판 단언과 문구 파일 두 개·`KR.ko.json` 판정을 더해 스텁 대상으로 assertion 실패하는지 확인한다 | todo | TASK-0a, TASK-0c, TASK-0d | 5 |
| [TASK-0c](./TASK-0c.md) | CI 를 CIC-0001 필수 job 과 CIC-0002 인수 테스트 job 으로 나누고 로컬 게이트와 명령이 같은지 확인한다 | done | _N/A_ | 5 |
| [TASK-0d](./TASK-0d.md) | 새 TC 가 함께 쓸 궁합 유료 항목 픽스처·두 세션·문구 패턴·시간대 도우미를 QA 경로의 지원 모듈에 더하고 환경을 확인한다 | done | TASK-0a | 4 |
| [TASK-0m](./TASK-0m.md) | 이번 판 진입 웨이브(스텁·인수 테스트·테스트 환경)가 epic root 에 머지된 것을 확인하는 머지 게이트 | done | TASK-0a, TASK-0b, TASK-0c, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 구매 기록에 열람·환불 처리 중·문의 접수 시각 칸을 더하고 조건부 갱신 한 문장으로 쓰는 저장소를 둔다 | done | TASK-0m | 6 |
| [TASK-2](./TASK-2.md) | 서버가 연 match-deep 에만 궁합 유료 항목을 읽어 돌려주고 결제 기록이 없는 브라우저의 열어보기도 같은 판정으로 받는다 | done | TASK-0m, TASK-0b, TASK-1 | 6 |
| [TASK-3](./TASK-3.md) | 리포트 자리 컴포넌트에 누구나 열기 고지와 새 안내 문구를 넣고 방금 연 match-deep 은 궁합 유료 항목을 본문과 같은 갱신에 그린다 | done | TASK-0m, TASK-0b, TASK-2 | 5 |
| [TASK-4](./TASK-4.md) | 궁합 페이지가 기존 궁합 유료 항목을 unchanged 갈래에서만 그리고 두 페이지가 고지·궁합 라벨을 넘기며 두 세션 보호 경로 렌더가 누출 0 을 보고한다 | done | TASK-0m, TASK-0b, TASK-2, TASK-3 | 6 |
| [TASK-5](./TASK-5.md) | 환불 스크립트의 기간 판정을 결제 확인 KST 날짜 + 8일 00:00 KST 로 바꾸고 결과마다 첫 줄에 실행 시각을 적는다 | done | TASK-0m, TASK-0b, TASK-1 | 8 |
| [TASK-6](./TASK-6.md) | 채우기 스크립트 출력 첫 줄에 실행 시각을 적어 체크리스트의 채우기 실행 시각으로 쓰게 한다 | done | TASK-0m, TASK-0b, TASK-1 | 5 |
| [TASK-7](./TASK-7.md) | 한국 약관 판(KR.ko) 환불 정책·이용약관 지금 판 본문의 결제 기준 문장 넷을 렌더할 때 열어보기 기준으로 갈고(법 조항 괄호는 고친 문장 안) 새 절 문구를 별도 파일 둘에 두며 「이전 판」 접힘에 Key 를 달아 약관 파일만 따로 낼 수 있게 한다 | todo | TASK-0m, TASK-0a, TASK-0b | 7 |
| [TASK-8](./TASK-8.md) | 배포 체크리스트 (2)·(5) 의 약관 파일 목록을 별도 파일 둘로 좁히고 jq 단계를 걷어 배포 전 확인 (3)·H 확인을 파일 이름·약관 파일 비교만으로 한다 | todo | TASK-0m, TASK-0b | 5 |
| [TASK-9](./TASK-9.md) | 결제 화면의 다섯 요소와 계약 내용 화면의 제공 방법 칸을 열어보기 흐름 문구로 바꾸고 동의 기록 경로는 그대로 둔다 | done | TASK-0m, TASK-0b, TASK-3 | 7 |

## 3. 실행 순서

의존성 그래프. 위에서 아래 = 선행. 병렬 가능한 task는 같은 줄.

```
TASK-0a (OPEN_STEP_LEGAL_EDITION·open-step-legal.json 스텁)   [TASK-0c CI·TASK-0d 지원 모듈: done]
  ↓
TASK-0b (TC-027·060~063 약관 판 단언·문구 파일 판정, TASK-0a·0c·0d)
  ↓
TASK-0m [머지 게이트, 상태 칸은 L0 몫] + TASK-7·8 이 TASK-0b 를 직접 기다림   [TASK-1·2·3·4·5·6·9: done]
  ↓
TASK-7 (약관, TASK-0a·0b)   TASK-8 (체크리스트, TASK-0b)
```

- 크리티컬 패스: TASK-0a → TASK-0b → TASK-7. TASK-0a 는 상수 하나와 JSON 파일 하나라 작고 TASK-0b 는 TC 다섯의 머리 단언과 파일 판정이다. TASK-8 은 문서만 고쳐 TASK-7 과 나란히 간다.
- TASK-8 을 다시 여는 까닭: 지금 체크리스트 「약관 파일 목록」 의 `apps/web/i18n/legal/*.json` 은 `KR.ko.json` 과 다른 나라 판 열한 파일을 담는다. 새 ADR-0003 2절은 그 파일들이 `git diff --name-only R P2` 에 나오면 확인 (3) 실패로 정했고, 그 목록대로 경로를 가져오면 R 의 `KR.ko.json` 운영 변경이 되돌려진다(4절 J). 메시지 사전 jq 소절과 H 확인 4(jq 비교)도 새 판에서 걷혔다. 약관 파일 목록은 `context/TASK-0a.md` 4.5 와 TASK-7 2절이 같다. TASK-7 PR 이 다른 목록을 확정하면 TASK-8 을 다시 여는 재계획으로 돌린다.
- TASK-7 이 TASK-0a 를 직접 deps 에 두는 까닭: 둘이 `legal-clause-messages.ts`·`open-step-legal.json` 을 함께 쓴다. TASK-0b 를 거쳐 이미 뒤에 서지만 같은 파일 규칙(sdlc-plan 4절)대로 적는다.
- (2026-10-21 판 기록, 셋은 지금 done) TASK-3·4·9 가 그 판 TASK-0b 를 기다린 까닭: 셋은 약관 파일을 건드리지 않지만, TASK-0b 의 red-first 는 이 웨이브 기준 커밋(이 INDEX 를 승인한 Source 커밋)에서 red 인 TC 가 TASK-0b PR 에서 assertion 실패로 남기를 본다. TASK-3·4·9 가 TASK-0b 보다 먼저 epic root 에 머지되면 그 `tested-by` TC(046~053 등)가 기준에서 red, TASK-0b PR 에서 green 이 되어 TASK-0b 가 `red_first_missing` 으로 막힐 수 있다. 2026-10-13 판 TASK-0b 의 deps 직접 규칙(N절)을 그대로 둔다.
- TASK-9 가 TASK-3 뒤인 까닭: 둘 다 `apps/web/components/open-step/` 의 안내 띠 클래스와 메시지 사전 파일을 쓴다(ADR-0004 2절).
- 배포 순서(ADR-0003 2절, TASK-8 체크리스트): (1) 마이그레이션 0005(첫 판에서 머지됨) → (2) 약관 배포 가지 P2(뿌리 R = 배포 직전 운영 main 커밋, 가져올 곳 E = 원격 epic root 끝, R 에서 딴 가지에 `git checkout E -- <약관 파일>` 커밋 하나, P2 로컬 게이트 다섯 명령, 배포 전 확인 셋 뒤 배포. 확인 (3) 은 `git diff --name-only R P2` 에 `KR.ko.json`·다른 판 파일·메시지 사전이 없는지 파일 이름만 본다. Q-open-to-unlock-30·32·36) → (3) 지침 대조·보강안 확인 → (4) D 를 정해 채우기(TASK-6 스크립트) → (5) epic root 가 main 에 머지된 뒤의 main 커밋 H 배포(H 확인: `git merge-base --is-ancestor R H`, 별도 파일 둘을 포함한 `git diff --quiet P2 H -- <약관 파일>`, 5 직전 운영 커밋이 P2). 약관 파일 목록은 `context/TASK-0a.md` 4.5 이고 TASK-8 이 체크리스트 「약관 파일 목록」 에 옮기며 TASK-7 PR 이 같은지 확정한다.
- 사람 대기: TASK-0b PR 머지와 TASK-0m 다시 열기(N절 상류 확인 요청 7), 상류 확인 요청 10·11 의 답, S5 뒤 epic root 의 main 머지, 그 뒤 TASK-8 체크리스트를 따른 운영 배포 다섯 단계(배포 가지 만들기와 wrangler 원격 명령은 `ultra.config.json` deny 예시라 사람 몫), device_manual TC 아홉 개(028·029·030·032·034·039·056·057·064)의 서명.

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

테스트 계획의 TC 64개(001~064)는 모두 어느 task 의 V 에 있다. 자동 TC 55개는 TASK-0b 가 쓰고(`authors`), device_manual TC 아홉(028·029·030·032·034·039·056·057·064)은 TASK-6·7·8 의 V 가 서명 준비를 맡는다. 2026-10-21 판이 관측을 바꾼 TC 는 028·029·060~064 이고 그 V 는 TASK-0b(060~063 작성), TASK-7(027·028·060~064), TASK-8(029)이다. 2026-10-22 판이 관측을 바꾼 TC 는 029·061·062·063·064 이고 그 V 는 TASK-0b(061·062 작성, 063 대조 이름), TASK-7(061~064), TASK-8(029, 체크리스트 (5) H 확인 2번 줄이 이미 담음)이다. 2026-10-22(Q-34·35·36) 판이 관측·전제를 바꾼 TC 는 027·028·029·061·064 이고 공통 규칙(약관 판 단언)이 060·062·063 에 닿는다. 그 V 는 TASK-0b(027·060~063 작성), TASK-7(027·028·060~064, V1·V4·V5·V6·V7), TASK-8(029, V2·V4)이다.

## N. Notes

- 2026-10-22(Q-open-to-unlock-34·35·36) 재계획(S4a 반복 1, 직전 findings 없음. 입력 사본에 `findings/` 가 없다): 입력 사본 sha256 을 지난 기록과 견주니 ADR-0003(`2091b941…` → `2c8ebb6c…`), 테스트 계획(`bd2e92ec…` → `87aee799…`, 원문 N절 25·26·27), UX-open-to-unlock-03(`3d278ee6…` → `a5b36bcc…`), UXDR-0004(`03f4783b…` → `64b044bd…`)가 달랐고 UXDR-0002(5.7 끝 줄)와 PRD(REQ-open-to-unlock-016·AC-open-to-unlock-020·041 을 KR.ko 판 페이지로 좁힘, 5절 범위 밖·용어집 `kr_legal_edition`)도 바뀌었다. ADR-0001 `ccceff89…`·0002 `2dd2a80f…`·0004 `bae0cfab…` 는 같다. 새 사람 답은 Q-open-to-unlock-34·35·36 이고 questions.md 에 그 뒤의 새 질문은 없다. TC 번호·`verifies`·`oracle`·`baseline`(TC-open-to-unlock-058 하나)과 심볼 이름·인자·Key·한국어 문구는 그대로다. 고친 것:
  - ADR-0003 N절이 S4a TASK-0a 몫으로 남긴 셋을 Source 에서 닫았다(`context/TASK-0a.md` 4.5). `ko` 는 `editionFor` 가 live 판 `KR` 하나를 골라 헤더와 상관없이 KR.ko 판이다. 고칠 다섯 자리 가운데 네 문장은 `KR.ko.json` 35·38·601·607행 문자열 하나씩 안에 통째로 있고 "168시간" 은 없다. `open-step-terms.json` 은 로캘 키 한 겹이고 `open-step-legal.json` 은 없다. 셋 다 ADR 가정과 맞아 ADR-0003 으로 돌릴 것이 없다.
  - context/TASK-0a: 1절 sha256, 2.3 의 얹는 법·약관 파일·확인 (3)·H 확인·약관 페이지 부연(KR.ko 판에서만, 괄호 줄, 문구 파일 줄, AC-041 줄, 다른 판 줄), 리스크 표(두 줄 고침·두 줄 더함), 4절 J·1절 제약 두 줄, 3.3(`OPEN_STEP_LEGAL_EDITION`, `Page` 판 조건, 두 getter, 별도 파일 둘 키 줄, 체크리스트 근거 칸 둘)을 원문대로 고치고 4.5 를 더했다. context/TASK-0b: 머리 sha256, 2절 원문의 1절 위험 줄·공통 규칙 둘·TC-027·028·029·061·064·5절 두 줄·N절 25·26·27, 3절 sha256 과 UX-03 1절 단락, 4절 판 고르기·문구 파일 지금 꼴을 고쳤다. context/TASK-0c 는 7절이 바뀌지 않았다는 줄만 더했다.
  - TASK-0a 를 todo 로 다시 열어 `OPEN_STEP_LEGAL_EDITION` 과 `open-step-legal.json` 빈 값 스텁을 두게 했다. `open-step-terms.json` 은 펴지 않게 해서 TC-027 파일 판정이 기준에서 red 다.
  - TASK-0b 를 TC-027·060~063 범위로 다시 열었다(`authors` 55개 그대로). V3 을 `KR.ko.json` 문자열 모으기의 거짓 통과 근거로 바꿨다.
  - TASK-7 을 blocked(PR #89 `review_block`)에서 todo 로 되돌리고 2절(문구 파일 둘, getter, KR.ko 판에서만, `KR.ko.json` 무변경 렌더 갈기, 다른 판 번역 걷기, 약관 파일 목록)과 V1·V4·V5·V6·V7 을 고쳤다. deps 에 TASK-0a 를 더했다. V 수는 7 그대로다.
  - TASK-8 을 todo 로 다시 열어 약관 파일 목록·메시지 사전 jq 소절·확인 3·H 확인 4·근거 칸을 새 판으로 고치게 했다. V 는 5 그대로이고 내용을 바꿨다.
  - TASK-0m 은 N절 한 줄만 더했다(상태는 L0 몫). TASK-1~6·9 와 TASK-0c·0d 는 바뀐 설계에 닿지 않아 그대로다. TASK-9 의 결제·계약 내용 화면 다른 언어 옮기기는 UXDR-0003 2절 그대로다(약관 판 범위와 다르다).
- 2026-10-22 재계획(S4a 반복 1, 직전 findings 없음): 입력 사본 sha256 을 2026-10-21 기록과 견주니 ADR-0003(`b7d2ef70…` → `2091b941…`), 테스트 계획(`3db35a33…` → `bd2e92ec…`, 원문 N절 24), UX-open-to-unlock-03(`64afe56d…` → `3d278ee6…`), UXDR-0004(`4fedb694…` → `03f4783b…`)가 달랐다. ADR-0001 `ccceff89…`·0002 `2dd2a80f…`·0004 `bae0cfab…` 는 같다. 새 사람 답은 Q-open-to-unlock-33("확정 문장에 괄호 넣기") 하나이고 questions.md 에 그 뒤의 새 질문은 없다. 테스트 계획 N절 24 대로 PRD·UX Key 레지스트리·ADR-0001·0002·0004·UXDR-0001~0003 은 달라진 곳이 없고 TC 번호·`verifies`·`oracle`·`baseline`(TC-open-to-unlock-058 하나)도 그대로다. 고친 것:
  - context/TASK-0b: 머리 sha256, TC-open-to-unlock-029·061·062·063·064 와 5절 TASK-5 회귀 줄을 원문대로 고치고 원문 N절 24 를 옮겼다. 3절에 UX-open-to-unlock-03·UXDR-0004 새 sha256 과 UXDR-0004 2절 괄호 줄, 고친 「청약철회가 제한되는 경우」 문장을 더했다.
  - context/TASK-0a: 1절 ADR-0003 sha256, 2.3 약관 페이지 부연의 법 조항 괄호 줄, 3.3 `Page` 주석 한 줄과 `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 주석을 원문대로 고쳤다. 4.4 에 이 세션이 Source 에서 확인한 것(괄호가 `KR.ko.json` 607행 같은 문자열 안에 있고 666행은 `previous` 안, epic root 의 기존 약관 테스트에 괄호를 기대하는 줄 없음)을 적었다. context/TASK-0c 는 7절이 바뀌지 않았다는 줄만 더했다.
  - TASK-0b 를 TC-open-to-unlock-061·062 범위로 다시 열었다(todo, `authors` 55개 그대로). TASK-7 을 blocked 에서 todo 로 되돌리고 2절(607행 문단의 괄호까지 통째로 갈기, 다른 로캘 번역, 괄호 조각 기대값, 약관 파일 목록과 체크리스트 대조, Product 쓰기 제외)과 V1·V3·V4·V5·V6·V7 을 고쳤다. V 수는 7 그대로다.
  - TASK-0a(새 심볼 없음), TASK-8(3절 둘째 불릿), 그 밖의 done task 는 다시 열지 않았다. TASK-0m 은 상태가 L0 몫이라 그대로이고 TASK-7 이 TASK-0b 를 deps 에 직접 둔다(아래 줄).
  - 2절 표의 상태 칸을 task 파일과 맞췄다(TASK-0a·3·4·8·9 done).
- 2026-10-21 재계획(S4a 반복 1, 직전 findings 없음): 입력 사본 sha256 을 context 의 기록과 견주니 테스트 계획(`333e48f8…` → `3db35a33…`, 원문 N절 22·23)과 ADR-0003(`4ff1e5f8…` → `b7d2ef70…`, Q-open-to-unlock-31·32 답)이 달랐다. ADR-0001·0002·0004 는 같다. PRD 는 REQ-open-to-unlock-016·AC-open-to-unlock-020·041 범위를 지금 판 본문으로 좁혔고(N절 2026-10-14 줄), UXDR-0004 와 UX-open-to-unlock-03 은 접힘 Key 둘을 더했다. 고친 것:
  - context/TASK-0b: 1절 위험 줄, widget 심볼 칸, 공통 규칙 셋(지금 판 본문, 접힘 자리 확인, 때 패턴), TC-028·029·060~064, 5절 두 줄, 원문 N절 19 구절·22·23 을 원문대로 옮기고 sha256 을 고쳤다. 3절에 brief.md 에 없는 접힘 Key 둘과 UXDR-0004 새 줄 원문을, 4절에 `PreviousVersions` 가 「이전 판」 접힘이라는 것을 더했다.
  - context/TASK-0a: 2.3 ADR-0003 원문(결정 줄, 배포 순서 2, 약관 배포 가지, 개정 약관 항목, 접힘 줄), 리스크 표, 4절 H·I, 7절 P2 단락, 3.3 의 새 심볼 둘과 체크리스트 근거 칸을 고쳤다. 4.3 표에 이 세션이 Source 에서 확인한 것(접힘 파일 `apps/web/components/PreviousVersions.tsx`, 지난 판 글 `previous`·`previousLabel`, `apps/web/messages/` 없음 → jq 단계 해당 없음, 약관 파일 목록, 약관 파일이 기대는 약관 밖 모듈, R 에 있을 수 있는 기존 약관 테스트)을 적었다. 4.2 의 두 행(`previous`·`LEGAL_TIMING_PATTERNS`)을 닫았다.
  - context/TASK-0c: 7절 머리 단락(epic root 로 가는 task PR, 두 대상 가지 필수)과 P2 단락을 옮기고, 지금 CI 의 필터 없는 `pull_request` 가 두 대상을 모두 담아 TASK-0c 를 다시 열지 않는다는 판단을 3절에 적었다.
  - TASK-0a·0b 를 이 판 범위로 다시 열었다(todo). TASK-7 을 blocked 에서 todo 로 되돌리고 2절·V2~V7 을 지금 판 본문·접힘 Key·경로 가져오기 P2' 로 고쳤다. TASK-8 을 다시 열어 (2)·(5)·3.3·3.4 를 고치게 하고 V 를 6 에서 5 로 줄였다(지난 판에 머지된 칸을 보던 옛 V2·V3 을 새 V3 의 무변경 확인으로 합쳤고, 이 판에 바뀌지 않는 `measurements/` 를 범위에서 뺐다). TASK-0m 은 V1·V2·제목을 epic root 머지로 고쳤다(상태는 L0 몫이라 그대로).
  - 2절 표의 상태 칸을 task 파일과 맞췄다(TASK-0b·2·5·6·8 이 지난 표에서 blocked·todo 로 남아 있었다).
  - 다시 연 task 의 지난 evidence 는 각 task N절에 남겼다.
- 2026-10-21 S4a 재기동 반복 1(직전 findings 없음): 입력 사본 sha256 이 위 재계획의 기록과 모두 같다(ADR-0001 `ccceff89…`·0002 `2dd2a80f…`·0003 `b7d2ef70…`·0004 `bae0cfab…`, 테스트 계획 `3db35a33…`, UX-open-to-unlock-03 `64afe56d…`, UXDR-0004 `4fedb694…`). PRD 의 REQ 001~028·NFR 01~04·AC 001~041, 테스트 계획 TC 001~064 와 `baseline: green`(TC-open-to-unlock-058 하나)도 같고 questions.md 에 Q-open-to-unlock-32 뒤의 새 질문은 없다. 그래서 task 분해·deps·V 는 바꾸지 않았다. 바뀐 것은 이번 기동의 brief.md 가 5.3 에 접힘 Key 둘, 5.9 에 UXDR-0004 새 줄을 담게 된 것뿐이라 "brief.md 5.3 에 없다" 는 줄(1절 설계 사본 줄, 아래 S4b 워커 줄, TASK-0b 2절, `context/TASK-0b.md` 3절)을 고쳤다. TASK-8 3절 TASK-0b 설명의 "2026-10-13 판 진입 웨이브" 를 "이 판" 으로 고쳤다.
- 다시 연 구현 task 가 TASK-0b 를 deps 에 직접 두는 까닭: TASK-0m 이 지난 판 done 으로 남아 있어 상태 칸만으로는 이번 판 진입 웨이브가 끝나기 전에 구현 task 가 열린 것으로 읽힐 수 있다. 그래서 todo 인 구현 task 전부(2026-10-22(Q-34·35·36) 판에서는 TASK-7·8)가 TASK-0b 를 함께 기다린다. TASK-0b 는 TASK-0a·0d 를 deps 로 두어 둘이 모두 done 이어야 열린다. 3절 둘째 불릿의 red-first 까닭도 같은 결론이다.
- 남는 차이: TASK-0b done 은 task 검증 통과이고 PR 머지가 아니다. 그래서 TASK-0b 직접 deps 만으로는 "진입 웨이브가 epic root 에 머지된 뒤" 를 보장하지 못한다. 그 보장은 TASK-0m 을 다시 여는 것으로만 선다(상류 확인 요청 7).
- 상류 확인 요청(엔지니어 → QA·PO·디자이너·인프라·사람). 계획은 아래를 권고대로 두고 진행하되 답이 다르면 해당 task 를 blocked 로 둔다.
  1. (2026-10-21 닫힘) TC-open-to-unlock-062·063 과 약관 페이지 구조: Q-open-to-unlock-31 답과 테스트 계획 N절 22·23 이 판정 범위를 지금 판 본문으로 좁히고 때 문장 판정을 `TIME_MARKER_PATTERNS` 와 함께 보게 했다. 권고와 같다.
  2. UXDR-0004 N절 "168시간 이 든 기존 약관 문장" (디자이너): `apps/web/i18n/legal/*.json` 의 지금 판 본문에는 "168시간" 이 첫 판 새 절 문장 2(`open-step-terms.json` `clauseRefundWindow`) 하나뿐이다(2026-10-13 확인, `context/TASK-0a.md` 4.2). `refundWindowPhrase` 로 갈 기존 문장이 없어 TASK-7 은 새 절 문장 2 만 UXDR-0002 새 문구로 바꾼다. `previous` 안의 "168시간" 은 Q-open-to-unlock-31 답대로 그대로다.
  3. ADR 이 TASK-0a 에 맡긴 값(ADR-0001 N절 세션 P 쿠키·`getReportAccess` 저장소·기존 궁합 계산 대응, ADR-0003 N절 slug·약관 본문 위치·검색 결과·접힘 파일·jq, ADR-0004 N절 결제·계약 내용 화면 컴포넌트 경로와 대기·실패 표시 고르는 법·`labelAs`·`valueAs`·체크 시각 기록 경로): S4b 는 Product 를 쓰지 못해 TASK-0a PR 대응표와 `context/TASK-0a.md` 4.2·4.3 에 남긴다. ADR N절에 옮겨 적는 일은 PO·사람 몫이다.
  4. (2026-10-22 약관 쪽 닫힘) ADR-0003 2절의 다른 로캘 약관 번역은 Q-open-to-unlock-34 답("한국 약관만 고침")으로 걷혔다. TASK-7 은 다른 판 파일을 바꾸지 않는다. 결제·계약 내용 화면 문구의 다른 언어 옮기기(UXDR-0003 2절)는 TASK-9 에서 그대로다.
  5. device_manual TC 서명 시점(테스트 계획 N절 6): 028·064 는 약관 배포 뒤(064 는 5 뒤 재확인까지), 029·030·056·057 은 열어보기 단계 운영 배포 뒤, 032·034 는 그 뒤 한 달, 039 는 지침 대조 기록 확정 뒤라 S5 출구와 때가 어긋날 수 있다. 5 의 배포는 epic root 가 S5 뒤 main 에 머지된 다음이라 029·030·056·057·064(5 뒤) 는 S5 안에서 서명할 수 없다. PO 가 S5 에서 면제(WVR)나 서명 시점을 정한다.
  6. Product `pipeline.yaml` 의 QA 쓰기 범위가 `dart_test.yaml`·`flutter_test_config.dart` 를 담는다(테스트 계획 N절 7). TASK-0b·0d 는 `test/acceptance/**`·`integration_test/acceptance/**` 안에서만 쓴다. 범위 줄은 사람이 고친다.
  7. TASK-0m 다시 열기(사람·L0): 이번 판 진입 웨이브 머지를 게이트로 다시 세우려면 S4b 기동 전에 `python3 ~/.ai-config/scripts/task_claim.py set open-to-unlock TASK-0m todo` 로 연다(task_claim 이 `task_reopened` 행을 쓰고 evidence 를 지운다). 그러면 L0 의 진입 웨이브 해제가 이번 판 TASK-0a·0b 머지를 확인해 done 을 다시 쓴다. 열지 않으면 위 "남는 차이" 대로 구현 task 가 TASK-0b 검증 통과 뒤, 머지 전에 열릴 수 있다.
  8. (2026-10-21 바뀜) 운영 커밋 R 과 약관 파일(사람·PO, TASK-7·8): cherry-pick 할 커밋을 고르던 지난 질문은 Q-open-to-unlock-32 답(경로 가져오기)으로 닫혔다. 남는 것은 R 에 없거나 다른 꼴인 약관 밖 모듈(`@/i18n/*`·`@/lib/legal`·`./ux-key` 등, `context/TASK-0a.md` 4.3)에 약관 파일이 기대는지다. S4a 는 R(질문 때 `31a9f70`)을 읽지 못해 확인하지 못했다. TASK-7 V6 의 P2' 가 R 위에서 로컬 게이트로 보고, 걷을 수 없는 의존이면 TASK-7 을 blocked 로 둔다(ADR-0003 2절 「만든 뒤 빌드」 의 "멈춰 S4a 로 돌린다"). 운영 배포 기록(R 을 읽는 곳)은 TASK-8 이 2026-10-13 판에서 정한 것을 쓴다.
  9. TASK-0b red-first 의 `baseline: green` 밖 green(QA·사람, TASK-0b): S3 테스트 계획은 `baseline: green` 을 TC-open-to-unlock-058 하나에만 달았다. 고친 넷(060~063)이 스텁·지금 epic root 에서 통과하고 대조군 단언으로도 assertion 실패가 되지 않으면 red-first 가 `red_first_missing` 으로 막는다. 이 계획은 그 TC 를 task 글로 풀지 않는다(`plan-qa-04`). 그런 TC 가 나오면 S3 테스트 계획에 `baseline: green` 을 달지 관측을 바꿀지 QA 가 정하고 사람이 S3 를 다시 승인한다.
  10. (2026-10-21 새로) P2 로컬 게이트와 R 의 기존 약관 테스트(엔지니어·QA → PO·사람, 테스트 계획 N절 22 상류 확인 요청 design-qa-01 을 옮김, TASK-7·8): ADR-0003 2절은 P2 에 테스트 파일을 가져오지 않고 P2 에서 로컬 게이트를 통과해야 배포 순서 2 를 낸다. epic root 의 `apps/web/lib/__tests__/legalPageRefundSection.test.ts`(인수 테스트 경로 밖)는 54행이 지금 판 옛 문장을, 79행이 이용약관에 `ux.open_to_unlock.03` 이 없기를 기대한다. 이 파일이 R 에 있으면 P2 의 `corepack pnpm test --exclude '**/acceptance/**'` 가 TASK-7 의 고친 문장·Key 때문에 깨질 수 있다. 2026-10-22 Q-open-to-unlock-33 답으로 R 의 기존 약관 테스트가 괄호 조각을 따로 기대하면 깨질 자리가 하나 더 늘었다(테스트 계획 N절 24). epic root 의 그 파일에는 "전자상거래법" 을 기대하는 줄이 없다(`context/TASK-0a.md` 4.4). 이 질문은 2026-10-22 입력 questions.md 에도 아직 없다. 선택지는 테스트 계획 N절 22 의 셋((가) 그 테스트 파일을 약관 파일 목록에 넣어 E 판을 함께 가져온다 / (나) R 의 기존 약관 테스트가 옛 문장을 기대하지 않음을 확인하고 기대하면 (가) / (다) P2 로컬 게이트에서 그 테스트만 빼고 까닭을 체크리스트에 적는다)이다. 권고: (가). 그 파일은 약관 파일만 시험하고 E 에서 CIC-0001 을 통과한 판이라 P2 가 약관 파일과 그 시험을 같은 판으로 맞추며, 빼는 (다) 보다 확인이 약해지지 않는다. 다만 그 테스트가 R 에 없는 시험 도우미를 import 하면 (가) 도 타입 검사에서 깨지므로 TASK-7 V6 의 P2' 결과로 정한다. 제안 표지 `[S3]`. 이 트랙은 질문 파일에 쓰지 않으므로 대화 세션이 옮긴다. 답 전에는 TASK-7 V6 이 깨지는 테스트를 적고 TASK-8 체크리스트 (2) 「만든 뒤 빌드」 가 "깨지면 멈추고 이 답대로" 로 둔다.
  11. (2026-10-21 새로) epic root 의 필수 체크(인프라·사람): ADR-0003 7절 새 판은 CIC-0001 이 main 과 epic root 두 대상 가지 모두에서 필수라고 적었다. 필수 체크는 GitHub 저장소 설정이라 저장소 파일 밖이다. 사람이 `epic/**` 가지 규칙에 `CIC-0001 local gates` 를 필수 체크로 건다(`context/TASK-0c.md` 3절). workflow 트리거는 필터 없는 `pull_request` 라 그대로 두 대상을 담는다.
  12. (2026-10-22 새로) TASK-7 PR #84 의 `scope_violation`(L0·사람): 검증 근거의 `harness_write` 경로(Product `decisions/adr/0005-kst-period-and-deterministic-content.md`·`0006-period-products-and-open-step.md` 등)는 이 에픽 경로가 아니고 TASK-7 범위에도 없다. 이 계획은 TASK-7 을 todo 로 되돌리고 2절 제외와 V6 (가) 에 "세션이 Product 저장소에 쓴 파일 0개" 를 두었다. 같은 세션 기록에 다른 에픽 산출물 쓰기가 섞인 까닭(동시 세션의 쓰기가 이 세션에 붙었는지 등)은 S4a 가 볼 수 없어 L0·사람이 하네스 쓰기 기록으로 본다. 그 쓰기가 다시 붙으면 TASK-7 은 같은 사유로 다시 막힌다.
  13. (2026-10-22 새로, 닫힘) TASK-7 PR #89 의 `review_block`(L0·사람): 차단 finding 은 2026-10-21 사용자가 되돌리라고 정한 다른 판 번역이 설계와 TASK-7 2절에 남아 있던 데서 나왔다(Q-open-to-unlock-34 질문 글). Q-open-to-unlock-34·35·36 답이 설계를 고쳐 이 계획이 TASK-7 2절을 바꿨다. PR #89 를 이어 쓰면 원장의 `task_verify_blocked` 행과 판정 캐시의 차단은 새 범위로 고친 커밋을 올린 뒤 재검증으로 풀린다.
- 닫힌 확인: 배포 체크리스트·지침 대조 기록 경로(`.planning/epics/open-to-unlock/deploy-checklist.md`·`measurements/ftc-guideline-review.md`)는 첫 판 TASK-8 이 엔지니어 범위로 머지했다. 결제한 브라우저를 알아보는 장치는 S4a 검색에서 나오지 않았다(`context/TASK-0a.md` 4.2). 지목된 결제 화면 문구 셋은 다섯 요소 안에서만 나왔다(같은 표). 환불 스크립트 종료 코드 대응은 첫 판 TASK-5 에서 정했다. 「이전 판」 접힘을 그리는 파일과 jq 필요 여부(ADR-0003 N절 S4a 몫)는 `context/TASK-0a.md` 4.3 에 적었다.
- 운영 위험(PRD N절, task 없음): 배포 전 실구매는 열기 전 안내와 목차 없이 본문을 받았고 배포 순서 4 가 열람 시각을 D 로 채워 그 뒤 문의는 "열람함" 으로 거절된다. 약관 배포 뒤 들어온 문의도 보류했다가 같은 판정을 받는다(AC-open-to-unlock-037). 이 구매자에 대한 청약철회 제한이 고지 요건을 갖추는지는 지침 대조(TASK-8 양식)에서 운영자가 함께 본다. 「이전 판」 접힘을 열면 같은 페이지에 결제 기준 옛 문장이 보이고, 지난 판 글이 지금 판처럼 읽히는지도 지침 대조가 본다(UXDR-0004 3절).
- 다른 에픽 파일: TASK-5 는 payment-launch TASK-4 가 만든 `scripts/ops/refund*.mjs` 를, TASK-7 은 payment-launch TASK-5 약관 본문을, TASK-9 는 payment-launch 결제 화면(`components/premium/CheckoutForm.tsx`)·계약 내용 화면(`PurchaseReceipt.tsx`)을 고친다(ADR-0003 2절 겹침 정리). payment-launch TASK-6 체크리스트와 TASK-11 체크 시각 기록 경로는 고치지 않는다.
- S4b 워커는 Product 를 읽지 못해 설계 원문을 `context/` 세 파일과 brief.md 5절에 옮겼다. 원문과 다르면 원문이 이긴다. 이번 기동의 brief.md 는 5.3 에 접힘 Key 둘을, 5.7·5.9 끝 줄에 KR.ko 판·별도 파일 둘 줄을 담는다. 5.3 은 화면 명세 2·3절만 옮겨 UX-open-to-unlock-03 1절의 KR.ko 단락이 없어 `context/TASK-0b.md` 3절에 옮겼다.
- 이 세션이 읽은 로컬 `epic/open-to-unlock`(`ec73a3a`, PR #88 머지 뒤)는 TASK-0b 의 마지막 머지를 담는다. `context/TASK-0a.md` 4.5 는 이 커밋에서 읽었고 TASK-0a·7 이 원격 epic root 에서 다시 확인한다.
- 이 세션이 읽은 로컬 `epic/open-to-unlock`(`1edf5e4`)은 원격 epic root 끝보다 뒤일 수 있다(2026-10-13 판 TASK-5·8 의 변경이 로컬 파일에 보이지 않는다). Source 를 근거로 적은 값(`context/TASK-0a.md` 4.3)은 TASK-0a·7 이 원격 epic root 에서 다시 확인한다.
- 지난 판 기록: 2026-10-13 재계획(반복 1·2, 재기동 반복 1·2)과 2026-10-14 재계획(S3 `baseline: green`)의 고친 것은 각 task·context N절에 남아 있다. 2026-10-13 판의 TASK-6·8 TASK-0b deps 추가(findings `TASK-open-to-unlock-0m|plan-infra-04`)와 TASK-7 V6 의 R 뿌리 규칙(findings `TASK-open-to-unlock-7|plan-infra-03`)은 이 판에도 그대로다.
