<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-21
last-reviewed: 2026-10-21
status: draft
epic-key: open-to-unlock
task-id: TASK-7
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-7.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related:
  - .planning/epics/payment-launch/tasks/TASK-5.md
  - .planning/epics/open-to-unlock/deploy-checklist.md
supersedes: null
superseded-by: null
---

# Impl: TASK-7 환불 정책·이용약관 지금 판 본문의 결제 기준 문장 넷과 새 절 문장 2 를 열어보기·날 단위 기준으로 갈고 「이전 판」 접힘에 Key 를 달아 약관 파일만 따로 낼 수 있게 한다

이 문서는 2026-10-21 재계획 판이다. 2026-10-13 판 문서(첫 판 새 절 추가 범위)를 대체한다. 지난 시도 `origin/feat/open-to-unlock-TASK-7-r2`(PR #79, 사람 판단으로 멈춤)에서 문장 자리 표시 풀이와 문구 사전 갈래를 가져왔다. 이번 명세는 판정 범위가 지금 판 본문으로 좁혀졌으므로 명세와 대조해 고른 것만 쓴다.

## 판정 요약

승인자가 표 네 개를 끝까지 읽지 않고도 "지금 내가 정할 것"을 알 수 있게 맨 앞에 둔다.

- 만드는 것: 환불 정책(`/legal/refund`)과 이용약관(`/legal/terms`) 지금 판 본문에서 결제 기준 문장 네 자리를 열어보기 기준 문장으로 간다. 환불 정책 새 절 문장 1·2 는 UXDR-0002 새 문구(날 단위 기간 포함)로 바꾼다. 「이전 판」 접힘에 `data-ux-key` 둘을 달고 시험 도우미 `currentVersionBodyText` 몸체를 채운다. 약관 파일이 열어보기 모듈에 기대지 않게 해서 약관 파일만 경로로 가져가는 배포 가지(P2)에 실을 수 있게 한다. V6 에서 그 절차를 P2' 로 미리 돌린다.
- 지금 판정할 것:
  1. **새 절 문장 1 도 바꾼다(task 2절 "제목·문장 1·3 은 그대로" 와 다르게 간다).** 지금 `open-step-terms.json` 의 문장 1 에는 "단순 변심으로는" 이 없다. UXDR-0002 표(brief 5.7)는 문장 1 에 이 말을 넣었고 TC-open-to-unlock-027 이 포함 여부와 UXDR 글자 일치를 단언한다. 안 바꾸면 V1 이 red 다. 제목과 문장 3 은 그대로 둔다. 원문 위치: task 2절 새 절 문장 2 항목, brief 5.7 약관 문장 1, `context/TASK-0b.md` TC-027 관측 결과.
  2. **문장 자리를 고르는 방법(task 2절이 구현에 맡긴 것).** `KR.ko.json` 지금 판 문단 넷(이용약관 35·38행과 환불 정책 601·607행)에서 갈 문장만 `{refundClauseOpenTiming}` 같은 자리 표시로 바꾸고 페이지가 `OpenStepClauseSentence` 로 푼다. 자리 표시가 문단 전체면 `p`, 문단 일부면 `p` 안의 `span` 이다. 기존 `{prices}`·`{email}` 과 같은 규약이다. `fmt` 가 모르는 이름을 그대로 두므로 `lib/legal.ts` 는 바꾸지 않는다. 배제한 대안은 둘이다. 문단을 통째로 새 문장으로 갈면 같은 문단의 Hold 문장을 옮겨 적어야 하고 Key 를 달 자리도 없다. 조항 제목·문단 번호로 위치를 찾으면 사전이 바뀔 때 조용히 어긋난다. 결과로 `legal.test.ts` 의 "자리 표시는 email·prices 뿐" 단언을 지금 판에 한해 넓히고 이전 판은 그대로 둔다. PR 본문에 이 방법을 적는다.
  3. **환불 정책 둘째 조항의 마침표 모양.** 원문은 `…제한됩니다(전자상거래법 제17조 제2항 제5호).` 이다. 갈 문장은 마침표 없는 앞부분인데 UXDR-0004 고친 문장은 마침표로 끝난다. 법 조항 괄호는 글자 그대로 두라는 task 2절 때문에 화면은 `…제한됩니다.(전자상거래법 제17조 제2항 제5호).` 가 된다. 괄호 앞 공백이나 마침표를 손대면 Hold 문장 변경이라 하지 않는다. 읽기 어색하면 사람이 CR 로 정한다.
  4. **약관 파일에서 `./ux-key` 의존을 걷는다(task 2절 영향 목록에 없는 변경).** `OpenStepTermsSection.tsx` 가 열어보기 모듈 `./ux-key` 에서 `UX_KEY_ATTR` 를 가져온다. 그 모듈은 약관 파일이 아니라 운영 main(R)에 없을 가능성이 크고 P2 빌드가 깨진다. task V6 이 "이 PR 에서 그 의존을 걷는다" 를 요구하므로(ADR-0003 2절 「만든 뒤 빌드」) 상수 한 줄로 걷는다. `OpenStepClauseSentence.tsx` 는 처음부터 같은 방식으로 상수를 안에 둔다.
  5. **새 절 자리는 지금 배치(현재 판 마지막 조항 뒤 「이전 판」 접힘 앞)를 유지한다. brief 5.3 읽기 순서와 어긋난다.** 5.3 default 읽기 순서는 「리포트가 열리는 때」 → 「청약철회가 제한되는 경우」 → 새 절 → 그 밖의 기존 조항이다. 첫 판이 마지막 조항 뒤로 읽었다(ADR-0003 6절 page 주석 "기존 환불 조항 뒤", TC-060 "기존 조항 뒤에 붙음"). TC 는 두 배치 모두 통과한다. 5.3 이 "정확한 자리는 약관 개정과 함께 정한다" 로 열어 두었고 이 task 의 변경 목록에 새 절 이동이 없어 옮기지 않는다.
  6. **다른 국가·언어 약관 파일(draft 판 11개)은 task 2절대로 같은 뜻으로 고치되 마지막 batch 로 따로 둔다. 프로젝트 ADR-0004 와 긴장한다.** task 2절과 UXDR-0004 는 "같은 뜻의 열어보기 기준 번역" 을 요구한다. `docs/adr/0004-legal-by-country-and-language.md` 는 "약관은 번역하지 않고 나라 법으로 따로 쓴다" 이다. draft 판은 `editionFor` 가 live 만 골라 화면에 나가지 않는다(`lib/legal.ts` EDITIONS). 실제로 `MY.en.json` 63·65·314·319·326·327행에 결제 완료 때 열린다는 뜻의 문장이 있다(2026-10-21 확인). 기본값은 task 2절을 따른다. 사람이 ADR-0004 를 우선하면 batch 6~8 을 빼고 PR 본문 대응 목록(파일·줄)만 남긴다. 이 batch 들은 기계 검증이 없다(V1~V7 은 ko 만 본다).
  7. **V6 뿌리 R 을 워커가 읽을 수 없다(미결 사안 1).** 운영 배포 기록에 sha 를 남기는 장치가 없다(`deploy-checklist.md` 50~60행). 임시 뿌리로 `origin/main` 끝을 쓰고 출처를 "임시, 사람 확인 전" 으로 적는다.
- 남은 위험:
  - V5 에는 `device` 만 받는 부분(로컬 `next dev` 화면 캡처)이 있다. 무인 워커는 dev 서버를 못 띄워 PR 확인 표 `미확인` 으로 남는다. 검색어별 건수는 렌더 텍스트로 세는 테스트(batch 5)가 대신 받는다. 운영 배포본 서명(TC-open-to-unlock-028·064)은 배포 순서 2 뒤와 5 뒤 사람 몫이다.
  - P2' 에서 R 에 있는 기존 `legal.test.ts` 가 자리 표시 단언 때문에 깨질 것으로 예상한다. 이 PR 이 현재 판 본문에 `{refundClauseOpenTiming}` 등을 넣기 때문이다. 상류 확인 요청 10 의 사례다. 이 task 는 깨진 파일·줄·기대값을 적고 `--exclude` 로 같은 명령이 0 임을 보이는 데까지만 한다.
  - 약관 절과 고친 조항이 열어보기 단계(배포 순서 5)보다 먼저 운영에 서는 동안 아직 없는 기능을 적는다(ADR-0003 2절, UXDR-0004 3절). 기간을 줄이는 일은 배포 순서 2 와 4 를 같은 날 내는 운영 몫(TASK-8)이다.
  - 같은 조항의 Hold 문장이 열어보기 기준과 맞서게 읽히는지는 사람이 법무 판단으로 본다. 예: 이용약관 37행 "결제가 끝나면 계약 내용 화면이 나옵니다" 와 환불 정책 둘째 조항 둘째 문장. 둘 다 때 문장 패턴에 걸리지 않아 TC 는 통과한다.
  - graphify skip 사유: 이 worktree 에서 graphify MCP 가 막혀 있다. fan-in 은 qmd 와 단일 파일 확인으로 5절에 적었다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 뿌리 R(지금 운영에 선 main 커밋)을 읽을 기록이 없다. 운영에 선 sha 를 남기는 자동 기록이 없다(`cf:deploy` 가 sha 를 안 남김). 배포 직전에 사람이 적는 칸이다 | 사람(가장 나중에 `cf:deploy` 를 부른 작업트리 HEAD 를 아는 운영자) | R sha 와 출처를 받는다. 받기 전 V6 는 `origin/main` 끝(2026-10-21 로컬 ref `31a9f70`. ADR-0003 2절 질문 때 값과 같음)을 임시 뿌리로 시험한다. PR 본문 출처 칸에 "임시, 운영 sha 아님" 이라 적는다. 사람이 다른 sha 를 주면 P2' 를 다시 만든다 |
| 상류 확인 요청 10: P2 는 테스트 파일을 가져오지 않아 R 의 기존 약관 테스트(`legal.test.ts`)가 옛 기대값으로 P2 로컬 게이트를 깨뜨린다 | 상류(INDEX N절 확인 요청) | 이 task 는 V6 에서 실제로 깨지는 파일·줄·기대값을 적고 그 파일만 `--exclude` 로 뺀 같은 명령이 0 임을 적는다. 그 테스트를 어떻게 처리해 P2 를 낼지는 TASK-8 체크리스트 몫이라 정하지 않는다 |
| 다른 국가·언어 draft 약관 11개를 번역해 고칠지(task 2절·UXDR-0004)와 고치지 않을지(프로젝트 ADR-0004) | 사람(약관 판단) | batch 6~8 을 받아들이거나 빼고 대응 목록만 PR 본문에 남긴다. 승인 전까지 PR 은 draft |
| 새 절 자리를 현재 배치로 둘지 brief 5.3 읽기 순서(두 조항 뒤)로 옮길지 | 사람(디자이너·약관 개정 담당) | 현재 배치 유지로 진행한다(지금 판정할 것 5번). 옮기려면 별도 CR 로 task 변경 목록에 더한다 |
| V5 device: 로컬 화면 캡처와 운영 배포본 서명 | 사람 | PR 확인 표 `미확인` 으로 남은 캡처를 사람이 붙인다. 서명은 배포 순서 2·5 뒤 |

**UX 요지 대조** (brief 5.3·5.7·5.9 대 이 계획. 어긋난 곳은 위 "지금 판정할 것" 번호로 올렸다)

| 항목 | 명세 원문 | 이 계획 | 판정 |
|---|---|---|---|
| 읽기 순서 | 5.3 default: 「리포트가 열리는 때」 → 「청약철회가 제한되는 경우」 → 새 절 → 그 밖의 기존 조항 → 「이전 판」 접힘 | 새 절은 마지막 조항 뒤 접힘 앞 | 어긋남. 5번 |
| 고친 기존 조항 | 5.9 표: 환불 정책 「리포트가 열리는 때」 2문장과 「청약철회가 제한되는 경우」 1문장, 이용약관 「유료 콘텐츠」 2문장. 조항 제목과 같은 조항의 다른 문장과 그 밖의 조항은 그대로 | 갈 문장만 자리 표시로 바꾸고 Key 를 단다. 나머지 글자는 base 와 같다(batch 5 가 본다) | 일치. 마침표 모양 한 가지는 3번 |
| 새 절 문장 1 | 5.7 표: "그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없습니다" 로 끝남 | UXDR 글자 그대로 | task 2절과 다름. 1번 |
| 새 절 문장 2 | 5.7 표: 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 환불. "168시간" 없음 | UXDR 글자 그대로. 끝 구절(문의 뒤 환불 처리 전에 열어보기를 누르면 환불되지 않음)도 둔다 | 일치 |
| 지금 판 본문에 없어야 할 것 | 5.3: "168시간" 환불 기간 문장과 결제가 끝나면 열림·제공 시작·청약철회 제한 문장 | KR 지금 판 본문의 고친 문장 네 자리. "168시간" 은 새 절 문장 2 에서만 없앤다(`KR.ko.json` 에는 원래 없음) | 일치 |
| 「이전 판」 접힘 | 5.3·5.9: 자리·접힘 제목·여닫기 동작·판 날짜·안의 지난 판 글 그대로. 더하는 것은 Key 둘뿐 | `<details>`·`<summary>` 에 `data-ux-key` 속성만 더한다 | 일치 |
| 새 절은 환불 정책에만 | 5.3 terms·5.9: 이용약관에 새 절을 겹쳐 두지 않는다 | 이용약관은 문장 Key 둘만 더하고 `open_terms`·`clause_*` 는 없다 | 일치 |
| 상태 | 5.3 `na:` loading·empty·error·offline | 서버에서 한 번 그리는 정적 문서 | 일치 |
| 스타일 | 명세에 없음 | 이웃 문단의 클래스(`text-[14px] leading-relaxed text-[var(--color-text)]/85`)를 쓴다. 새 값을 지어내지 않는다 | 명세 없는 곳은 기존 코드 재사용 |

## 1. 가정·전제

구현 시작 전 명시화한 가정. 사용자가 동의한 뒤에만 다음 단계 진입.

- A1: 새 화면이 아니라 기존 라우트(`apps/web/app/[locale]/legal/[slug]/page.tsx`) 안의 문장 교체다. 컨테이너 대안(별도 라우트·바텀시트·접힘)은 첫 판이 환불 정책 페이지 안의 한 절로 이미 정했다. TC-open-to-unlock-028 이 "환불 정책 페이지에서 절 제목과 세 문장이 보인다" 를 요구한다. 이번 변경은 문장 자리 교체뿐이라 다시 열지 않는다. 시안의 X 닫기 모양은 근거로 쓰지 않았다.
- A2: 약관 판은 `KR.ko` 하나만 `live` 다(`apps/web/lib/legal.ts` `EDITIONS`). 나머지 11개는 `draft` 라 화면에 나가지 않는다. 그래서 `getOpenStepLegalClauseMessages` 의 "없는 로캘은 ko" 물러섬은 지금 화면에 드러나지 않는 안전장치다.
- A3: 자리 표시 풀이는 `lib/legal.ts` 의 `fmt` 뒤에 페이지가 한다. `fmt` 는 `vars` 에 없는 이름을 글자 그대로 둔다(`packages/narrate/src/format.ts` 17행 확인). 그래서 `legalDocs("ko")` 가 내는 문단에 `{refundClauseOpenTiming}` 같은 이름이 남고 페이지가 이를 푼다. `lib/legal.ts` 는 바꾸지 않는다.
- A4: 이전 판(`previous`)의 글은 어느 로캘에서도 고치지 않는다. 이전 판 문단에는 자리 표시도 넣지 않는다(`previousVersions.test.ts` 20행이 `{`·`}` 없음을 지킨다).
- A5: 한 문단이 갈 문장 하나뿐이면 `OpenStepClauseSentence as="p"` 가 문단이 된다(환불 정책 「리포트가 열리는 때」). 문단 안 일부면 `span` 이다(나머지 셋). 이 두 모양은 TC-open-to-unlock-061 이 여덟 렌더(기본 `span`·`as="p"`)로 확인한다.
- A6: 새 비인수 테스트는 `apps/web/lib/__tests__/` 에 둔다. 게이트 래퍼가 `--exclude '**/acceptance/**'` 로 돌리므로 acceptance 밖이어야 래퍼가 돌린다. 약관 배포 가지에는 테스트 파일이 가지 않는다. 그래서 인수 시험 지원 모듈(`integration_test/acceptance/**`)에서 상수를 가져오지 않고 값을 옮겨 적는다.
- A7: 결함 수정 task 가 아니라 근본 원인 표는 뺀다.
- A8: V6 의 뿌리 R 은 사람이 준다. 받기 전에는 `origin/main` 끝을 임시 뿌리로 시험한다(미결 사안 1).
- A9: `refundWindowPhrase`(사전 다섯째 칸)로 갈 기존 "168시간" 문장은 KR 지금 판에 없다(`context/TASK-0a.md` 4.2 표 "168시간이 든 기존 약관 문장" 행). 칸은 UXDR-0004 표와 글자 일치로 둔다(TC-open-to-unlock-061). 새 절 문장 2 가 같은 구절을 담으므로 batch 5 테스트가 둘이 어긋나지 않게 지킨다.
- A10: 다른 국가·언어 draft 판은 화면에 나가지 않으므로 기계 검증은 `legal.test.ts` 의 판 모양 검사뿐이다. 번역 품질은 현지 검토 때 확인한다(ADR-0004 「draft 판은 현지 검토를 거치지 않았다」).

## 2. 영향 파일

**추정이 아니라 검증된 경로**. 파일이 실재하는지 확인한 뒤 표에 적는다.

`출처` 칸에는 그 파일을 영향 파일로 처음 찾게 한 경로를 적는다. 여럿이면 쉼표로 잇는다.
`trace`(L1 이 입력 사본에 넣은 trace 주입·`sdlc trace impact` 결과)·`seed`(T-Box 개념 멤버를 따라간 개념 시드)·`qmd`(qmd 검색)·`read`(파일을 직접 읽어 찾음) 네 값만 쓴다.
출처가 `trace`·`seed` 뿐인 파일 수가 효과 지표 「고유 기여」의 원천이다(ADR-0011 2.10).

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/i18n/legal/open-step-legal.json` | 신규 | `ko` 아래 다섯 칸(`refundClauseOpenTiming`·`refundClauseWithdrawalLimit`·`termsClauseContentKind`·`termsClauseWithdrawalLimit`·`refundWindowPhrase`)을 UXDR-0004 표 글자 그대로 둔다. `apps/web/i18n/legal/` 안이라 약관 파일만 가져오는 배포 가지에 다른 task 키가 실리지 않는다(`context/TASK-0a.md` 4.3). 지난 시도 r2 의 같은 파일과 값이 같다 | read |
| `apps/web/i18n/legal/open-step-terms.json` | 수정 | `ko.clauseOpenStart`(단순 변심으로는 추가)와 `ko.clauseRefundWindow`(168시간 구절을 날 단위 구절로)를 UXDR-0002 로 바꾼다. 제목과 문장 3 은 그대로 | read |
| `apps/web/components/open-step/legal-clause-messages.ts` | 수정 | 스텁(빈 문자열 다섯)을 `open-step-legal.json` 을 읽는 모듈로 채운다. `getOpenStepLegalClauseMessages(locale)` 는 `Object.hasOwn` 으로 자기 속성만 읽고 없으면 ko 를 낸다. `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 와 그 주석은 그대로 둔다(옛 문장 금지 목록이다) | read |
| `apps/web/components/open-step/OpenStepClauseSentence.tsx` | 수정 | 스텁(빈 Fragment)을 element 에 맞는 칸 하나를 `data-ux-key="ux.open_to_unlock.03.<element>"` 와 함께 `span`(기본)·`p` 로 그리는 표시 컴포넌트로 채운다. 열어보기 모듈을 import 하지 않고 속성 이름·접두어 상수를 파일 안에 둔다 | read |
| `apps/web/components/open-step/OpenStepTermsSection.tsx` | 수정 | `./ux-key` 의 `UX_KEY_ATTR` import 를 걷고 같은 값 상수(`"data-ux-key"`)를 파일 안에 둔다. 그리는 결과는 같다 | read |
| `apps/web/components/PreviousVersions.tsx` | 수정 | `<details>` 에 `data-ux-key="ux.open_to_unlock.03.previous_versions"`, `<summary>` 에 `.previous_versions_label` 만 더한다. 자리·`className`·안의 마크업은 그대로 둔다. `refund-policy-page.tsx` 를 import 하지 않고(고리가 생긴다) 리터럴로 둔다 | qmd, read |
| `apps/web/components/open-step/refund-policy-page.tsx` | 수정 | `currentVersionBodyText` 몸체를 채운다(깊은 복제에서 `[data-ux-key="${PREVIOUS_VERSIONS_UX_KEY}"]` 요소를 모두 떼고 남은 `textContent`. 요소가 없으면 전체. root 무변경). 나머지 export 는 그대로 | read |
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | 수정 | 지금 판 문단을 그릴 때 자리 표시 넷을 `OpenStepClauseSentence` 로 푼다(`renderParagraph`). 문서 맨 끝 새 절(`REFUND_SLUG` 일 때)과 `PreviousVersions` 자리는 그대로 둔다 | qmd, read |
| `apps/web/i18n/legal/KR.ko.json` | 수정 | 지금 판 문단 넷의 갈 문장을 자리 표시로 바꾼다(이용약관 35·38행과 환불 정책 601·607행). 이전 판(`previous`) 136·137·660·666행과 같은 문단의 나머지 글자는 건드리지 않는다 | read |
| `apps/web/i18n/legal/MY.en.json` | 수정(batch 6) | draft 판 지금 판 본문의 결제 기준 문장을 같은 뜻의 열어보기 기준 문장으로 옮긴다(미결 사안 3). 확인한 후보는 63·65·314·319·326·327행 | read |
| `apps/web/i18n/legal/SG.en.json`, `apps/web/i18n/legal/PH.en.json` | 수정(batch 6) | 같다. 후보 줄은 워커가 파일마다 `refund`·`terms` 문서를 읽어 확정한다 | read |
| `apps/web/i18n/legal/JP.ja.json`, `apps/web/i18n/legal/TW.zh-hant.json`, `apps/web/i18n/legal/HK.zh-hant.json` | 수정(batch 7) | 같다 | read |
| `apps/web/i18n/legal/TH.th.json`, `apps/web/i18n/legal/VN.vi.json`, `apps/web/i18n/legal/ID.id.json`, `apps/web/i18n/legal/AE.ar.json`, `apps/web/i18n/legal/EG.ar.json` | 수정(batch 8) | 같다 | read |
| `apps/web/lib/__tests__/legal.test.ts` | 수정 | 판 모양 단언에서 지금 판 문단에만 고친 문장 자리 표시 넷을 허용하고 이전 판은 `{email}`·`{prices}` 만 허용한다. 기대값이 넓어진 것이라 PR 본문에 근거 줄(UXDR-0004 2절)을 적는다 | read |
| `apps/web/lib/__tests__/legalPageRefundSection.test.ts` | 수정 | 54행 지금 판 옛 문장 기대와 79행 이용약관 `ux.open_to_unlock.03` 없음 기대를 UXDR-0004 와 UX-open-to-unlock-03 4절 기준으로 고친다. 자리 표시 풀이와 Key 태그 단언을 더한다 | read |
| `apps/web/lib/__tests__/previousVersions.test.ts` | 수정 | 접힘 컨테이너와 제목에 Key 가 한 번씩 달리는 케이스를 더한다. 기존 케이스 기대값은 바꾸지 않는다 | read |
| `apps/web/lib/__tests__/legalPageClauseSentences.test.ts` | 신규 | V4·V5 비인수 통합 테스트(base 와 같은 문단·제목, 접힘 HTML 이 속성 둘만 다름, 다른 slug 불변, 검색어별 건수). r2 의 같은 이름 파일에서 문단 풀이 부분만 가져온다. 결제 기준 판정 부분은 acceptance TC-062·063 이 맡으므로 뺀다 | read |

**손대지 말 것**: task 2절 「건드리면 회귀 나는 것」과 「명시적 제외」를 이어받는다.

- `apps/web/lib/legal.ts`: `LegalDocument`·`legalDocs`·`findLegal`·`EDITIONS` 와 `fmt` 호출. 국가·언어별 약관 선택(ADR-0004)을 건드리지 않는다. 이 PR 이 바꾸지 않으므로 약관 파일 목록에는 "바뀌면 든다" 로만 적는다.
- `apps/web/components/open-step/terms-messages.ts`: 사전 파일을 읽는 모듈이고 값이 JSON 에서 오므로 코드 변경이 없다. 약관 파일 목록에는 든다.
- `KR.ko.json` 의 `previous`·`previousLabel` 전부, 조항 제목, 같은 조항의 다른 문장(`같은 내용은 결과 주소에서 언제든 다시 볼 수 있습니다`·`결제 전에 미리보기로 내용을 확인해 주세요…`·환불 정책 법 조항 괄호), 그 밖의 조항.
- 인수 테스트 `test/acceptance/**`, `integration_test/acceptance/**`: 테스트가 명세다. 고치지 않는다.
- `apps/web/components/open-step/ux-key.ts`·`messages.ts`·`ReportArea.tsx` 등 열어보기 코드: 약관 파일이 아니다. 이 PR 은 약관 파일과 그 파일을 시험하는 비인수 테스트와 이 문서만 바꾼다.
- 결과·궁합 페이지, `apps/web/app/actions.ts`, `apps/web/app/api/**`, `apps/web/server/**`, `apps/web/i18n/<locale>/ui.json`, `apps/web/i18n/open-step.json`: 다른 task 몫이거나 공용 사전이다.
- `.planning/epics/open-to-unlock/deploy-checklist.md`: TASK-8 몫이다. 이 task 는 PR 본문에 확정한 약관 파일 목록만 적는다.

**문구 사전 내용.** `open-step-legal.json` 의 값은 `integration_test/acceptance/open-to-unlock/support/ux-copy.ts` 의 `UXDR_0004` 객체와 brief 5.9 표를 글자 단위로 대조해 쓴다.

```json
{
  "ko": {
    "refundClauseOpenTiming": "리포트는 결제가 확인된 뒤 리포트 화면에서 열어보기를 눌러야 열립니다. 열어보기를 누르는 때 디지털 콘텐츠 제공이 시작된 것으로 봅니다.",
    "refundClauseWithdrawalLimit": "열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다.",
    "termsClauseContentKind": "리포트는 결제가 확인된 뒤 열어보기를 눌러야 화면에 열리는 디지털 콘텐츠입니다.",
    "termsClauseWithdrawalLimit": "리포트는 열어보기를 누르는 때 제공이 시작되므로, 열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다.",
    "refundWindowPhrase": "결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지"
  }
}
```

`open-step-terms.json` 은 두 칸만 바꾼다. 제목과 문장 3 은 그대로 두고 `ko` 에는 네 키만 둔다(`terms-section.test.tsx` 가 키 집합을 본다). 값은 `integration_test/acceptance/open-to-unlock/support/ux-registry.ts` 의 `UXDR_0002.termsClauseOpenStart`·`termsClauseRefundWindow` 와 글자 그대로 같다.

`KR.ko.json` 자리 표시 치환(앞뒤 글자는 그대로 둔다):

| 위치 | 지금 | 바꾼 뒤 |
|---|---|---|
| 이용약관 「유료 콘텐츠」 둘째 문단 | `리포트는 결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다. 같은 내용은 …` | `{termsClauseContentKind} 같은 내용은 …` |
| 이용약관 「유료 콘텐츠」 다섯째 문단 | `리포트는 결제와 동시에 제공이 시작되므로 단순 변심에 의한 청약철회가 제한됩니다. 결제 전에 미리보기로 …` | `{termsClauseWithdrawalLimit} 결제 전에 미리보기로 …` |
| 환불 정책 「리포트가 열리는 때」 | `리포트는 결제가 끝나는 즉시 열립니다. 결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다.` | `{refundClauseOpenTiming}` |
| 환불 정책 「청약철회가 제한되는 경우」 첫 문단 | `결제가 끝나면 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호).` | `{refundClauseWithdrawalLimit}(전자상거래법 제17조 제2항 제5호).` |

## 3. Commit 로드맵

작업을 batch로 쪼갠다. 각 batch는 독립 리뷰·롤백 가능해야 한다.

나눈 기준은 책임이다. 문구 사전(1), 문장 표시 컴포넌트와 약관 파일의 열어보기 모듈 의존 걷기(2), 「이전 판」 접힘 Key 와 시험 도우미(3), 페이지의 문장 풀이와 `KR.ko.json` 자리 표시와 그 때문에 바뀌는 기존 테스트(4), 회귀 확인 테스트(5), 다른 로캘 draft 약관(6~8)이다. 문장 컴포넌트(2)와 그 화면 배치(4)는 다른 batch 다. 2 는 어느 페이지도 아직 부르지 않아 화면에 아무것도 새로 그리지 않고 4 부터 문장이 화면에 보인다. 각 batch 는 앞 batch 만으로 green 이다. batch 4 가 `legal.test.ts` 를 같이 고쳐 기존 테스트가 red 인 채 커밋되는 일이 없다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 약관 고친 문장 사전과 새 절 문장 1·2 를 UXDR 문구로 채운다 | `apps/web/i18n/legal/open-step-legal.json`, `apps/web/i18n/legal/open-step-terms.json`, `apps/web/components/open-step/legal-clause-messages.ts` | `corepack pnpm exec vitest run test/acceptance/open-to-unlock/terms-section.test.tsx` 통과(TC-open-to-unlock-027, V1 일부). `corepack pnpm typecheck`. 사전을 읽고 없는 로캘은 ko 로 돌리는 물러섬(결함 종류 null 빈값)은 acceptance 의 `getOpenStepLegalClauseMessages('xx')`·`getOpenStepTermsMessages('xx')` 단언이 소유하므로 새 테스트 파일을 만들지 않는다 |
| 2 | 고친 문장 표시 컴포넌트를 채우고 새 절 컴포넌트가 열어보기 모듈에 기대지 않게 한다 | `apps/web/components/open-step/OpenStepClauseSentence.tsx`, `apps/web/components/open-step/OpenStepTermsSection.tsx` | `corepack pnpm exec vitest run test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx test/acceptance/open-to-unlock/terms-section.test.tsx` 통과(TC-061·027, V1). 단일 파일 `Grep` 으로 두 파일에 `./ux-key`·`@/server` import 가 없음을 확인한다(V6 의 의존 걷기). 렌더 분기(`span`/`p`)는 acceptance TC-061 이 여덟 렌더로 소유한다 |
| 3 | 「이전 판」 접힘에 Key 둘을 달고 지금 판 본문 시험 도우미 몸체를 채운다 | `apps/web/components/PreviousVersions.tsx`, `apps/web/components/open-step/refund-policy-page.tsx`, `apps/web/lib/__tests__/previousVersions.test.ts` | `corepack pnpm exec vitest run apps/web/lib/__tests__/previousVersions.test.ts` 통과(기존 세 케이스 기대값 그대로와 접힘 컨테이너·제목 Key 케이스). 새 케이스는 결함 종류 「화면 동작 판정」이다(Key 는 접힘이 그려질 때만 달린다). 도우미의 복제·떼기·무변경 판정은 acceptance TC-060·062·063 의 「도우미 확인 셋」이 소유한다 |
| 4 | 약관 페이지가 지금 판 문단의 고친 문장 자리를 `OpenStepClauseSentence` 로 풀고 기존 테스트 기대값을 맞춘다 | `apps/web/app/[locale]/legal/[slug]/page.tsx`, `apps/web/i18n/legal/KR.ko.json`, `apps/web/lib/__tests__/legal.test.ts`, `apps/web/lib/__tests__/legalPageRefundSection.test.ts` | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 TC-open-to-unlock-027·060·061·062·063 이 통과(V1~V3). 다른 task 몫 TC 가 red 면 이 task 판정에서 뺀다. `corepack pnpm exec vitest run apps/web/lib/__tests__/legalPageRefundSection.test.ts apps/web/lib/__tests__/legal.test.ts apps/web/lib/__tests__/previousVersions.test.ts apps/web/lib/__tests__/notice.test.ts apps/web/lib/__tests__/noticeBanner.test.ts` 통과. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/open-to-unlock-TASK-0b-r3` 마지막 줄 `GATE_VERIFY_RESULT=green`. 새 판정은 자리 표시 풀이 분기(없음·문단 전체·문단 일부)로 결함 종류 「화면 동작 판정」이다. 테스트는 같은 batch 의 `legalPageRefundSection.test.ts` 케이스가 받는다 |
| 5 | 약관 세 페이지가 base 와 문단·제목·접힘이 같고 검색어별 건수가 맞는지 보는 회귀 테스트를 더한다 | `apps/web/lib/__tests__/legalPageClauseSentences.test.ts` | `corepack pnpm exec vitest run apps/web/lib/__tests__/legalPageClauseSentences.test.ts` 통과(V4·V5 건수). batch 4 까지의 동작을 고정하는 회귀 확인이고 새 판정을 쓰지 않는다. `gate_verify.sh --base origin/feat/open-to-unlock-TASK-0b-r3` green |
| 6 | 영어 draft 약관 셋(MY·SG·PH)의 지금 판 본문 결제 기준 문장을 열어보기 기준으로 옮긴다 | `apps/web/i18n/legal/MY.en.json`, `apps/web/i18n/legal/SG.en.json`, `apps/web/i18n/legal/PH.en.json` | 파일마다 `refund`·`terms` 문서의 `intro`·`description`·`sections` 를 읽어 열림·제공 시작·청약철회 제한의 때를 결제 완료로 적은 문장을 찾아 옮긴다. 전·후 줄을 PR 본문 대응표에 적는다. 같은 뜻의 영어 낱말 검색(단일 파일 `Grep -n -i "as soon as payment\|immediately\|upon payment"`) 전·후 건수도 적는다. `corepack pnpm exec vitest run apps/web/lib/__tests__/legal.test.ts` 통과. 새 판정이 없는 문구 교체라 새 테스트 파일은 없다 |
| 7 | 일본어·번체 draft 약관 셋(JP·TW·HK)을 같은 방식으로 옮긴다 | `apps/web/i18n/legal/JP.ja.json`, `apps/web/i18n/legal/TW.zh-hant.json`, `apps/web/i18n/legal/HK.zh-hant.json` | batch 6 과 같다. 검색 낱말은 그 언어의 "즉시"·"결제 완료 시" 뜻을 워커가 파일을 읽어 정한다 |
| 8 | 태국어·베트남어·인도네시아어·아랍어 draft 약관 다섯(TH·VN·ID·AE·EG)을 같은 방식으로 옮긴다 | `apps/web/i18n/legal/TH.th.json`, `apps/web/i18n/legal/VN.vi.json`, `apps/web/i18n/legal/ID.id.json`, `apps/web/i18n/legal/AE.ar.json`, `apps/web/i18n/legal/EG.ar.json` | batch 6 과 같다. 마지막 batch 뒤에 `gate_verify.sh --base origin/feat/open-to-unlock-TASK-0b-r3` green 과 V6 P2' 를 돌린다 |

줄 수 추정: batch 1 은 사전 10줄과 모듈 25줄이다. batch 2 는 컴포넌트 40줄이다. batch 3 은 20줄이다. batch 4 는 페이지 55줄과 JSON 8줄과 테스트 50줄 안팎으로 약 115줄이다. batch 5 는 테스트 110줄 안팎이다. batch 6~8 은 파일마다 6~12줄이다. 파일 5개나 200줄을 넘기면 로캘 단위로 나눈다. batch 6~8 은 미결 사안 3 에서 사람이 빼도 batch 1~5 에 영향이 없게 독립으로 둔다. 어느 줄이 결제 기준 문장인지 애매하면 바꾸지 않고 PR 본문 대응표에 "미정" 으로 적는다.

## 4. 검증 매핑

task 파일의 검증 기준이 어느 batch에서 만족되는지. 마지막 열에는 task 파일의 V 문구를 **사용자 의도 그대로** 옮긴다 — 표면 주장으로 바꿔 적으면(예: "썸네일이 카드의 80%를 차지한다"를 "정렬을 바꿨다"로) 승인자가 대조할 원문이 문서에서 사라진다.

게이트 칸에는 `~/.ai-config/references/verification-gates.md` 의 다섯 값(unit·widget·integration·static·device)만 쓴다. 수동·리뷰어 확인·DevTools 로 본다는 게이트가 아니다. task V 줄이 스스로 범위 밖(deferred)·검증 대상 아님이라고 적은 V 만 `out-of-scope` 로 적고 시나리오 칸에 사유를 쓴다(판정 요약 남은 위험에도 올린다). 한 V를 게이트 여럿이 받으면 게이트마다 행을 나눠 적는다(정상이다).

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2 | widget | `corepack pnpm test test/acceptance integration_test/acceptance` 에서 TC-open-to-unlock-027(`terms-section.test.tsx`)과 061(`legal-clause-sentence.test.tsx`)을 판정한다. 027 은 `OPEN_STEP_TERMS_MESSAGES_KO` 네 칸이 UXDR-0002 와 일치하고 문장 1 에 "단순 변심으로는", 문장 2 에 "다음 날을 1일로 세어 7일째"·"23:59:59" 가 있고 절에 "168시간" 이 없음을 단언한다. 061 은 다섯 칸이 UXDR-0004 표와 같고 `getOpenStepLegalClauseMessages('ko'\|'xx')` 가 같으며 여덟 렌더가 Key 하나와 그 칸 값 하나를 `span`·`p` 로 그리고 때 문장 셋이 "열어보기" 를 담음을 단언한다. 다른 task 몫 TC 가 아직 red 면 이 task 판정에서 뺀다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-027·061 이 통과한다. `OPEN_STEP_TERMS_MESSAGES_KO.clauseRefundWindow` 가 UXDR-0002 새 문장 2 와 같고 "다음 날을 1일로 세어 7일째" 와 "23:59:59" 를 담으며 절에 "168시간" 이 없다. `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 다섯 칸과 `getOpenStepLegalClauseMessages('ko'\|'xx')` 가 UXDR-0004 표와 같고 `OpenStepClauseSentence` 여덟 렌더가 Key 하나와 그 칸 값 하나를 `span`·`p` 로 그리며, 네 값의 때 문장 셋이 모두 "열어보기" 를 담는다. <!-- style-exempt: task V 원문 인용 --> |
| V2 | 1, 2, 3, 4 | widget | 같은 명령에서 TC-open-to-unlock-060(`refund-policy-page.test.tsx`). `await refundPolicyPageElement('ko')` 를 렌더하고 `currentVersionBodyText(container)` 로 지금 판 본문 글을 얻는다. 세 문장이 하나씩 있고 `/168\s*시간/` 이 없으며 `open_terms` 앞에 밖 텍스트가 있음을 단언한다. 접힘 자리 확인(접힘 Key 하나와 제목 Key 하나, 접힘 안에 고친 문장·새 절 Key 없음, Key 들이 접힘보다 앞)도 지난다. 접힘 밖 덧붙임 대조는 실패하고 접힘 안 덧붙임 대조는 통과해야 한다(도우미가 접힘을 정말 떼는지 본다) | 같은 명령에서 TC-open-to-unlock-060 이 통과한다. `refundPolicyPageElement('ko')` 의 지금 판 본문 글(`currentVersionBodyText`)에 약관 문장 1·2·3 이 하나씩 있고 `/168\s*시간/` 이 없으며 `open_terms` 앞에 기존 조항 텍스트가 있고 렌더가 테스트 계획 1절 접힘 자리 확인(접힘 Key 하나, 접힘 제목 Key 하나, 접힘 안에 고친 문장·새 절 Key 없음, 그 Key 들이 접힘보다 앞)을 지난다. <!-- style-exempt: task V 원문 인용 --> |
| V3 | 3, 4 | widget | 같은 명령에서 TC-open-to-unlock-062(`refund-policy-page.test.tsx`)와 063(`terms-page.test.tsx`). 환불 정책은 `refund_clause_open_timing`·`refund_clause_withdrawal_limit` 가 이용약관은 `terms_clause_content_kind`·`terms_clause_withdrawal_limit` 가 하나씩 있다. 각 Key 앞 마지막 조항 제목이 「리포트가 열리는 때」·「청약철회가 제한되는 경우」·「유료 콘텐츠」 이고 결제 기준 다섯 문장이 0건이다. 때 문장은 모두 "열어보기" 를 담고 `PAYMENT_TIMING_PATTERNS` 에 맞지 않는다. 덧붙임 대조 넷이 판정에 맞게 실패·통과해야 한다 | 같은 명령에서 TC-open-to-unlock-062·063 이 통과한다. 두 페이지 지금 판 본문 글에 결제 기준 다섯 문장이 0건이고, `refund_clause_open_timing`·`refund_clause_withdrawal_limit` 는 환불 정책에만, `terms_clause_content_kind`·`terms_clause_withdrawal_limit` 는 이용약관에만 하나씩 있으며 각 Key 앞 마지막 조항 제목이 「리포트가 열리는 때」·「청약철회가 제한되는 경우」·「유료 콘텐츠」 다. 지금 판 본문의 때 문장이 모두 "열어보기" 를 담는다. <!-- style-exempt: task V 원문 인용 --> |
| V4 | 4, 5 | integration | `apps/web/lib/__tests__/legalPageClauseSentences.test.ts`(batch 5)와 `legalPageRefundSection.test.ts`(batch 4). `vi.mock("next/headers")` 로 `headers()` 만 빈 `Headers` 로 바꾼다(대체한 협력자 하나). 페이지 기본 export 를 `refund`·`terms`·`privacy` 로 `ko` 렌더해 다섯을 단언한다. (가) 조항 제목과 조항별 문단 수가 base(epic root `e630dbe` 의 `KR.ko.json`)와 같다. (나) 자리 표시가 없는 문단은 사전 글자 그대로다. (다) 고친 네 문단은 UXDR 문장 뒤에 원래 있던 나머지 글자를 이어 그린다. (라) 접힘 `<details>` HTML 에서 `data-ux-key` 속성 둘을 떼면 base 마크업(옛 `PreviousVersions` 모양을 테스트 안에 옮겨 적은 것)과 글자 그대로 같다. (마) `privacy` HTML 에 `ux.open_to_unlock.03` 이 없다. 기존 약관 페이지 테스트(`legal.test.ts` 등)는 batch 4 에서 기대값 변경 줄만 고친다 | 비인수 테스트가 약관 페이지 기본 export 를 `refund`·`terms`·그 밖의 slug 하나로 `ko` 렌더해, 고친 네 문장 밖의 지금 판 기존 문단 텍스트와 조항 제목이 이 PR 의 base(epic root) 렌더와 글자 그대로 같고(문단 수·순서 포함), 「이전 판」 접힘 HTML 이 base 와 `data-ux-key` 속성 둘만 다르며(지난 판 글 그대로), 다른 slug 의 HTML 이 바뀌지 않았음을 확인하고 통과한다. 기존 약관 페이지 테스트가 네 문장·새 절 문장 2·새 Key 밖의 기대값 변경 없이 통과한다(`git diff origin/epic/open-to-unlock -- '*.test.*'` 의 기대값 변경 줄마다 UXDR-0002·0004·UX-open-to-unlock-03 4절 근거 줄을 PR 본문에 적는다). <!-- style-exempt: task V 원문 인용 --> |
| V4 | 5 | static | `git diff origin/epic/open-to-unlock -- '*.test.*'` 출력에서 기대값이 바뀐 줄을 하나씩 뽑아 PR 본문에 「파일:줄 / 옛 기대 / 새 기대 / 근거(UXDR-0002·0004·UX-open-to-unlock-03 4절)」 표로 적는다. 예상 줄은 `legalPageRefundSection.test.ts` 의 옛 문장 기대(54행)와 이용약관 `ux.open_to_unlock.03` 없음 기대(79행) 그리고 `legal.test.ts` 의 자리 표시 허용 목록이다. 새 케이스와 새 파일은 기대값 변경이 아니므로 표에 넣지 않는다 | 기존 약관 페이지 테스트가 네 문장·새 절 문장 2·새 Key 밖의 기대값 변경 없이 통과한다(`git diff origin/epic/open-to-unlock -- '*.test.*'` 의 기대값 변경 줄마다 UXDR-0002·0004·UX-open-to-unlock-03 4절 근거 줄을 PR 본문에 적는다). <!-- style-exempt: task V 원문 인용 --> |
| V5 | 5 | integration | 검색어별 건수는 렌더 텍스트로 센다. `legalPageClauseSentences.test.ts` 의 한 케이스가 `refund`·`terms` 를 `ko` 렌더해 `<details` 앞(지금 판 본문)과 `<details…</details>`(접힘 안)으로 나눈 텍스트에서 검색어 여덟(옛 문장 다섯과 "결제가 끝나"·"결제와 동시에"·"168")의 등장 횟수를 세어 `toEqual` 로 기대 표와 견준다. 기대 표(예상. 워커가 `KR.ko.json` 줄과 대조해 확정): 지금 판 본문은 옛 문장 다섯 0·"결제와 동시에" 0·"168" 0 이고 "결제가 끝나" 는 이용약관 1(37행)과 환불 정책 1(630행)이다. 접힘 안은 이용약관이 옛 문장 [3]·[4] 각 1과 "결제가 끝나" 1과 "결제와 동시에" 1(136·137행)이다. 환불 정책은 옛 문장 [0]·[1]·[2] 각 1과 "결제가 끝나" 3(660행 둘과 666행 하나)이고 "168" 은 0 이다. 사업자 정보와 내비게이션은 `</details>` 뒤라 어느 쪽에도 세지 않는다 | device_manual TC-open-to-unlock-028·064 가 열 두 URL(운영 도메인 `ko` 의 `/legal/refund`·`/legal/terms`)과 브라우저 찾기 검색어(다섯 문장, "결제가 끝나", "결제와 동시에", "168")를 PR 본문에 적고, 로컬 `next dev` 에서 두 경로를 열어 새 절·고친 조항이 보이는 화면 캡처와 검색어별 건수를 지금 판 본문과 「이전 판」 접힘 안으로 나눠 PR 에 붙인다. 운영 배포본 서명은 배포 순서 2 뒤와 5 뒤에 사람이 한다(테스트 계획 N절 6). <!-- style-exempt: task V 원문 인용 --> |
| V5 | 5 | device | 사람이 PR 마다 한다. PR 본문에 URL 두 개(운영 `https://crossfate.app/legal/refund`·`https://crossfate.app/legal/terms`. 한국어는 로캘 접두어가 없다)와 검색어를 적는다. 로컬 `corepack pnpm dev` 로 띄운 `http://localhost:3000/legal/refund`·`/legal/terms` 의 새 절·고친 조항 화면 캡처와 브라우저 찾기 건수를 붙인다. 무인 워커는 dev 서버를 못 띄워 PR 확인 표 `미확인` 으로 남긴다. 기록 경로는 `.planning/epics/open-to-unlock/measurements/YYYY-MM-DD-legal-pages-current-version.md` 다. 운영 배포본 서명(TC-open-to-unlock-028·064)은 배포 순서 2 뒤와 5 뒤 사람이 한다 | device_manual TC-open-to-unlock-028·064 가 열 두 URL(운영 도메인 `ko` 의 `/legal/refund`·`/legal/terms`)과 브라우저 찾기 검색어(다섯 문장, "결제가 끝나", "결제와 동시에", "168")를 PR 본문에 적고, 로컬 `next dev` 에서 두 경로를 열어 새 절·고친 조항이 보이는 화면 캡처와 검색어별 건수를 지금 판 본문과 「이전 판」 접힘 안으로 나눠 PR 에 붙인다. 운영 배포본 서명은 배포 순서 2 뒤와 5 뒤에 사람이 한다(테스트 계획 N절 6). <!-- style-exempt: task V 원문 인용 --> |
| V6 | 8 | static | 약관 배포 가지 P2' 시험이다. 마지막 batch 뒤 PR HEAD 에서 아래 순서로 한다. 세부 명령은 Notes 의 「P2' 명령 모양」에 둔다. (0) `git fetch origin`. (1) R 읽기: `.planning/epics/open-to-unlock/deploy-checklist.md` 「운영 배포 기록과 뿌리 R」(50~60행)을 읽는다. 운영 sha 를 남기는 자동 기록이 없어 워커가 읽을 수 없다. R 은 사람에게 받는다. 받기 전에는 임시 R 로 `git rev-parse origin/main` 을 쓰고 출처를 "임시, origin/main 끝, 운영 sha 확인 전" 으로 적는다. 첫 판 TASK-7 머지 커밋 같은 옛 커밋은 쓰지 않는다. (2) 별도 worktree `.worktrees/wt-open-to-unlock-TASK-7-p2` 를 R 에서 detached 로 만든다. (3) 그 worktree 에서 `git checkout <PR HEAD> -- <약관 파일 목록>` 뒤 커밋 하나를 만든다. 그 커밋이 P2' 다. 머지된 커밋을 cherry-pick 하지 않는다. (4) `git ls-tree -r --name-only <R> -- apps/web/messages` 가 빈 출력이면 사전 키 갈기(jq)는 해당 없음이라고 적는다. (5) `git merge-base --is-ancestor <R> HEAD` 종료 코드 0 과 `git diff --name-only <R> HEAD` 가 약관 파일 안에만 있음을 확인한다. (6) P2' 작업트리에서 CIC-0001 다섯 명령을 이 순서로 돌려 종료 코드를 적는다. (7) 약관 밖 모듈에 기대 깨지면 이 PR 에서 의존을 걷어 다시 돌린다. 못 걷으면 모듈·줄을 적어 blocked 로 둔다. 둘째 명령이 R 의 기존 약관 테스트 옛 기대값으로만 실패하면(예상: `legal.test.ts` 자리 표시 단언) 파일·줄·기대값을 적는다. 그 파일만 `--exclude` 에 더한 같은 명령이 0 임을 함께 적는다. 그 밖의 실패는 0건이다. (8) R sha 와 출처, P2' sha, 가져온 파일 목록, (5) 의 확인과 다섯 명령 결과를 PR 본문 끝에 적는다. 밀어 올리지 않고 어느 가지에도 머지하지 않는다. 같은 칸에 (가) `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 약관 파일·비인수 테스트·이 문서 안에만 있음도 적는다 | 약관 배포 가지(ADR-0003 2절, 7절 P2 단락)로 이 PR 을 낼 수 있는지 P2' 로 본다. (가) `git diff --name-only origin/epic/open-to-unlock...HEAD` 가 2절 「약관 파일」 과 그 파일을 시험하는 비인수 테스트 파일, 이 task 의 구현 문서 `.planning/epics/open-to-unlock/impl/TASK-7.md` 안에만 있다. (나) 뿌리 R 은 지금 운영에 선 main 커밋이다. TASK-8 체크리스트 (2) 가 정한 운영 배포 기록에서 읽고, 워커가 읽을 수 없으면 사람에게 받아 출처와 함께 적는다. 첫 판 TASK-7 머지 커밋이나 그 밖의 옛 커밋을 뿌리로 쓰지 않는다(ADR-0003 4절 G). 가져올 곳은 이 PR 의 HEAD(머지 뒤 E 가 될 약관 파일 상태)다. R 에서 딴 시험 가지에서 `git checkout <PR HEAD> -- <약관 파일 목록>` 으로 가져와 커밋 하나를 만든 것이 P2' 다. 머지된 커밋을 `git cherry-pick` 하지 않는다(ADR-0003 4절 H). `git ls-tree -r --name-only R -- apps/web/messages` 가 빈 출력이면 사전 키 갈기(jq)는 해당 없음이라고 적는다. (다) `git merge-base --is-ancestor R P2'` 가 종료 코드 0 이고 `git diff --name-only R P2'` 가 약관 파일 안에만 있다. P2' 를 체크아웃한 깨끗한 작업트리에서 CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)을 이 순서로 돌려 종료 코드를 적는다. 약관 파일이 R 에 없거나 다른 꼴인 약관 밖 모듈을 불러 깨지면 이 PR 에서 그 의존을 걷어 다시 돌리고, 걷을 수 없으면 그 모듈·줄을 PR 본문에 적어 blocked 로 둔다(ADR-0003 2절 「만든 뒤 빌드」). 두 번째 명령이 R 에 있는 기존 약관 테스트의 옛 기대값으로만 실패하면 그 테스트 파일·줄·기대값을 적고, 그 파일만 `--exclude` 에 더한 같은 명령이 종료 코드 0 임을 함께 적는다(상류 확인 요청 10 의 근거. 배포 방법을 정하는 것은 아니다). 그 밖의 실패는 0건이다. (라) R sha 와 그 출처, P2' sha, 가져온 파일 목록, (다) 의 확인과 다섯 명령 결과를 PR 본문 끝에 적는다. P2' 는 밀어 올리지 않고 어느 가지에도 머지하지 않는다. 운영 배포의 P2 는 사람이 배포 직전에 운영 커밋과 E 를 다시 읽어 TASK-8 체크리스트 (2) 대로 새로 만든다(배포 전 확인 (1) 은 그때 한다). <!-- style-exempt: task V 원문 인용 --> |
| V7 | 4, 5, 6, 7, 8 | static | (1) `rg -n "결제가 끝나\|결제와 동시에\|168\s*시간" apps/web/i18n/legal apps/web/components/open-step apps/web/components/PreviousVersions.tsx 'apps/web/app/[locale]/legal'` 출력의 줄마다 처리를 PR 본문 표에 적는다. 예상 줄은 `KR.ko.json` 37행(이용약관, 계약 내용 화면 안내라 때를 적지 않는 Hold)과 630행(환불 정책 거래번호 안내, Hold)과 이전 판 136·137·660·666행(지난 판 글이라 그대로)이다. `legal-clause-messages.ts` 30행 주석과 34~38행 상수(옛 문장 금지 목록, 시험용이라 그대로)도 나온다. 새로 쓰는 주석과 문서 글에 이 세 낱말을 넣지 않는다. 지금 판 본문 자리에서 고치지 않은 줄은 0 이다. 워커는 재귀 rg 가 hook 에 막히면 단일 파일 `Grep -n` 으로 같은 범위를 읽는다. (2) `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/open-to-unlock-TASK-0b-r3` 한 줄이 `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 를 이 순서로 돌린다. 마지막 줄은 `GATE_VERIFY_RESULT=green` 이다 | `rg -n "결제가 끝나\|결제와 동시에\|168\s*시간" apps/web/i18n/legal apps/web/components/open-step apps/web/components/PreviousVersions.tsx 'apps/web/app/[locale]/legal'` 출력의 줄마다 처리(고침, `previous` 안의 지난 판 글이라 그대로, 때를 적지 않는 Hold 문장)가 PR 본문에 있고 지금 판 본문 자리에서 고치지 않은 줄이 0 이다. `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 PR 에서 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). <!-- style-exempt: task V 원문 인용 --> |

