<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-02
last-reviewed: 2026-11-02
status: done
epic-key: result-expectation-gap
task-id: TASK-11
deps: [TASK-0m, TASK-9]
kind: impl
owner_function: engineer
risk: low
implements: [REQ-result-expectation-gap-021, NFR-result-expectation-gap-03]
tested-by: [TC-result-expectation-gap-032]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-9.md
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-11-5e857a58cfba
---

# TASK-11: 배포 체크리스트에 「영어 개인정보처리방침 열림」 항목을 더하고 epic root 의 main 머지와 D 를 그 항목에 묶는다

## 1. 목적

- 연결되는 brief 능력 (Capability): 2026-11-02 S3 재진입 판 ADR-0020 2절 결정과 「영어 판을 기다리는 일」(배포 대기·대기 중의 상태·영어가 다시 꺼지는 경우), 배포 순서 2 의 첫 확인 항목, 6절 체크리스트 항목·근거(`context/TASK-0a.md` 2.5). Q-result-expectation-gap-28 답 「영어 판 열릴 때까지 대기」. REQ-result-expectation-gap-021(반응 저장을 켠 판을 낼 때 지원하는 언어 판마다 처리방침 항목), NFR-result-expectation-gap-03 의 D 정의.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 운영자가 체크리스트를 따라가면 영어 개인정보처리방침이 운영에 열렸음을 확인하기 전에는 epic root 를 main 에 머지하지도, 운영 배포(D)를 내지도 않는다. 배포 뒤 영어가 다시 꺼지면 그 시각과 PO 에게 알린 시각을 적는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): Source `.planning/epics/result-expectation-gap/deploy-checklist.md`(TASK-9 가 만든 파일) 하나.
  - 2절 머리 「아홉 항목」을 열 항목으로 고치고 「이관 운영 적용」 다음, 「처리방침 반응 기록 항목 운영자 확인」 앞에 「영어 개인정보처리방침 열림」 항목을 둔다. 뒤 항목 절 번호를 하나씩 밀고 문서 안의 절 번호 참조(시작 조건, 운영 규칙의 「2.6 부터 2.8 까지」 등)를 함께 고친다.
  - 새 항목: 상태·확인 시각 칸과 근거 칸(global-launch 체크리스트의 「영어판을 연 시각」, 운영 `/en/legal/<PRIVACY_SLUG>` 응답 상태(200)와 `GLOBAL.en` 본문을 본 시각). 확인 명령(`curl -sI` 로 그 주소 상태 줄을 읽는다)과 `PRIVACY_SLUG` 값(TASK-0a 대응표, 체크리스트가 쓰는 `privacy`)을 적는다. 이 항목은 `해당 없음` 으로 두지 않는다고 적는다. 열리지 않았으면 운영 배포를 내지 않고 기다린다고 적는다.
  - 1절 쓰는 법에 한 줄: epic root `epic/result-expectation-gap` 의 main 머지 PR 은 이 항목이 `확인됨` 일 때만 열고 PR 설명에 그 확인 시각을 적는다. S5 뒤 머지 단계가 이 칸을 본다.
  - 「화면 변경 운영 배포(D)」 시작 조건에 새 항목의 확인 시각을 넣고, 「영어판을 연 시각」 이 D 보다 앞서야 한다는 줄을 둔다.
  - 「배포 뒤 확인」: `en` 로캘이 꺼져 있으면 `해당 없음` 으로 둔다는 지금 줄을 걷고 ko·en 둘 다 항목이 있어야 `확인됨` 이라고 고친다. 근거 표에 「D 뒤 운영에서 영어가 꺼진 시각」·「PO 에게 알린 시각」 두 칸을 더하고, 꺼지면 이 에픽은 반응 저장을 따로 끄지 않는다는 줄을 둔다(ADR-0020 2절).
- 명시적 제외 (non-goals): 운영 확인·배포·머지 실행(모두 사람). 다른 항목의 칸·명령 바꾸기(절 번호 참조 고치기 밖). global-launch 체크리스트와 다른 에픽 체크리스트 고치기. 자격 값·비밀값 적기. CI 정의.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TASK-9 가 둔 아홉 항목의 칸과 근거 머리말, TC-result-expectation-gap-030·031·032 의 서명 근거 자리(다시 묻기 기록, P, 전환 대조 측정 칸).

## 3. 의존성

- 선행 task: TASK-0m, TASK-9(같은 파일을 만들었다)
- 외부 자원·결정: 없음. global-launch 의 실제 열림 시각과 운영 확인은 운영자가 이 체크리스트를 따를 때 적는다.

## 4. 검증 기준

- [ ] V1 [static]: `deploy-checklist.md` 의 항목 제목 열이 ADR-0020 6절 항목 목록(이관 운영 적용 | 영어 개인정보처리방침 열림 | 처리방침 반응 기록 항목 운영자 확인 | 테스트 결제 금액 분포 | 배포 빌드 확인 | 화면 변경 운영 배포(D) | 배포 뒤 확인 | 실결제를 연 시각(P) | 전환 대조 측정 | 다시 묻기 기록)과 순서·글자 그대로 같고 항목마다 상태·확인 시각·근거 칸이 있다는 대조표가 PR 본문에 있다.
- [ ] V2 [device]: TC-result-expectation-gap-032 의 근거 자리(「실결제를 연 시각(P)」·「전환 대조 측정」 칸)가 그대로 있고, D 를 정하는 「화면 변경 운영 배포(D)」 시작 조건에 「영어 개인정보처리방침 열림」 확인 시각이 든다. TC-032 관측 결과 문장마다 바뀐 절 번호의 칸이 대응하는 표와 TC-030·031 근거 칸(「다시 묻기 기록」)이 그대로라는 diff 요약을 PR 본문에 적는다.
- [ ] V3 [static]: `rg -n "영어 개인정보처리방침 열림" .planning/epics/result-expectation-gap/deploy-checklist.md` 가 세 줄 이상(항목 제목, main 머지 줄, D 시작 조건)을 내고, `rg -n "영어판을 연 시각|/en/legal/|PO 에게 알린 시각" ...` 이 각 낱말에 한 줄 이상을 낸다. `rg -n "en 은 \`해당 없음\`" ...` 은 0줄이다. `rg -n -i "secret|token|password" ...` 결과가 설명 문장뿐이다.
- [ ] V4 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `.planning/epics/result-expectation-gap/deploy-checklist.md` 와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-11.md` 밖의 경로를 담지 않는다. `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- TASK-9 는 done 이라 다시 열지 않는다. 그 V1 은 첫 판 ADR-0020 6절의 아홉 항목을 보았다. 재진입 판의 열째 항목과 대기 규칙을 이 task 가 더한다.
- TC-032 서명은 D 뒤에만 남길 수 있다. 이 task 는 D 가 영어 처리방침 열림 뒤라는 조건을 체크리스트에 박을 뿐 판정 기준을 바꾸지 않는다(테스트 계획 N절 10).
- `implements` 의 REQ-result-expectation-gap-021 은 "반응 저장을 켠 판을 운영에 낼 때 지원하는 언어 판마다" 의 운영 쪽 조건이다. 화면 쪽은 TASK-7 이 맡는다.
