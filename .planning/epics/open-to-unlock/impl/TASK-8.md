<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-22
last-reviewed: 2026-10-22
status: draft
epic-key: open-to-unlock
task-id: TASK-8
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-8.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
  - .planning/epics/open-to-unlock/deploy-checklist.md
related:
  - .planning/epics/payment-launch/tasks/TASK-6.md
supersedes: null
superseded-by: null
---

# Impl: TASK-8 배포 체크리스트 (2)·(5) 의 약관 파일 목록을 별도 파일 둘로 좁히고 jq 단계를 걷어 배포 전 확인 (3)·H 확인을 파일 이름·약관 파일 비교만으로 한다 (2026-10-22 재계획 판)

## 판정 요약

- 만드는 것: 코드 없이 `deploy-checklist.md` 한 파일을 2026-10-22 판(ADR-0003 2절 Q-open-to-unlock-34·35·36 답)에 맞춰 고친다. 약관 파일 목록을 `apps/web/i18n/legal/*.json` 에서 별도 파일 둘(`open-step-terms.json`·`open-step-legal.json`)로 좁힌다. 메시지 사전 jq 단계를 걷는다. 배포 전 확인 3 은 "파일 이름만 견주고 `KR.ko.json`·다른 판 파일·메시지 사전이 나오면 실패" 로 바꾼다. (5) H 확인은 셋으로 줄인다. 두 페이지 확인은 한국 약관 판(KR.ko, `ko`) 페이지로 좁힌다. batch 는 1개다.
- 지금 판정할 것: task V·brief 와 다르게 가는 결정은 없다. 아래는 task 2절이 문장으로 정하지 않은 곳을 이 문서가 정한 것이다. 1번은 방침이고 2~3번은 task 2절 문장에서 따라 나오는 딸린 수정이다.
  1. 근거 번호를 다시 매기지 않는다. 3.3 `근거 16`(메시지 사전 확인)과 3.4 `근거 12`(H 확인 4 메시지 사전)는 칸을 걷지 않고 "해당 없음(Q-open-to-unlock-36 JSON 도구 단계 없음)" 으로 고정한다. 걷고 다시 매기면 3.3 조건 문장(317행의 "근거 15·16")과 (5) 인용(267행의 "근거 12")을 함께 고쳐야 한다. 옛 체크리스트 사본에도 번호가 박혀 있다. 고정 쪽이 참조가 깨지지 않는다. task 2절이 "걷거나 고정" 중 고르라 했으므로 고정을 골랐다.
  2. (5) 코드 블록의 259행 `git ls-tree -r --name-only H -- apps/web/messages` 줄을 뺀다. 이 줄은 넷째 H 확인(메시지 사전 jq 비교)이 해당 없음인지 가르던 줄이다. 넷째를 걷으면 쓸 데가 없다. 이 줄이 빠지면 265행의 줄 번호 설명("셋째~여섯째 줄"·"일곱째 줄")도 "셋째~다섯째 줄"·"여섯째 줄" 로 맞춘다. task 2절 문장은 넷째 H 확인만 말했다.
  3. 209행 "약관 개정일(`KR.ko.json` 의 `updatedAt`)…P2 는 E 의 약관 파일을 그대로 가져오므로 개정일은 E 에 적힌 값이다" 는 새 판과 맞선다. `KR.ko.json` 은 가져오지 않기 때문이다. 개정일을 확인하지 않는다는 결론은 두고 "개정일은 R 의 `KR.ko.json` 값 그대로다" 로 글자만 고친다. task 2절 목록에 없는 줄이지만 두면 체크리스트가 스스로 어긋난다.