## 5. 리스크·트레이드오프

- 리스크: 약관 파일이 R(운영 main)에 없는 약관 밖 모듈에 기대 P2 빌드가 깨진다.
  - 대응: 확인한 의존이 하나 있다. `OpenStepTermsSection.tsx` 의 `./ux-key`(열어보기 모듈)는 batch 2 에서 걷는다. `page.tsx` 는 `@/i18n/config`·`@/i18n/format`·`@/i18n/server`·`@/lib/legal`·`@/components/PreviousVersions` 를 쓴다. `refund-policy-page.tsx` 는 `@/i18n/client`·`@/i18n/config`·`@/i18n/messages` 를 쓴다. R 에 있는지는 R 을 읽어야 안다. V6 의 P2' 가 이를 본다. 깨지면 약관 밖 파일을 더하지 않고 멈춘다.
- 리스크: R 의 기존 `legal.test.ts` 가 `{refundClauseOpenTiming}` 같은 자리 표시를 허용하지 않아 P2 로컬 게이트가 깨진다.
  - 대응: 예상한 실패다. V6 가 파일·줄·기대값을 적고 `--exclude` 로 같은 명령이 0 임을 적는다. 자리 표시를 `{name}` 규약 밖의 표지로 바꿔 R 의 단언을 피하는 대안은 택하지 않았다. 사전 편집자가 두 규약을 헷갈린다. 판단은 상류 확인 요청 10 몫이다.
