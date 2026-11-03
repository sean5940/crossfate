<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-01
status: done
epic-key: result-expectation-gap
task-id: TASK-9
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: low
implements: [NFR-result-expectation-gap-01, NFR-result-expectation-gap-02, NFR-result-expectation-gap-03]
tested-by: [TC-result-expectation-gap-030, TC-result-expectation-gap-031, TC-result-expectation-gap-032]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-9-5c525901fa0c
---

# TASK-9: 배포 체크리스트에 이관·배포 전 확인·한 배포와 D·배포 뒤 확인·P·전환 대조·다시 묻기 항목을 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0020 2절 배포 순서·측정·배포 체크리스트와 6절 체크리스트 항목·칸·근거(`context/TASK-0a.md` 2.5). NFR-result-expectation-gap-01·02·03(다시 묻기·전환 비율)의 측정 기록 자리와 device_manual TC-030·031·032 의 서명 근거.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 체크리스트 한 파일을 위에서 아래로 따라 이관 적용 → 배포 전 확인 셋 → 한 배포와 D 기록 → 배포 뒤 확인 → P 와 전환 대조 → 다시 묻기 기록을 남기고, 서명자가 그 항목을 보고 `sdlc sign` 한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): Source `.planning/epics/result-expectation-gap/deploy-checklist.md` 새 파일. 꼴은 open-to-unlock `deploy-checklist.md` 를 따른다.
  - 항목 아홉(이관 운영 적용, 처리방침 반응 기록 항목 운영자 확인, 테스트 결제 금액 분포, 배포 빌드 확인, 화면 변경 운영 배포(D), 배포 뒤 확인, 실결제를 연 시각(P), 전환 대조 측정, 다시 묻기 기록)마다 상태(확인됨 | 해당 없음 | 미확인)·확인 시각(오프셋이 붙은 ISO 8601)·근거 칸과 ADR-0020 6절 근거 목록을 둔다. 처음 상태는 모두 미확인이다.
  - 항목마다 할 일과 명령을 적는다: 이관 파일 이름(TASK-0a 가 정한 번호)과 운영 D1 적용 명령 자리, `select count(*) from result_reactions`, luck-deep 결제 확인 구매 `amount` 분포 쿼리, 빌드 커밋의 필수 CI 체크와 `selection-base.json` `baseCommit` 대 `git merge-base origin/main <epic root>` 확인, 배포가 끝난 시각을 D 로 적는 법, 배포 뒤 1시간 안 확인 셋(결과 페이지 `Cache-Control` 이 `private`·`no-store`, ko·en 처리방침 항목, `select count(*) from result_reactions where result_id not in (select id from readings)` 가 0), P 근거(payment-launch TASK-6 체크리스트 줄 또는 첫 비테스트 결제 행), D + (D − P) 뒤 같은 날 `conversion-rate` 두 번과 %p 계산·실판매가 미환불 운영 테스트 결제 수, 다시 묻기 기록의 칸(물은 날짜, 지인 수, 두 질문의 바꾸기 전·뒤 수, 바꾸기 전 수 출처).
  - 롤백 줄(이관은 되돌리지 않음, 3 뒤에는 앞으로 고침, 다시 내면 그 배포가 끝난 시각을 D 로)과 실패 관측 줄(`/api/result-reactions` 500·403·400, 운세 요약 `short`·반응 항목 3개 미만 로그).
  - 처리방침 개정일에 D 의 KST 날짜를 넣는 단계가 TASK-7 이 둔 자리와 같은지 적는다.
- 명시적 제외 (non-goals): 운영 D1 에 이관 적용, 운영 배포, 측정 실행, 서명(모두 사람). 운영 저장소 자격 값과 비밀값을 적지 않는다. CI 정의.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 다른 에픽 체크리스트(`.planning/epics/open-to-unlock/deploy-checklist.md`, payment-launch 체크리스트)는 고치지 않는다.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 이관 번호(TASK-0a), 스크립트 CLI 꼴(ADR-0018 6절, TASK-6 이 짓는다), 처리방침 개정일 자리(TASK-7). 셋 가운데 머지 전에 값이 바뀌면 이 체크리스트의 그 줄을 같은 꼴로 고친다.

## 4. 검증 기준

- [ ] V1 [static]: `deploy-checklist.md` 의 항목 제목 아홉이 ADR-0020 6절 항목 목록과 글자 그대로 같고 항목마다 상태·확인 시각·근거 세 칸과 6절 근거 목록이 있다는 대조표가 PR 본문에 있다.
- [ ] V2 [device]: TC-result-expectation-gap-030·031 의 서명 근거 자리(「다시 묻기 기록」 항목의 물은 날짜·지인 수·두 질문 바꾸기 전·뒤 수·출처 칸)와 TC-result-expectation-gap-032 의 근거 자리(「실결제를 연 시각(P)」·「전환 대조 측정」 항목의 두 출력·실행 시각·종료 코드·%p·미환불 테스트 결제 수 칸)가 있다. 세 TC 의 관측 결과 문장마다 체크리스트의 어느 칸이 대응하는지 표로 PR 본문에 적는다.
- [ ] V3 [static]: `rg -n "conversion-rate|reaction-tally|result_reactions|Cache-Control" .planning/epics/result-expectation-gap/deploy-checklist.md` 가 각 낱말에 한 줄 이상을 낸다. 체크리스트에 자격 값·비밀값이 없다(`rg -n -i "secret|token|password" .planning/epics/result-expectation-gap/deploy-checklist.md` 결과가 설명 문장뿐).
- [ ] V4 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `.planning/epics/result-expectation-gap/deploy-checklist.md` 와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-9.md` 밖의 경로를 담지 않는다. `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- TC-030·031·032 의 서명은 D 뒤에만 남길 수 있어 S5 출구와 때가 어긋난다. 테스트 계획 3절대로 그때까지 S5 는 사람이 만든 면제(WVR)로 넘긴다.
- 상류가 없는 문서 task 가 아니라 NFR-01~03 의 측정 기록 자리라서 `implements` 로 NFR 셋을 잇는다.
