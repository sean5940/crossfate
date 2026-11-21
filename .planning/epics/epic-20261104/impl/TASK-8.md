---
doc-type: impl
epic-key: epic-20261104
task-id: TASK-8
created: 2026-11-13
status: done
base: origin/feat/epic-20261104-TASK-1 (46a3e55f)
---

# TASK-8 구현 문서 — TASK-1 을 막은 앞 에픽 인수 시험 셋을 테스트 계획대로 고친다

## 판정 요약

- 지금 판정할 것: 없음. 세 시험 모두 TASK-1 이 의도해 바꾼 동작(고지 띠 왼쪽 줄 제거, 접힘 안 띠 칸 제거, 동의 칸 상자 제거, 영수증 해요체 문구)의 옛 기대값이었다. 계획 원문이 새 동작을 말하므로 기대값만 새 판으로 옮겼다.
- 미결 사안: 없음.
- 사지 않음 골든(`paid-slot.unpurchased.ko.html`)의 결제 전 안내 문장은 여전히 합니다체다. 이 시험은 TASK-1 가지가 그리는 것을 그대로 뽑았고 문장은 바꾸지 않았다(이번에 바뀐 것은 클래스뿐). 그 문장이 해요체 판으로 언제 바뀌는지는 TASK-1 과 판 표(`checkoutLegalEditionAt`)의 몫이라 이 task 가 판정하지 않는다.

## 1. 가정·전제

- worktree 는 task frontmatter `test-fix-base` 대로 `origin/feat/epic-20261104-TASK-1`(46a3e55f)에서 잘랐고 PR base 도 그 가지다.
- QA 규칙대로 구현 코드는 읽지 않았다. 새 기대값은 테스트 계획 원문(brief·context)과 인수 지원 모듈 `integration_test/acceptance/epic-20261104/support/copy.ts`(TASK-0b 가 계획 원문에서 옮긴 문구)에서 가져왔고 골든은 렌더 결과를 그대로 뽑았다.

## 2. 영향 파일

| 파일 | 바꾼 것 |
|---|---|
| `test/acceptance/open-to-unlock/contract-screen.test.tsx` | 제공 방법 칸 기대값을 `UXDR_0003.contract.deliveryMethod` 에서 `RECEIPT_COPY.deliveryMethod` 로 바꿈. 쓰지 않게 된 `UXDR_0003` import 를 뺌. 머리 주석을 새 기대값 출처로 고침 |
| `test/acceptance/result-expectation-gap/__golden__/paid-slot.{unpurchased,locked,opened}.ko.html` | 골든 본문을 TASK-1 가지 렌더로 다시 뽑음. 머리 주석의 뽑은 커밋 sha·렌더한 작업트리 줄을 고침 |
| `test/acceptance/seo-geo-aeo/__golden__/private-{result,match}.ko.html` | `golden-private.test.ts` 의 `toMatchFileSnapshot` 을 `-u` 로 다시 씀(클래스만 바뀜) |

`paid-slot-golden.test.ts`·`golden-private.test.ts` 시험 코드 자체는 바꾸지 않았다. 두 시험이 읽는 골든 파일만 다시 뽑았다(task V2 「골든은 이 worktree 에서 다시 뽑는다」).

## 3. Commit 로드맵

1. 시험 셋의 기대값과 골든을 새 판으로 고치고 이 구현 문서를 더한다(커밋 하나).

## 4. 검증 매핑

| V | 방법 |
|---|---|
| V1 | 6절 「계획 원문 대조」 표 |
| V2 | 게이트 래퍼 `--only` 로 세 시험 통과, 마지막에 전체 게이트 |
| V3 | `git diff --stat origin/feat/epic-20261104-TASK-1` 가 2절 파일과 이 문서뿐 |

## 5. 리스크·트레이드오프

- 골든을 TASK-1 가지 렌더로 다시 뽑았으므로 그 가지가 앞으로 이 자리 마크업을 또 바꾸면 골든도 다시 뽑아야 한다.
- `paid-slot-golden.test.ts` 는 시스템 시각을 고정하지 않는다. 사지 않음 골든의 결제 전 안내가 합니다체인 것은 렌더 시각이 해요체 판 시작 시각(TASK-1 구현 문서 1절의 `HAEYO_EDITION_LIVE_AT` 자리값 2026-12-31 23:00 KST)보다 앞이기 때문이다. 그 시각이 지나거나 판 시작 시각을 앞당기는 PR 이 들어오면 이 골든은 red 가 된다. 판 전환 PR 이 이 골든을 함께 다시 뽑거나 시험에 시각을 고정해야 한다. 이번 task 는 기대값만 고치는 범위라 시험 코드에 시각 고정을 넣지 않았다(리뷰 확인 필요 항목).
- `paid-slot` 골든은 이제 「바꾸기 전 렌더」가 아니라 「이 에픽이 의도해 바꾼 뒤 렌더」다. 머리 주석에 다시 뽑은 커밋과 이유를 적어 출처를 남겼다.

## 6. 자가검증 기록

### 계획 원문 대조 (V1)