- 리스크: 사전과 새 절이 같은 구절을 두 곳에 갖는다(`refundWindowPhrase` 와 `clauseRefundWindow`). 한쪽만 고치면 어긋난다.
  - 대응: batch 5 테스트가 문장 2 에 `refundWindowPhrase` 값이 들어 있는지 본다.
- 리스크: 같은 문단의 Hold 문장이 새 기준과 맞서게 읽힌다(이용약관 37행 "결제가 끝나면 계약 내용 화면이 나옵니다"와 환불 정책 둘째 조항 둘째 문장).
  - 대응: UXDR-0004 Hold 이고 TC 패턴에 걸리지 않는다. PR 본문 V7 표에 Hold 로 적어 법무 판단 때 보이게 한다. 이 task 는 바꾸지 않는다.
- 리스크: 자리 표시가 풀리지 않고 화면에 `{refundClauseOpenTiming}` 로 새는 일이 생긴다(사전 칸 이름 오타 또는 `CLAUSE_ELEMENT` 에 없는 이름).
  - 대응: batch 4 와 batch 5 의 테스트가 `html` 에 `/\{\w*Clause\w*\}/` 가 없음을 단언한다.
- 리스크: 공용 심볼 fan-in. `getOpenStepLegalClauseMessages` 와 `OpenStepClauseSentence` 의 앱 코드 호출처는 이번에 더하는 `page.tsx` 하나다. 나머지는 acceptance 테스트와 `integration_test/acceptance/open-to-unlock/support/ux-copy.ts` 다. `PreviousVersions` 는 qmd 로 `page.tsx` 하나와 `previousVersions.test.ts` 하나를 확인했다(2026-10-21). `currentVersionBodyText` 는 acceptance TC-060·062·063 만 부른다. 시그니처와 export 이름은 바꾸지 않는다. 호출처가 5 이하라 batch 분할이 더 필요 없다.
  - 대응: graphify skip 사유는 이 worktree 에서 graphify MCP 가 막혀 있다는 것이다. 호출 엣지 대조군을 못 돌려서 caller 0 같은 근거는 쓰지 않았다.