- 남은 위험:
  - V4 는 `device` 로 받는 V 다. TC-open-to-unlock-029·030·056·057 은 열어보기 단계 운영 배포 뒤에 서명한다. 039 는 지침 대조 기록 확정 뒤에 서명한다. 그래서 이 PR 이 열린 때는 확인할 수 없다. 이 PR 이 하는 일은 대응표(칸·줄 이름)를 PR 본문에 적는 데까지다. 대응표 초안은 N절에 있고 PR 본문에 들어간다.
  - 약관 파일 목록의 최종값은 TASK-7 PR 이 정한다. 이 task 는 `context/TASK-0a.md` 4.5 의 아홉 경로로 두고 "TASK-7 머지 때 맞춤" 표시를 유지한다. TASK-7 PR 본문 목록이 다르면 재계획으로 이 task 를 다시 연다.
  - 상류 확인 요청 10(P2 의 기존 약관 테스트 처리)의 답이 아직 없다. (2) 「만든 뒤 빌드」 둘째 항목(169행)은 "깨지면 멈춘다" 로 그대로 둔다. 답이 오면 그 줄만 고친다.
  - 이 작성 단계에서는 Bash 의 git·rg 명령을 쓰지 못했다. 정적 V 는 워커가 batch 끝에 돌린다(4절).
  - 이 worktree 의 `docs/adr/0003-cross-comparison-in-fold.md` 는 이 저장소의 다른 ADR(교차 비교 접힘)이다. 이 에픽의 ADR-0003(open-step-deployment)은 Product 저장소에 있다. 그래서 결정 원문은 `context/TASK-0a.md` 2.3·4.5 의 사본으로 읽었다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 약관 파일 목록의 최종값(`context/TASK-0a.md` 4.5 의 아홉 경로가 잠정이다) | TASK-7 PR 본문 「PR 꼴」 | TASK-7 머지 때 그 PR 이 (2) 목록 줄을 맞춘다. 이 PR 은 "TASK-7 머지 때 맞춤" 표시를 둔다. 목록이 다르면 재계획으로 다시 연다 |
| V4 의 TC 029·030·039·056·057 서명과 PR 본문 대응표 | 사람(서명은 운영 배포 뒤) | N절 초안을 PR 본문에 옮긴다 |

## 1. 가정·전제

- A1: 정본은 메인 체크아웃 `.planning/epics/open-to-unlock/tasks/TASK-8.md`(2026-10-22 판. worktree 사본은 옛 판)다. `context/TASK-0a.md` 2.3(ADR-0003 2절 원문 사본)·3.3·4.5 와 `context/TASK-0b.md` 의 TC 대응을 함께 쓴다. 다른 task 파일과 INDEX 는 읽지 않았다.
- A2: 줄 번호는 worktree 의 `deploy-checklist.md` 현재 판(446줄) 기준이다. 3절 표의 번호는 글을 바꾸기 전 번호라 편집하면 밀린다. 문장으로 찾는다.
- A3: 바뀌는 곳은 task 2절이 정한 곳과 거기에 딸린 번호·문장 인용뿐이다. 아래는 글자 그대로 둔다. 다섯 단계 제목과 순서. 시각 규칙(3.1·3.2·3.4 의 D 앞뒤 규칙). 보류 규칙과 3.5. 판독 규칙. 4절 운영 규칙. 5절 매달 대조 기록. 「운영 배포 기록과 뿌리 R」 소절. `git checkout E --` 경로 가져오기와 cherry-pick 금지 줄. P2 로컬 게이트 다섯 명령.
- A4: 근거 번호는 다시 매기지 않는다(판정 요약 1). 3.3 은 `근거 1`~`근거 16` 그대로이고 3.4 는 `근거 1`~`근거 12` 그대로다. 달라지는 것은 `근거 5`·`근거 10` 설명과 `근거 16`·`근거 12` 의 "해당 없음" 고정이다.
- A5: UI task 도 결함 수정 task 도 아니라 컨테이너 대안 표와 근본 원인 표는 없다. Gate 1 은 통과다. 바꿀 곳이 행 번호와 문장으로 정해져 있고 V1~V3·V5 는 `rg`·`git diff` 로 판정한다.
- A6: 운영 명령은 하나도 실행하지 않는다. 체크리스트 속 `wrangler`·`git checkout E --`·`cf:deploy` 는 운영자가 사용자 승인 뒤에 돌린다.
- A7: 문서에 한자·이모지를 쓰지 않는다. 운영 자격 값(토큰·계정 id·비밀번호 꼴)을 적지 않는다.

## 2. 영향 파일

`deploy-checklist.md` 는 Read 로 전문을 확인했다. 읽기 전용 경로는 worktree 에서 Glob 으로 실재를 확인했다(`apps/web/messages/**` 는 0건). task 가 경로를 직접 적어 출처는 모두 `read` 다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `.planning/epics/open-to-unlock/deploy-checklist.md` | 수정 | 약관 파일 목록·메시지 사전 소절·확인 3·H 확인·두 페이지 확인·3.3·3.4 근거 칸 (V1~V3·V5) | read |
| `.planning/epics/open-to-unlock/impl/TASK-8.md` | 수정 | 이 구현 문서(2026-10-22 판으로 덮어씀). 하네스 문서라 V5 의 두 파일 안에 든다 | read |
| `apps/web/i18n/legal/open-step-terms.json` | 읽기 전용 | 약관 파일 목록 항목. 실재 확인 | read |
| `apps/web/i18n/legal/open-step-legal.json` | 읽기 전용 | 약관 파일 목록 항목. 실재 확인 | read |
| `apps/web/i18n/legal/KR.ko.json` | 읽기 전용 | 목록에 넣지 않는 파일(R 에 운영 변경이 있다). 실재 확인 | read |
| `apps/web/lib/legal.ts` | 읽기 전용 | 목록에 들지 않는 약관 밖 모듈. 실재 확인 | read |
| `apps/web/app/[locale]/legal/[slug]/page.tsx` `apps/web/components/PreviousVersions.tsx` | 읽기 전용 | 목록 항목(경로 인자의 `:(literal)` 대상). 실재 확인 | read |