| 바꾼 줄 | 따른 계획 원문 |
|---|---|
| `contract-screen.test.tsx` 제공 방법 칸 기대값 → `RECEIPT_COPY.deliveryMethod`(「결제가 확인되면 리포트 화면에 목차와 열어보기 버튼이 보이고, 열어보기를 눌러야 리포트 본문이 열려요. 열어보기를 누르는 때 리포트 제공이 시작돼요.」) | brief 「UX 요지」 UX-epic-20261104-05 3절 표 「제공 방법 칸 문장」(brief.md 388줄)과 부연 395줄(「보이며→보이고, 열립니다→열려요, 시작됩니다→시작돼요」, UXDR-0023), 635줄. context/TASK-0d.md 79줄. task TASK-1 2절 `RECEIPT_DELIVERY_METHOD_KO` | <!-- style-exempt: 원문 인용 -->
| `contract-screen.test.tsx` 흐름 구절 셋(목차와 열어보기 버튼·열어보기를 눌러야·제공이 시작)은 그대로 | 새 문장에 셋 다 글자 그대로 남는다(brief 395줄 「낱말·조건은 그대로다」) |
| `paid-slot.*` 골든의 고지 띠 클래스 `rounded-r-xl border-l-4 border-[var(--color-gold)]` → `rounded-xl` | brief U-13(877줄) 「고지 띠 왼쪽 4px 줄을 처음 판의 면 + 반경, 줄 없음으로 돌린다」. task TASK-1 V5(`notice-style.ts` 의 `border-l-4` 0줄) |
| `paid-slot.unpurchased` 골든의 접힘 안 문단(`withdrawal_notice`·`anyone_opens_notice`·`delivery_method`) 띠 칸 클래스 제거, `text-base font-normal text-[var(--color-text)]` | brief 326줄·622줄 「접힘 안은 본문 크기 16px 400 text, 지금의 굵은 띠 칸 둘을 걷는다. 띠 칸 모양은 접힘 밖 제한 사실 문장 하나에만」. context/TASK-1.md 30줄 |
| `paid-slot.unpurchased` 골든의 동의 칸 상자 클래스(`rounded-xl border … px-4 py-3`) → `min-h-11 … py-2` | context/TASK-1.md 30줄·brief 622줄(접힘 밖 띠 칸은 제한 사실 문장 하나뿐). TASK-1 구현 문서 6절 「시험 수정 요청」의 동의 칸 상자 클래스 |
| `paid-slot.{locked,opened}` 골든 영수증 제공 방법 칸 해요체 문장 | 위 첫 줄과 같다(UX-epic-20261104-05 3절) |
| `paid-slot.{locked,opened}` 골든 영수증 청약철회 칸: Key `ux.epic_20261104.05.withdrawal_label`·`withdrawal_text`, 문장 = 결제 화면 청약철회 안내 해요체 | brief 379줄(「결제해 리포트가 열린 뒤에는」 없음, 결제 화면 청약철회 안내와 같은 글, REQ-epic-20261104-017), UX Key 표 399·400줄, context/TASK-0d.md 79줄 |
| `private-{result,match}.ko.html` 골든의 띠·접힘 안·동의 칸 클래스 | 위 U-13·326줄·622줄과 같다. 글자 차이는 0(단어 단위 diff 로 클래스 토큰만 바뀐 것을 확인) |

계획 자체를 바꿔야 맞출 수 있는 줄은 없었다.

### 실행 기록 (V2)

| batch | 결과 | 테스트 |
|---|---|---|
| 1 | 고치기 전: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-1 --only <세 시험>` → `GATE_PARTIAL_RESULT=red`(3 failed, 1 passed: TC-052 칸 문구, TC-008 세 상태 모두 골든과 다름, TC-010 스냅숏 1 failed)<br>골든 다시 뽑기: `golden-private` 는 `corepack pnpm test test/acceptance/seo-geo-aeo/golden-private.test.ts -u`(Snapshots 2 updated). `paid-slot` 은 커밋하지 않는 임시 탐침 시험이 `paid-slot-golden.test.ts` 와 같은 모듈 대체·렌더·`normalizeSlotHtml` 로 세 상태 조각을 저장소 밖(`/tmp/task8-probe/`)에 쓰게 하고 그 본문을 골든에 옮겼다. 탐침 파일은 `git add` 뒤 `git rm -f` 로 지웠다<br>고친 뒤: 같은 래퍼 명령 → `GATE_PARTIAL_RESULT=green checks=1 sha=46a3e55f files=3`(env 포함 4건 통과)<br>전체 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-1` 결과는 아래 「마지막 게이트」 줄 | 테스트: `test/acceptance/open-to-unlock/contract-screen.test.tsx`(TC-open-to-unlock-052), `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts`(TC-result-expectation-gap-008, env 1건), `test/acceptance/seo-geo-aeo/golden-private.test.ts`(TC-seo-geo-aeo-010) ← V2. 새로 쓴 시험 0, 기대값만 고친 시험 3 |

마지막 게이트: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261104-TASK-1` → `GATE_VERIFY_RESULT=green checks=5 sha=46a3e55f tree=74ed1dd9`(설치·인수 제외 단위 시험·타입 검사·린트·빌드). 인수 시험은 게이트 밖이라 위 `--only` 실행이 V2 의 근거다.

### 범위 (V3)

- 바꾼 파일은 2절 표의 시험·골든 여섯과 이 문서다. 구현 코드·테스트 계획 문서·목록 밖 TC 기대값은 건드리지 않았다.