- 리스크: batch 6~8 번역이 현지 법에 맞지 않거나 ADR-0004 와 어긋난다.
  - 대응: draft 판이라 화면에 나가지 않고 현지 검토 전이다. 미결 사안 3 으로 사람이 받아들이거나 뺀다. PR 본문에 줄별 전·후 대응표를 남긴다.
- 리스크: `currentVersionBodyText` 가 접힘을 못 떼서 지난 판 글 때문에 TC 가 거짓 실패한다. 반대로 빈 글을 내서 거짓 통과할 수도 있다.
  - 대응: TC-060·062·063 의 「도우미 확인 셋」 이 `PREVIOUS_VERSIONS_UX_KEY` 값 일치, 접힘 안 문장 제외와 root 무변경, 접힘 없는 조각 전체 반환을 먼저 단언한다.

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
| 1 | V1 일부 충족 · widget test/acceptance/open-to-unlock/terms-section.test.tsx (TC-027 통과: 문장 1 "단순 변심으로는", 문장 2 "다음 날을 1일로 세어 7일째"·"23:59:59", 절에 168시간 없음). TC-061 `legal-clause-sentence.test.tsx` 는 `OpenStepClauseSentence` 스텁 때문에 Key 요소 수 단언(71행)에서 red 이고 batch 2 몫이다. 다섯 칸 값 일치와 `getOpenStepLegalClauseMessages('ko'\|'xx')` 단언은 그 앞 단계라 통과 쪽에서 막히지 않았다. 게이트 `gate_verify.sh` green(install·test·typecheck·lint·build 5개) | skip: worktree 에서 graphify MCP 가 막혀 있다. `getOpenStepLegalClauseMessages` 시그니처·이름은 그대로(스텁 본문만 채움), `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 이름 그대로, 앱 코드 호출처는 아직 0(batch 4 에서 page.tsx 가 처음 부름). qmd 대신 단일 파일 확인 | 안 돌림 — 새 판정 로직이 없고 사전 값 채움과 같은 꼴(`terms-messages.ts`)의 읽기 모듈이다. 판별은 acceptance TC-027·061 의 UXDR 값 대조가 맡는다(옛 값 168시간 구절을 되돌리면 TC-027 이 red) | 테스트: 미작성 — 사전 읽기와 없는 로캘 ko 물러섬(null 빈값)은 acceptance 의 `getOpenStepLegalClauseMessages('xx')`·`getOpenStepTermsMessages('xx')` 단언이 소유한다(impl 3절 batch 1 검증 칸). 새 테스트 파일은 batch 포함 파일에도 없다<br>테스트 이름: 새로 쓰거나 고친 테스트 제목 0개, 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 충족 · widget test/acceptance/open-to-unlock/legal-clause-sentence.test.tsx (TC-061 통과: 여덟 렌더가 Key 하나와 그 칸 값 하나를 `span`·`p` 로 그림, 때 문장 셋이 "열어보기" 를 담음) + terms-section.test.tsx (TC-027 통과). `Grep` 으로 두 파일에 `./ux-key`·`@/server` import 0건 확인(주석 속 언급만 남음). 게이트 `gate_verify.sh` green(5개) | skip: worktree 에서 graphify MCP 가 막혀 있다. export 이름·props 시그니처(`OpenStepClauseSentenceProps`·`OpenStepLegalClauseElement`)는 스텁 그대로이고 본문만 채웠다. `OpenStepTermsSection` 은 import 한 줄을 파일 안 상수로 바꿨을 뿐 export 변경 없음. 앱 코드 호출처는 아직 0(batch 4 에서 page.tsx 가 처음 부름) | 안 돌림 — 분기가 `as === "p"` 하나인 표시 컴포넌트다. 판별은 acceptance TC-061 이 맡는다(`as` 분기를 지우면 `as=p` 렌더의 `P` 단언이 red) | 테스트: 미작성 — 렌더 분기(`span`/`p`)와 Key·칸 값은 acceptance TC-061 의 여덟 렌더가 소유한다(impl 3절 batch 2 검증 칸). 새 테스트 파일은 batch 포함 파일에도 없다<br>테스트 이름: 새로 쓰거나 고친 테스트 제목 0개, 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 충족 · widget test/acceptance/open-to-unlock/refund-policy-page.test.tsx (TC-060 통과: 도우미 확인 셋과 접힘 자리 확인). V3 는 batch 4 와 한 커밋에서 충족한다(아래 batch 4 행). batch 3 단독 게이트는 `legalPageRefundSection.test.ts:79` 단언 2건이 접힘 Key 때문에 red 였다. 그 파일이 batch 4 포함 파일이라 두 batch 를 한 커밋으로 합친 뒤 `gate_verify.sh` green(5개) | skip: worktree 에서 graphify MCP 가 막혀 있다. `PreviousVersions` props·`currentVersionBodyText` 시그니처·export 이름은 그대로(속성 추가와 본문 채움뿐). qmd 로 확인한 호출처는 `page.tsx` 와 `previousVersions.test.ts` 로 5 이하 | 안 돌림 — 새 케이스는 속성 두 개를 다는 마크업 추가고, 도우미 판별은 acceptance TC-060 의 도우미 확인 셋이 맡는다. 접힘에서 속성을 지우면 새 케이스가 red | 테스트: apps/web/lib/__tests__/previousVersions.test.ts ← V2 — 케이스 1개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 1 (접힘 Key 는 이전 판이 있어 접힘이 그려질 때만 달린다)<br>테스트 이름: 제목 1개 대조, 걸린 것 없음 (「이전 판이 있으면 접힘 컨테이너와 접힘 제목에 열어보기 Key 가 한 번씩 달린다」)<br>케이스 판단: 시나리오 1개 = 케이스 1개, V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 충족 · widget test/acceptance/open-to-unlock/terms-section.test.tsx (TC-027)와 legal-clause-sentence.test.tsx (TC-061) 통과. V2 충족 · widget test/acceptance/open-to-unlock/refund-policy-page.test.tsx (TC-060 + TC-062 통과). V3 충족 · widget refund-policy-page.test.tsx (TC-062)와 terms-page.test.tsx (TC-063) 통과. V4 일부 충족 · integration apps/web/lib/__tests__/legalPageRefundSection.test.ts (고친 문장 풀이와 Key 태그 단언)와 legal.test.ts (판 모양). 회귀 비교용 legalPageClauseSentences.test.ts 는 batch 5 몫이다. V7(2) 충족 · static `gate_verify.sh --base origin/feat/open-to-unlock-TASK-0b-r3` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5`. batch 3 변경과 한 커밋 | skip: worktree 에서 graphify MCP 가 막혀 있다. 바꾼 export 는 없다(`LegalPage` 기본 export 시그니처 그대로). 페이지가 새로 부르는 `getOpenStepLegalClauseMessages`·`OpenStepClauseSentence` 의 앱 코드 호출처는 이 페이지 하나다(batch 1·2 기록의 0 에서 1 이 됨) | 안 돌림 — 판별은 acceptance TC-062·063 이 맡는다(KR.ko.json 자리 표시나 페이지의 `renderParagraph` 를 되돌리면 TC-062·063 이 red) | 테스트: apps/web/lib/__tests__/legalPageRefundSection.test.ts ← V4 — 이번에 손댄 케이스 4개(고친 것 1·더한 것 1·쪼갠 것 2) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4 (손대지 않은 위치 확인 케이스 1개는 센 대상이 아니다)<br>테스트: apps/web/lib/__tests__/legal.test.ts ← V4 — 기존 케이스 1개의 기대값만 넓힘(새 케이스 0개)<br>테스트 이름: 제목 4개 대조 후 「환불 정책 화면은 기존 환불 조항을 원문 그대로 같은 순서로 그린다」의 「원문 그대로」가 거짓이 되어 「같은 순서로 그리고 고친 문장은 사전에서 풀어 넣는다」로 고침<br>케이스 판단: 시나리오 4개 = 케이스 4개 (옛 `it.each` 두 slug 를 이용약관·개인정보처리방침 두 케이스로 쪼갠 것은 두 화면의 Key 기대가 달라졌기 때문이다)<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V4 충족 · integration apps/web/lib/__tests__/legalPageClauseSentences.test.ts (조항 제목·문단 수 base 표 일치, 고친 문단 밖 글자 그대로, 고친 네 문단은 UXDR 문장 뒤 base 나머지 글자, 접힘 HTML 은 Key 속성 둘만 다름, privacy 조항 묶음 base 마크업과 일치). V5 integration 충족 · 같은 파일의 검색어별 건수 케이스(아래 표). V5 device(로컬 `next dev` 화면 캡처)는 `gate: 대기 — device .planning/epics/open-to-unlock/measurements/YYYY-MM-DD-legal-pages-current-version.md` · `satisfied: not-yet`(무인 워커는 dev 서버를 못 띄움). 게이트 `gate_verify.sh --base origin/feat/open-to-unlock-TASK-0b-r3` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5`. 단일 파일 `corepack pnpm test apps/web/lib/__tests__/legalPageClauseSentences.test.ts` 13건 통과. base 비교 방식: base(`origin/feat/open-to-unlock-TASK-0b-r3`, epic root 와 약관 파일 같음)의 조항 제목·문단 수를 테스트 안 `BEFORE` 표로 옮겼고, base 의 `PreviousVersions` 마크업과 조항 묶음 마크업을 테스트 안 함수로 옮겨 접힘·privacy 렌더와 글자 단위로 견준다. 고친 네 문단 밖의 문단 글자는 `legalDocs("ko")` 사전과 견준다. 사전의 base 대비 변경은 `git diff origin/feat/open-to-unlock-TASK-0b-r3 HEAD -- apps/web/i18n/legal/KR.ko.json` 이 문단 네 줄뿐임을 확인했다 | skip: 테스트 파일만 더했고 export 변경이 없다 | 돌림 — (1) `KR.ko.json` 이용약관 「유료 콘텐츠」 둘째 문단의 자리 표시를 옛 문장으로 되돌림: 「고친 네 문단은 …」과 「…옛 결제 기준 문장은 지금 판 본문에 0건이고…」 2건 red 확인 뒤 복구. (2) `PreviousVersions.tsx` 의 제목 Key 속성 하나를 지움: 「…접힘은 Key 속성 둘을 떼면 base 마크업과 …」 3건 red 확인 뒤 복구. 복구 뒤 `git status` 가 새 테스트 파일 하나만 보임 | 테스트: apps/web/lib/__tests__/legalPageClauseSentences.test.ts ← V4·V5 — 케이스 13개(`it.each` 한 행이 한 케이스) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 13 (페이지가 자리 표시를 풀어 그리는 화면 동작을 base 렌더와 견주는 회귀 확인이고 새 판정은 쓰지 않았다)<br>테스트 이름: 제목 13개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 13개 = 케이스 13개, 모두 V·결함 종류 대응 (세 페이지 `it.each` 행은 페이지마다 관측 결과가 다르다)<br>주석 문체: 직역·의인화·자리 0건 (「자리 표시」는 `{name}` 표지를 가리키는 이 저장소 용어라 추상 명사로 돌려쓴 것이 아니다) |
| 6 | V7 일부 충족 · static. 영어 draft 셋의 지금 판 본문에서 결제 완료 때를 열림·제공 시작·청약철회 제한 때로 적은 문장을 열어보기 기준으로 옮김: `MY.en.json` 8줄(63·65·135·136·314·319·326·327), `SG.en.json` 6줄(56·57·277·282·289·290), `PH.en.json` 0줄(필리핀 판은 유료 리포트를 팔지 않는다고 적어 해당 문장이 없음). 낱말 검색 `immediately\|as soon as\|serta-merta` 전·후: MY 결제 기준 8줄에서 0, SG 6줄에서 0. 그 밖의 "as soon as you enter" 류 줄(MY 239행, SG 203행)과 PH 198행은 결제 기준이 아니라 그대로 둔다. `previous` 키는 이 세 파일에 없다. 줄 번호는 편집 전후가 같다(한 줄 안 치환). 게이트 `gate_verify.sh --base origin/feat/open-to-unlock-TASK-0b-r3` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5`(batch 6~8을 한 번 돌림). V7(2) 충족 · static | skip: JSON 문구만 바꿨고 export 변경이 없다 | 안 돌림 — 번역 문구 교체라 판별할 로직이 없다. draft 판은 화면에 나가지 않는다 | 테스트: 미작성 — 새 판정이 없는 문구 교체다. 판 모양은 기존 `legal.test.ts` 「약관 판」 `it.each(EDITIONS…)`(62행)이 draft 판 파일을 읽어 지킨다(게이트 test 5개에 포함되어 통과)<br>테스트 이름: 새로 쓰거나 고친 테스트 제목 0개, 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V7 일부 충족 · static. 일본어·번체 draft 셋의 지금 판 본문에서 같은 뜻 문장을 열어보기 기준으로 옮김: `JP.ja.json` 7줄(53·62·304·309·316·394·403), `TW.zh-hant.json` 5줄(44·55·284·290·291), `HK.zh-hant.json` 5줄(44·53·273·278·284). 결제 즉시·결제 완료 때를 적은 줄이 JP 7, TW 5, HK 5에서 각 0으로 줄었다(그 언어의 즉시·결제 완료 뜻 낱말로 파일 하나씩 검색). 앱 안 `open-step.json` 에 ko 만 있어 그 언어의 열어보기 버튼 문구가 없다. 단추 이름은 각 언어에서 "리포트 열기" 뜻의 낱말로 정했다(현지 검토 때 고친다). `previous` 키는 이 파일에 없다. 게이트는 batch 6 행과 같은 한 번의 실행에서 green. V7(2) 충족 · static | skip: JSON 문구만 바꿨고 export 변경이 없다 | 안 돌림 — 번역 문구 교체 | 테스트: 미작성 — 새 판정이 없는 문구 교체다. 판 모양은 `legal.test.ts` 「약관 판」 `it.each(EDITIONS…)`(62행)이 지킨다<br>테스트 이름: 새로 쓰거나 고친 테스트 제목 0개, 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 8 | V7 일부 충족 · static. 태국어·베트남어·인도네시아어·아랍어 draft 다섯의 지금 판 본문에서 같은 뜻 문장을 열어보기 기준으로 옮김: `TH.th.json` 2줄(60·299), `VN.vi.json` 0줄(베트남 판은 유료 상품이 없다고 적어 해당 문장이 없음), `ID.id.json` 6줄(66·67·291·296·303·304), `AE.ar.json` 6줄(72·73·323·328·336·342), `EG.ar.json` 5줄(72·73·323·328·336). 결제 즉시·결제 완료 때를 적은 줄이 TH 2, ID 6, AE 6, EG 5에서 각 0으로 줄었다(파일 하나씩 단일 파일 검색). TH 7일 해지권(68·298·324줄)과 EG 14일 환불권(340줄)은 현지법이 정한 별도 권리라 열어보기와 무관한 Hold 로 그대로 둔다. 단추 이름은 각 언어에서 "리포트 열기" 뜻의 낱말로 정했다(현지 검토 때 고친다). `previous` 키는 이 파일에 없다. 게이트 `gate_verify.sh --base origin/feat/open-to-unlock-TASK-0b-r3` 마지막 줄 `GATE_VERIFY_RESULT=green checks=5`. V6 P2' 는 이 위임 범위가 아니라 메인이 돌린다. V7(2) 충족 · static | skip: JSON 문구만 바꿨고 export 변경이 없다 | 안 돌림 — 번역 문구 교체 | 테스트: 미작성 — 새 판정이 없는 문구 교체다. 판 모양은 `legal.test.ts` 「약관 판」 `it.each(EDITIONS…)`(62행)이 지킨다<br>테스트 이름: 새로 쓰거나 고친 테스트 제목 0개, 걸린 것 없음<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |

batch 5 검색어별 건수(`ko` 렌더. 지금 판 본문은 `<details` 앞, 접힘은 `<details…</details>`. 앞 다섯 열은 옛 문장 [0]~[4], 이어서 "결제가 끝나"·"결제와 동시에"·"168"). 이 표를 PR 본문에 옮긴다.

| 페이지 | 구간 | 옛 문장 [0] | [1] | [2] | [3] | [4] | "결제가 끝나" | "결제와 동시에" | "168" |
|---|---|---|---|---|---|---|---|---|---|
| refund | 지금 판 본문 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| refund | 이전 판 접힘 | 1 | 1 | 1 | 0 | 0 | 3 | 0 | 0 |
| terms | 지금 판 본문 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| terms | 이전 판 접힘 | 0 | 0 | 0 | 1 | 1 | 1 | 1 | 0 |

지금 판 본문 "결제가 끝나" 1건은 이용약관 37행(계약 내용 화면 안내)과 환불 정책 630행(거래번호 안내)이고 둘 다 때를 적지 않는 Hold 문장이다.

batch 3·4 합침 메모: 한 커밋으로 합쳤다. 사유는 batch 3 단독으로는 기존 테스트 `legalPageRefundSection.test.ts:79` 가 red 라서다. 접힘에 Key 가 달리면 이용약관·개인정보처리방침 화면에도 `ux.open_to_unlock.03` 이 생긴다. 그 단언을 고치는 파일이 batch 4 포함 파일이다.