**손대지 말 것**: 지침 대조 자체. 보강안 내용. `measurements/ftc-guideline-review.md`. payment-launch `tasks/TASK-6.md`. 코드. 약관 파일. 체크리스트 안에서는 A3 의 글자 그대로 둘 구간.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 체크리스트의 약관 파일 목록을 별도 파일 둘로 좁히고 jq 단계·H 확인 넷째를 걷고 KR.ko 페이지만 열게 한다 | `.planning/epics/open-to-unlock/deploy-checklist.md` `.planning/epics/open-to-unlock/impl/TASK-8.md` | 4절 V1~V3·V5 의 `rg`·`git diff` 와 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/open-to-unlock-TASK-0b-r6` |

책임은 하나(체크리스트 약관 배포 가지의 새 판)다. 파일은 문서 둘이고 바꾸는 줄은 200줄 안쪽이라 나누지 않는다. 결함 종류 다섯을 새로 쓰거나 고치지 않아 테스트 파일은 없다.

batch 1 의 바꿀 곳이다. 행 번호는 바꾸기 전 `deploy-checklist.md` 기준이다.

| # | 현재 행 | 현재 문장 | 바꿀 방향 |
|---|---|---|---|
| 1 | 97 | "`git checkout E --` 뒤와 `git diff --name-only R P2 --` 뒤가 `<약관 파일 경로>` 다. 약관 파일은 아래와 같다. 테스트 파일은 넣지 않는다…" | 그대로. "테스트 파일은 넣지 않는다" 문장도 둔다 |
| 2 | 99 | "이 목록은 잠정이다. TASK-7 머지 때 맞춤 칸이다…" | 그대로(표시 유지) |
| 3 | 101~107 | 약관 파일 일곱 줄(`page.tsx` `PreviousVersions.tsx` `components/open-step/` 다섯) | 그대로. 이 일곱 줄과 #4 의 두 줄을 합친 아홉 경로가 `context/TASK-0a.md` 4.5 와 같아야 한다 |
| 4 | 108 | `` - `apps/web/i18n/legal/*.json` `` | 두 줄로 바꾼다. `` - `apps/web/i18n/legal/open-step-terms.json` `` 과 `` - `apps/web/i18n/legal/open-step-legal.json` `` |
| 5 | 109 | `` - `apps/web/lib/legal.ts`: TASK-7 이 바꿨을 때만 든다. 바꾸지 않았으면 뺀다. `` | 목록에서 걷고 #6 의 제외 줄에서 "들지 않는다(약관 밖 모듈)" 로 적는다 |
| 6 | 109 뒤 (새 줄) | 없음 | 목록에 넣지 않는 것을 적는다. `apps/web/i18n/legal/KR.ko.json`(파일째 실으면 R 의 운영 변경이 되돌려진다. ADR-0003 4절 J). 다른 나라 약관 판 파일(`apps/web/i18n/legal/<국가>.<언어>.json` 중 KR.ko 밖. 이 에픽이 바꾸지 않는다. Q-open-to-unlock-34). 메시지 사전 `apps/web/messages/<locale>.json`. 테스트 파일. `apps/web/lib/legal.ts`. 까닭을 같은 줄에 적는다 (V1) |
| 7 | 114 | 경로 인자 줄 끝의 `'apps/web/i18n/legal/*.json'` | `apps/web/i18n/legal/open-step-terms.json apps/web/i18n/legal/open-step-legal.json` 두 경로로 바꾼다. 경로 인자 전체가 아홉 경로가 된다 (V1) |
| 8 | 111 | "…대괄호가 든 첫 경로는 `:(literal)` 을 붙이고 마지막 경로는 따옴표로 감싸 git 이 푼다." | 마지막 경로를 따옴표로 감싼다는 구절을 걷는다. `:(literal)` 설명만 남긴다 |
| 9 | 117 | "`apps/web/lib/legal.ts` 가 목록에 들면 위 줄 끝에 그 경로를 더한다. 가져온 경로 인자 전체를 3.3 의 `근거 5` 에 적는다." | 앞 문장을 걷고 뒷 문장만 남긴다 |
| 10 | 134~154 | 소절 「메시지 사전」: "Source 에 `apps/web/messages/<locale>.json` 이 없다…" 와 `git ls-tree` 코드 블록. `근거 16`. `jq --version`. `git show … > /tmp/e.json`. `jq --slurpfile`. `diff <(… jq -S …)` 블록 | 소절 이름을 「`KR.ko.json`·다른 판·메시지 사전」 으로 바꾼다. 본문은 "열어보기 약관 문구는 별도 파일 둘에 있어 파일째 가져온다. `KR.ko.json`·다른 판 파일·메시지 사전 `apps/web/messages/<locale>.json` 은 가져오지도 고치지도 않는다. 키를 가르는 jq 같은 JSON 도구 단계가 없다." 한 단락으로 둔다. 코드 블록 셋과 `jq --version` 줄을 모두 걷는다. `rg -n "jq"` 가 내는 줄은 이 한 줄뿐이어야 한다 (V2) |
| 11 | 168~169 | 「만든 뒤 빌드」 두 항목 | 그대로. 169행의 상류 확인 요청 10 줄은 답이 올 때까지 둔다 |
| 12 | 173·175~180 | 확인 셋 도입 문장과 명령 블록 네 줄 | 그대로 |
| 13 | 184 | "확인 3: `git diff --name-only R P2` 가 약관 파일 목록 안의 경로만 낸다. 테스트 파일이나 목록 밖 경로가 하나라도 있으면 실패다. 아래 `-- <약관 파일 경로>` 를 붙인 출력과 줄이 같으면 통과다. 메시지 사전 키 비교는 위 메시지 사전 소절대로 해당 없음이거나 `diff` 가 빈 출력이다." | 둘째 문장을 "테스트 파일이나 목록 밖 경로가 하나라도 있으면 실패다. `apps/web/i18n/legal/KR.ko.json`·다른 나라 약관 판 파일·메시지 사전이 하나라도 나오면 실패다." 로 넓힌다. 셋째 문장은 둔다. 마지막 문장(메시지 사전 키 비교)을 걷고 "확인은 파일 이름만 견준다." 로 바꾼다 (V2) |
| 14 | 198 | "배포 뒤 운영 도메인 `ko` 의 `/legal/refund`·`/legal/terms` 두 페이지를 브라우저로 연다(AC-open-to-unlock-020·041 TC-open-to-unlock-028·064)…" | 문단에 한 문장을 더한다. "한국 약관 판(KR.ko) 페이지(`ko`)만 열고 다른 나라·언어 판 페이지는 보지 않는다(Q-open-to-unlock-35)." |
| 15 | 209 | "약관 개정일(`…KR.ko.json` 의 `updatedAt`)…P2 는 E 의 약관 파일을 그대로 가져오므로 개정일은 E 에 적힌 값이다…" | "P2 는 `KR.ko.json` 을 가져오지 않으므로 개정일은 R 의 `KR.ko.json` 값 그대로다" 로 글자만 고친다. 확인하지 않는다는 결론은 둔다 (판정 요약 3) |
| 16 | 254~262 | (5) 코드 블록 | 259행 `git ls-tree -r --name-only H -- apps/web/messages` 줄을 뺀다. 나머지는 그대로(`git diff --quiet P2 H -- <약관 파일 경로>` 포함) |
| 17 | 265 | "셋째 줄부터 여섯째 줄(머지 커밋 줄과 H 확인 1·2·4)은 D 와 상관이 없다…일곱째 줄(H 확인 3)과 `cf:deploy` 는 (4) 뒤에 돌린다." | "셋째 줄부터 다섯째 줄(머지 커밋 줄과 H 확인 1·2)…여섯째 줄(H 확인 3)과 `cf:deploy`" 로 번호를 맞춘다 |
| 18 | 267 | "H 확인 넷이다. 결과는 3.4 의 `근거 7`~`근거 9` 와 `근거 12` 에 적는다." | "H 확인 셋이다. 결과는 3.4 의 `근거 7`~`근거 9` 에 적는다." |
| 19 | 269 | "2. `git diff --quiet P2 H -- <약관 파일 경로>` 가 종료 코드 0 이다. 약관 파일이 P2 와 같다…" | 같은 항목에 "별도 파일 둘을 포함한 약관 파일이다. `KR.ko.json` 은 약관 파일이 아니라 H 에서 운영 변경으로 바뀔 수 있다." 를 더한다. 나머지는 그대로 (V2) |
| 20 | 271 | "4. 메시지 사전 키 비교다…`jq -S`…" | 항목 전체를 걷는다. 남는 H 확인은 `git merge-base --is-ancestor R H`·`git diff --quiet P2 H -- <약관 파일 경로>`·5 직전 운영 커밋이 P2 인지 셋이다 (V2) |
| 21 | 272 | 운영 커밋이 P2 가 아닐 때의 R' 줄과 두 페이지 재확인 | 두 페이지 재확인 문장에 "한국 약관 판(KR.ko) 페이지(`ko`)만 연다(Q-open-to-unlock-35)" 를 더한다. 이것이 (5) 뒤 재확인 줄이다 |
| 22 | 273 | "머지 커밋 줄과 H 확인 넷 중 하나라도 통과하지 못하면 (5) 를 하지 않는다…" | "H 확인 셋 중" 으로 바꾼다 |
| 23 | 317 | "근거 1~13 과 근거 15·16 을 채우고 배포 전 확인 셋(근거 8~10)이 모두 `통과` 이고 근거 15 의 다섯 종료 코드가 모두 0 일 때 `확인됨` 으로 적는다." | `근거 16` 은 해당 없음으로 고정돼 채울 것이 없다는 말을 더하고 "근거 1~13 과 근거 15" 로 줄인다. 나머지 조건은 그대로 |
| 24 | 330 | `근거 5` 설명: "…테스트 파일과 약관 파일 목록 밖 경로가 없는가. TASK-7 PR 본문이 확정한 목록과 같은가" | "별도 파일 둘(`open-step-terms.json`·`open-step-legal.json`)이 있고 `KR.ko.json`·다른 판 파일이 없는가" 를 더한다 (V3) |
| 25 | 335 | `근거 10` 설명: "확인 3 `git diff --name-only R P2` 결과 (약관 파일 목록 안의 경로만 있는가)" | "`KR.ko.json`·다른 판 파일·메시지 사전이 없는가" 를 더한다 (V3) |
| 26 | 339 | `근거 14` 설명 | "한국 약관 판(KR.ko) 페이지(`ko`)만 연다" 를 괄호 안에 더한다 |
| 27 | 341 | `근거 16 메시지 사전 확인 (git ls-tree … 와 E 의 결과가 모두 빈 출력이면 해당 없음. 아니면 jq 비교 결과)` | 값 칸에 `해당 없음` 을 적고 설명을 "(Q-open-to-unlock-36 답. 열어보기 약관 문구가 별도 파일 둘이라 JSON 도구 단계가 없다)" 로 고정한다. `ls-tree` 와 `jq` 를 걷는다 (V2·V3) |
| 28 | 365 | 3.4 `근거 12 H 확인 4 메시지 사전 확인 (… 빈 출력이면 해당 없음. 아니면 jq 비교 결과)` | 같은 방식으로 값 칸에 `해당 없음` 을 적고 설명을 "(H 확인은 셋이라 메시지 사전 비교가 없다. Q-open-to-unlock-36)" 로 고정한다. `ls-tree` 와 `jq` 를 걷는다 (V2·V3) |

근거 번호 참조 목록이다. 바꾼 뒤에도 가리키는 칸이 있는지 워커가 `rg -o "근거 [0-9]+"` 결과와 표 칸 번호로 대조한다.

- 3.3 칸 번호는 1~16이다. 인용은 R 소절의 근거 1·2·3·4(58~79행)와 근거 5(117행)와 근거 6(93행)와 근거 7(13행·194행)과 근거 8~10(173행)과 근거 11(194행)과 근거 12·13(207행)과 근거 14(274행·339행)와 근거 15(158행·168행)이다. 근거 16 은 고정칸이다.
- 3.4 칸 번호는 1~12이다. 인용은 근거 1·2·5(231~237행·249행)와 근거 3(274행·348행)과 근거 4·11(274행·369~385행)과 근거 6~9(264행·267행)와 근거 10(272행)이다. 근거 12 는 고정칸이고 267행은 더는 가리키지 않는다.
- 3.5 안의 `근거 1`·`근거 2` 는 3.5 자기 칸이다. 3.5 가 인용하는 3.4 `근거 3`·`근거 5`(397·399·427행)는 그대로다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | static | `rg -n "i18n/legal/\*\.json\|i18n/legal/\*" .planning/epics/open-to-unlock/deploy-checklist.md` 가 0줄이다. `rg -n "open-step-terms.json\|open-step-legal.json" …deploy-checklist.md` 가 목록 두 줄과 경로 인자 줄을 낸다. 목록 아홉 경로와 경로 인자 아홉 경로가 `context/TASK-0a.md` 4.5 와 같다. `rg -n "KR.ko.json" …deploy-checklist.md` 에 "넣지 않는다" 줄과 까닭이 있다 | `deploy-checklist.md` 의 (2) 「약관 파일 목록」 이 `context/TASK-0a.md` 4.5 의 아홉 경로(`page.tsx`, `PreviousVersions.tsx`, `components/open-step/` 다섯, `apps/web/i18n/legal/open-step-terms.json`, `apps/web/i18n/legal/open-step-legal.json`)와 같으며 경로 인자 줄도 같은 아홉 경로다. `rg -n "i18n/legal/\*\.json\|i18n/legal/\*" .planning/epics/open-to-unlock/deploy-checklist.md` 가 아무 줄도 내지 않는다. `KR.ko.json`·다른 나라 약관 판 파일·메시지 사전·테스트 파일을 넣지 않는다는 줄과 그 까닭이 있다. |
| V2 | 1 | static | `rg -n "jq" …deploy-checklist.md` 가 "JSON 도구 단계가 없다" 를 적은 한 줄만 낸다. 확인 3 문장에 `KR.ko.json`·다른 나라 약관 판 파일·메시지 사전이 하나라도 나오면 실패라는 구절이 있다. `rg -n "H 확인 (셋\|넷)" …` 가 "셋" 만 낸다. H 확인 세 줄이 남고 `KR.ko.json` 이 약관 파일에 들지 않는다는 줄이 있다 | `rg -n "jq" .planning/epics/open-to-unlock/deploy-checklist.md` 가 "JSON 도구 단계가 없다"·"jq 단계가 없다" 를 적은 줄 밖의 줄을 내지 않는다. 배포 전 확인 3 이 `git diff --name-only R P2` 에 `KR.ko.json`·다른 나라 약관 판 파일·메시지 사전이 하나라도 나오면 실패라고 적는다. (5) H 확인이 셋(`git merge-base --is-ancestor R H`, 별도 파일 둘을 포함한 약관 파일 `git diff --quiet P2 H -- <약관 파일 경로>`, 5 직전 운영 커밋이 P2)이며 `KR.ko.json` 이 약관 파일에 들지 않는다는 줄이 있다. |
| V3 | 1 | static | 3.3 `근거 5`·`근거 10` 행 설명에 별도 파일 둘·`KR.ko.json`·다른 판 조건이 있다. `근거 16`(3.3)과 `근거 12`(3.4) 행은 `해당 없음` 고정이다. `rg -o "근거 [0-9]+" …deploy-checklist.md \| sort -u` 와 표 칸 번호(3.3 은 1~16, 3.4 는 1~12, 3.5 는 1~2)를 PR 본문에 나란히 적는다. `git diff origin/epic/open-to-unlock -- .planning/epics/open-to-unlock/deploy-checklist.md` 에서 지침 대조 완료·보강안 준비·약관 배포 뒤 열어보기 배포 전 환불 문의 세 항목과 시각 규칙·판독 규칙·운영 규칙의 지운 줄이 0이다 | 3.3·3.4 근거 칸이 V1·V2 와 맞는다(`근거 5`·`근거 10` 설명에 별도 파일 둘·`KR.ko.json`·다른 판 조건, 메시지 사전 jq 칸 없음 또는 해당 없음 고정). 근거 번호 참조가 모두 실제 칸을 가리킨다(`rg -o "근거 [0-9]+" .planning/epics/open-to-unlock/deploy-checklist.md \| sort -u` 와 표의 칸 번호 목록을 PR 본문에 나란히 적는다). 2026-10-21 판의 시각 규칙(지침 대조·보강안 확인 시각 < D, 개정 약관 확인 시각 ≤ D, 새 코드가 선 시각은 D 와 채우기 실행 시각보다 뒤)과 보류 항목·판독 규칙 줄이 그대로 있다(`git diff origin/epic/open-to-unlock -- .planning/epics/open-to-unlock/deploy-checklist.md` 에서 지침 대조 완료·보강안 준비·약관 배포 뒤 열어보기 배포 전 환불 문의 세 항목과 운영 규칙 절의 지운 줄이 0). |
| V4 | 1 | device | device_manual TC-open-to-unlock-029·030·039·056·057 의 서명은 사람이 한다. 029·030·056·057 은 열어보기 단계 운영 배포 뒤에 서명하고 039 는 지침 대조 기록 확정 뒤에 서명한다. 이 PR 은 PR 본문 대응표까지만 낸다. 초안은 N절이다. 대응표가 가리키는 칸 이름과 줄이 체크리스트에 실재하는지는 `rg -n` 으로 본다 | device_manual TC-open-to-unlock-029·030·039·056·057 의 관측 항목마다 체크리스트·양식의 어느 칸으로 확인하는지 대응표가 PR 본문에 있다. 테스트 계획 새 판(N절 25·27)의 TC-open-to-unlock-029 관측(확인 (3) 에 `KR.ko.json`·다른 판 파일·메시지 사전이 없음, 가져온 파일 목록에 별도 파일 둘이 있고 `KR.ko.json`·다른 판 파일이 없음, jq 같은 JSON 도구 단계가 없음, H 확인 셋, H 확인 약관 파일에 `KR.ko.json` 없음)과 TC-open-to-unlock-028·064 의 KR.ko 판 페이지만 연다는 줄이 각각 어느 칸·줄인지 적는다. 다섯 TC 의 서명은 사람이 한다(029·030·056·057 은 열어보기 단계 운영 배포 뒤, 039 는 지침 대조 기록 확정 뒤, 테스트 계획 N절 6). |
| V5 | 1 | static | `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 `deploy-checklist.md` 와 `impl/TASK-8.md` 둘뿐이다(Product 저장소에 쓴 파일 0). `rg -n -i "token\|secret\|password\|account_id" …deploy-checklist.md` 가 자격 값 꼴이 든 줄을 내지 않는다(접근 토큰을 적지 않는다는 규칙 문장은 값이 아니다) | `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 `.planning/epics/open-to-unlock/deploy-checklist.md` 와 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-8.md` 안에만 있으며 세션이 Product 저장소에 쓴 파일이 0개다. 체크리스트에 운영 자격 값(토큰·계정 id·비밀번호 꼴)이 없다(`rg -n -i "token\|secret\|password\|account_id" .planning/epics/open-to-unlock/deploy-checklist.md` 가 자격 값을 담은 줄을 내지 않는다). |

V 문구를 옮기며 연결어미 뒤 쉼표가 든 세 곳을 어미만 바꿔 이었다(V1 `같고,` 를 `같으며`, V2 `이고` 를 `이며`, V5 `있고,` 를 `있으며`). 뜻은 같다.

검증 명령(verification_commands): `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/open-to-unlock-TASK-0b-r6`

정적 V 보조 확인(단일 파일 대상): V1 `rg -n "i18n/legal/\*" .planning/epics/open-to-unlock/deploy-checklist.md`. V2 `rg -n "jq" .planning/epics/open-to-unlock/deploy-checklist.md`. V3 `rg -o "근거 [0-9]+" .planning/epics/open-to-unlock/deploy-checklist.md | sort -u`.

## 5. 리스크·트레이드오프

- 리스크: 약관 파일 목록이 TASK-7 PR 최종 목록과 다르다. 대응: "TASK-7 머지 때 맞춤" 표시를 유지하고 다르면 재계획으로 다시 연다. `근거 5` 설명에 "TASK-7 PR 본문이 확정한 목록과 같은가" 가 이미 있다.
- 리스크: `jq` 를 걷다가 "JSON 도구 단계가 없다" 문장까지 지운다. V2 는 그 문장 밖 줄이 없어야 한다는 뜻이라 0줄이면 문장이 빠진 것이다. 대응: 소절에 `jq` 낱말이 든 한 줄을 반드시 둔다.
- 리스크: 고정한 `근거 16`·`근거 12` 가 운영자에게 채울 칸처럼 보인다. 대응: 값 칸에 `해당 없음` 을 미리 적고 3.3 조건 문장에 채울 것이 없다고 적는다.
- 리스크: 보호 구간(시각 규칙·보류·판독·운영 규칙)을 실수로 지운다. 대응: V3 의 `git diff origin/epic/open-to-unlock` 에서 `-` 로 시작하는 줄을 훑어 3절 표의 바꿀 곳 밖에서 지운 줄이 0인지 본다.
- 공용 심볼 fan-in: 코드 변경이 없고 export 되는 심볼을 고치지 않는다. graphify skip 사유는 문서 한 파일 수정 task 이고 worktree 에서 graphify MCP 가 막혀 있어서다.
- 트레이드오프: 판정 요약 2·3 은 task 2절이 문장으로 정하지 않은 딸린 수정이다. 안 고치면 `ls-tree` 줄이 쓸모없이 남고 개정일 줄이 `KR.ko.json` 을 가져오는 것처럼 읽힌다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static `rg -n "i18n/legal/\*"` 0줄, 목록 아홉 경로와 경로 인자 아홉 경로(116행)가 4.5 와 같고 `KR.ko.json` 제외 줄(111행)과 까닭이 있음<br>V2 충족 · static `rg -n "jq"` 가 138행 한 줄뿐, 확인 3 에 실패 구절, `H 확인 (셋\|넷)` 은 "셋" 만, H 확인 2 항목에 `KR.ko.json` 은 약관 파일이 아니라는 문장<br>V3 충족 · static 근거 5·10 설명 보강, 3.3 근거 16·3.4 근거 12 는 `해당 없음` 고정, `git diff origin/epic/open-to-unlock` 에서 시각 규칙·보류·판독·운영 규칙 줄 삭제 0. 근거 번호 참조는 3.3 1~16·3.4 1~12·3.5 1~2 칸을 모두 가리킴<br>V4 대기 — device (TC 029·030·039·056·057 서명은 사람. N절 대응표 초안을 PR 본문에 옮김) · satisfied: not-yet<br>V5 충족 · static `git diff --name-only origin/feat/open-to-unlock-TASK-0b-r6` 가 두 파일뿐, 자격 값 꼴 `rg` 0줄<br>래퍼 `gate_verify.sh --base origin/feat/open-to-unlock-TASK-0b-r6` GATE_VERIFY_RESULT=green checks=5 | skip: 코드 변경 없음(문서 task)이고 worktree 에서 graphify MCP 가 막혀 있음 | 안 돌림: 코드 판정 변경이 없는 문서 task | 없음(문서 task)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

V4 대응표 초안이다. PR 본문에 들어간다. 칸 이름은 편집 뒤 체크리스트 기준이고 서명은 사람이 한다.

| TC | 관측 항목 | 체크리스트의 칸·줄 |
|---|---|---|
| TC-open-to-unlock-029 | 확인 (3) 에 `KR.ko.json`·다른 판 파일·메시지 사전이 없음 | (2) 「배포 전 확인 셋과 배포」 확인 3 문장. 3.3 `근거 10` |
| TC-open-to-unlock-029 | 가져온 파일 목록에 별도 파일 둘이 있고 `KR.ko.json`·다른 판 파일이 없음 | (2) 「약관 파일 목록」 두 경로 줄과 제외 줄. 경로 인자 줄. 3.3 `근거 5` |
| TC-open-to-unlock-029 | jq 같은 JSON 도구 단계가 없음 | (2) 소절 「`KR.ko.json`·다른 판·메시지 사전」. 3.3 `근거 16` 과 3.4 `근거 12` 의 `해당 없음` 고정 |
| TC-open-to-unlock-029 | H 확인 셋 | (5) 「H 확인 셋이다」 목록. 3.4 `근거 7`~`근거 9` |
| TC-open-to-unlock-029 | H 확인 약관 파일에 `KR.ko.json` 없음 | (5) H 확인 2 항목(`KR.ko.json` 은 약관 파일이 아니라는 문장). 3.4 `근거 8` |
| TC-open-to-unlock-028·064 | KR.ko 판 페이지만 연다 | (2) 「두 페이지 확인」 첫 문단. (5) 뒤 재확인 줄(R' 줄). 3.3 `근거 12`·`근거 13`·`근거 14` |
| TC-open-to-unlock-030·039·056·057 | 관측 항목 원문은 `context/TASK-0b.md` 에 있다. 030 은 개정 약관 확인 시각. 039 는 지침 대조·보강안 확인 시각. 056·057 은 보류 규칙·판독 규칙 줄 | 3.1·3.2·3.3 의 `확인 시각` 칸과 시각 규칙 문장. 3.5 표와 보류 규칙. 3.4 판독 규칙 줄(글자 그대로 둔 구간) |

030·039·056·057 줄은 어느 칸이 어느 TC 를 받는지의 지도다. 칸 내용은 바꾸지 않는다. 워커가 PR 본문에 옮길 때 `context/TASK-0b.md` 의 TC 관측 항목 원문으로 칸 이름을 확정한다.