기존 테스트 기대값 변경 줄(PR 본문 V4 표로 옮긴다):

| 파일:줄 | 옛 기대 | 새 기대 | 근거 |
|---|---|---|---|
| `legalPageRefundSection.test.ts:54` | 화면에 "결제가 끝나면 디지털 콘텐츠 제공이 시작된 것으로 봅니다." 가 있다 | 지금 판 본문(`<details` 앞)에 "결제가 끝나는 즉시 열립니다" 가 없고 고친 문장 조각이 순서대로 나온다 | UXDR-0004 2절 (「리포트가 열리는 때」 고친 문장). 옛 문장은 이전 판 접힘 안에만 남는다 |
| `legalPageRefundSection.test.ts:55-58` | 환불 정책 문단 원문이 그대로 순서대로 나온다 | 자리 표시 문단은 사전 문장으로 풀어 조각 단위로 순서대로 나온다 | UXDR-0004 2절과 impl 지금 판정할 것 2번 (자리 표시 규약) |
| `legalPageRefundSection.test.ts:79` | 이용약관·개인정보처리방침에 `ux.open_to_unlock.03` 이 없다 | 이용약관은 고친 문장 Key 둘(`terms_clause_content_kind`·`terms_clause_withdrawal_limit`)만 있고 개인정보처리방침은 고친 문장 Key 가 0이다. 접힘 Key 둘은 두 화면 모두 센 대상이 아니다 | UX-open-to-unlock-03 4절 (고친 문장 Key 와 「이전 판」 접힘 Key) |
| `legal.test.ts:62-64` | 모든 판의 지금 판·이전 판 본문 자리 표시는 `email`·`prices` 뿐이다 | 지금 판은 거기에 고친 문장 자리 표시 넷을 더 허용하고 이전 판은 `email`·`prices` 그대로 | UXDR-0004 2절 (고친 문장 자리 표시) |

## N. Notes

**구현 메모(워커용 뼈대).** 코드 그대로가 아니라 모양을 맞추기 위한 것이다. 주석은 한국어로 쓴다. 새 주석과 문서 글에 "결제가 끝나"·"결제와 동시에"·"168시간" 을 넣지 않는다(V7 이 줄을 센다). 지난 시도 r2 의 파일은 `git show origin/feat/open-to-unlock-TASK-7-r2:<경로>` 로 읽을 수 있다.

- Batch 1 `legal-clause-messages.ts`: 머리 주석의 "스텁" 문장을 고친다. `import legalDictionary from "@/i18n/legal/open-step-legal.json"` 로 읽는다. `OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 는 `legalDictionary.ko` 다. `DICTIONARY` 는 같은 객체를 `Readonly<Record<string, OpenStepLegalClauseMessages>>` 로 좁힌 값이다. `getOpenStepLegalClauseMessages(locale)` 는 `Object.hasOwn(DICTIONARY, locale) ? DICTIONARY[locale] : undefined` 를 `?? OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO` 로 받는다(`terms-messages.ts` 와 같은 꼴). 첫 줄 `eslint-disable` 는 인자를 쓰게 되면 지운다. `OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO` 는 건드리지 않는다. 열어보기 모듈(`./ux-key`·`./messages`)을 import 하지 않는다.
- Batch 2 `OpenStepClauseSentence.tsx`: 파일 안 상수로 `UX_KEY_ATTR = "data-ux-key"`, `UX_KEY_PREFIX = "ux.open_to_unlock.03."`, element 별 칸 이름 표 `SENTENCE_FIELD`, 이웃 문단 클래스 `PARAGRAPH_CLASS` 를 둔다. `as === "p"` 면 `<p className={PARAGRAPH_CLASS} {...keyAttr}>` 를 그리고 아니면 `<span {...keyAttr}>` 를 그린다. 첫 줄 `eslint-disable` 와 "스텁이라" 설명을 지운다. `OpenStepTermsSection.tsx` 는 `import { UX_KEY_ATTR } from "./ux-key"` 를 지우고 `const UX_KEY_ATTR = "data-ux-key"` 를 파일 안에 둔다. 머리 주석에 "약관 배포 가지에 실리는 파일이라 열어보기 모듈을 가져오지 않는다" 를 한 줄 적는다.
- Batch 3 `PreviousVersions.tsx`: `<details data-ux-key="ux.open_to_unlock.03.previous_versions" className=…>` 와 `<summary data-ux-key="ux.open_to_unlock.03.previous_versions_label" className=…>` 로 단다. 리터럴로 두고 한 줄 주석으로 `refund-policy-page.tsx` 의 `PREVIOUS_VERSIONS_UX_KEY` 와 값이 같다고 적는다. `refund-policy-page.tsx` 의 `currentVersionBodyText` 는 `const clone = root.cloneNode(true) as ParentNode` 로 복제한다. 이어서 `clone.querySelectorAll(`[data-ux-key="${PREVIOUS_VERSIONS_UX_KEY}"]`).forEach((el) => el.remove())` 로 접힘을 떼고 `clone.textContent ?? ""` 를 돌려준다. `ParentNode` 에는 `cloneNode` 타입이 없으므로 `Node` 로 단언한다. 스텁의 `eslint-disable-next-line` 줄과 설명을 지운다. `previousVersions.test.ts` 새 케이스는 `render("terms")` HTML 에서 `ux.open_to_unlock.03.previous_versions` 가 `<details` 태그에 한 번, `.previous_versions_label` 이 `<summary` 태그에 한 번 있음을 단언한다.
- Batch 4 `page.tsx`: r2 의 `renderParagraph` 를 가져온다(`CLAUSE_ELEMENT` 표와 `CLAUSE_PLACEHOLDER` 정규식을 쓰고 문단 전체면 `as="p"`, 일부면 `p` 안 `span`). `getOpenStepLegalClauseMessages(locale)` 를 한 번 부르고 `doc.sections.map` 안에서 `s.paragraphs.map((p) => renderParagraph(p, clauseMessages))` 로 바꾼다. 클래스는 기존 문단과 같은 문자열을 상수로 뽑는다. `legal.test.ts` 는 r2 diff 의 `FILLED_HOLES`·`CLAUSE_HOLES` 와 지금 판/이전 판 분리 순회를 그대로 쓴다. `legalPageRefundSection.test.ts` 는 r2 diff 대로 `paragraphPieces` 로 자리 표시를 풀어 순서를 단언하고 54행 옛 문장 기대를 지운다. 79행 기대는 이용약관 Key 가 `terms_clause_content_kind`·`terms_clause_withdrawal_limit` 둘뿐임을 단언하는 케이스로 바꾸고 `privacy` 는 `ux.open_to_unlock.03` 없음 단언으로 둔다. 환불 정책 Key 태그(`refund_clause_open_timing` 은 `p`, `refund_clause_withdrawal_limit` 은 `span`) 단언을 더한다.
- Batch 5 `legalPageClauseSentences.test.ts`: 머리에 `// @vitest-environment node` 와 `vi.mock("next/headers", () => ({ headers: async () => new Headers() }))` 를 둔다. 케이스는 다섯이다. (1) 세 slug 의 조항 제목과 조항별 문단 수가 `BEFORE` 표(r2 파일의 표를 그대로 쓴다. base 의 `KR.ko.json` 에서 옮긴 값)와 같다. (2) 자리 표시 없는 문단은 사전 글자 그대로다. (3) 고친 네 문단이 UXDR 문장 뒤에 원래 글자를 잇는다(환불 정책 둘째 조항은 판정 요약 3번의 모양). (4) 접힘 `<details…</details>` 에서 `data-ux-key` 속성 둘을 떼면 테스트 안에 옮겨 적은 옛 `PreviousVersions` 마크업(`legalDocs("ko")` 의 `previous` 로 만든 것)과 같고 접힘 안에 `{`·`}` 가 없다. (5) 검색어별 건수 표(V5)와 `clauseRefundWindow` 가 `refundWindowPhrase` 를 담는지 본다. 인수 시험 지원 모듈을 import 하지 않는다. 문장 값은 파일 안 상수로 옮겨 적고 값을 고치면 두 곳을 함께 고친다는 주석을 둔다.
- Batch 6~8: 파일마다 `refund`·`terms` 문서 객체의 `description`·`intro`·`sections[*].paragraphs` 를 읽는다. 제공 시작·열림·단순 변심 환불 불가를 결제 완료 때로 적은 문장만 "열어보기를 눌러야 열린다. 누르는 때 제공이 시작된다. 연 뒤에는 단순 변심으로는 청약철회가 제한된다" 는 뜻으로 옮긴다. 앱 안 `ui.json` 에 그 언어의 열어보기 버튼 문구가 있으면 그 낱말을 쓴다. 문장 구조와 그 밖의 문장은 건드리지 않는다. `previous` 는 건드리지 않는다. 자리 표시 `{email}`·`{prices}` 는 그대로 둔다.

**PR 본문에 적을 것(확정 목록).**

1. 약관 파일 목록(TASK-8 이 체크리스트 (2) 로 옮긴다). 이 PR 이 바꾼 것과 바꾸지 않았으나 목록에 드는 것이다.
   - `apps/web/app/[locale]/legal/[slug]/page.tsx`
   - `apps/web/components/PreviousVersions.tsx`
   - `apps/web/components/open-step/` 아래 `refund-policy-page.tsx`·`legal-clause-messages.ts`·`OpenStepClauseSentence.tsx`·`terms-messages.ts`(코드 변경 없음)·`OpenStepTermsSection.tsx`
   - `apps/web/i18n/legal/*.json`(`open-step-legal.json` 신규, `open-step-terms.json`, `KR.ko.json`, batch 6~8 로 바뀐 draft 판)
   - `apps/web/lib/legal.ts` 는 이 PR 이 바꾸지 않아 목록에서 뺀다. 테스트 파일은 목록에 들지 않는다.
2. 문장 자리를 고른 방법(지금 판정할 것 2번) 한 단락.
3. V4 기대값 변경 줄 표(근거 줄 포함), V5 URL·검색어·건수·캡처 칸(캡처는 `미확인`), V7 줄별 처리 표, V6 끝 절(R 와 출처, P2' sha, 가져온 파일 목록, 확인과 다섯 명령 결과, 깨진 테스트 파일·줄·기대값).
4. 미결 사안 표 다섯 행을 요약 없이 옮긴다(`판정 요약` 규칙). 세는 행이 1 이상이므로 PR 은 draft 로 보낸다.
5. 약관 적용일 공지 규칙(payment-launch TASK-5)은 이 task 밖이라고 한 줄 알린다.

**커밋 메시지 제안(한국어. 끝에 시스템이 정한 공저자 줄을 붙인다).**

1. `약관 고친 문장 사전과 새 절 문장 1·2 를 UXDR 문구로 채움`
2. `고친 문장 표시 컴포넌트를 채우고 새 절이 열어보기 모듈에 기대지 않게 함`
3. `이전 판 접힘에 Key 를 달고 지금 판 본문 시험 도우미 몸체를 채움`
4. `약관 페이지가 지금 판 고친 문장 자리를 풀어 그리고 기존 테스트 기대값을 맞춤`
5. `약관 페이지 문단·접힘 회귀와 검색어별 건수를 확인하는 테스트를 더함`
6. `영어 draft 약관의 결제 기준 문장을 열어보기 기준으로 옮김`
7. `일본어·번체 draft 약관의 결제 기준 문장을 열어보기 기준으로 옮김`
8. `태국어·베트남어·인도네시아어·아랍어 draft 약관의 결제 기준 문장을 열어보기 기준으로 옮김`

**V6 가져올 파일 목록 후보(워커가 PR 에서 확정).** 아래는 후보다.

```text
git -C <p2> checkout <PR HEAD> -- 'apps/web/app/[locale]/legal/[slug]/page.tsx' \
  apps/web/components/PreviousVersions.tsx \
  apps/web/components/open-step/refund-policy-page.tsx \
  apps/web/components/open-step/legal-clause-messages.ts \
  apps/web/components/open-step/OpenStepClauseSentence.tsx \
  apps/web/components/open-step/terms-messages.ts \
  apps/web/components/open-step/OpenStepTermsSection.tsx \
  apps/web/i18n/legal
```

대괄호 경로가 pathspec 글롭으로 읽혀 안 잡히면 `:(literal)apps/web/app/[locale]/legal/[slug]/page.tsx` 로 바꾼다. R 에 없는 파일(`open-step-terms.json` 등)은 새로 생긴다. `git diff --name-only <R> HEAD` 에 약관 밖 파일이 나오면 멈춘다.

**P2' 명령 모양.** 매 Bash 호출은 이 작업트리 cwd 에서 시작하고 `cd` 를 다른 명령과 잇지 않는다. 그래서 `git -C`·`corepack pnpm -C` 로 P2' 경로를 준다.

```text
git fetch origin
git rev-parse origin/main                       # 사람이 R 을 주기 전 임시 R
git worktree add --detach /Users/green5940/Source/.sdlc/crossfate/.worktrees/wt-open-to-unlock-TASK-7-p2 <R>
git -C <p2> checkout <PR HEAD> -- <약관 파일 목록>
git -C <p2> commit -m "<약관 파일 경로 가져오기 시험 커밋>"
git -C <p2> merge-base --is-ancestor <R> HEAD ; git -C <p2> diff --name-only <R> HEAD
corepack pnpm -C <p2> install --frozen-lockfile --prefer-offline
corepack pnpm -C <p2> test --exclude '**/acceptance/**'
corepack pnpm -C <p2> typecheck
corepack pnpm -C <p2> --filter @crossfate/web lint
corepack pnpm -C <p2> build
```

P2' 작업트리는 PR 본문에 sha 를 적은 뒤에도 사람이 볼 수 있게 남겨 둔다. 지울지는 사람이 정한다.

**게이트 매핑 검사.** `python3 ~/.ai-config/scripts/verify_gate_mapping.py open-to-unlock TASK-7` 을 이 문서를 쓴 세션에서 돌리지 못했다. 이 환경이 Bash 로 python 실행을 허용하지 않았다(2026-10-21). 판정을 안 한 것이라 통과로 세지 않는다. 손으로 확인한 내용은 이렇다. V1~V7 이 모두 4절 표에 있다. 게이트 칸 값은 widget·integration·static·device 뿐이다. device 행(V5)에 측정 절차와 `measurements/` 기록 경로가 있다. 이전 판에서는 task V 줄이 `V1 [widget]:` 꼴이라 이 스크립트가 `GATE_MAPPING=skipped` 로 끝났다. 오케스트레이터가 스크립트를 돌려 마지막 줄을 여기에 덧붙인다.
