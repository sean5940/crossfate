<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-29
last-reviewed: 2026-10-29
status: draft
epic-key: seo-geo-aeo
task-id: TASK-8
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
  - .planning/epics/seo-geo-aeo/tasks/TASK-8.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-8 측정 주 계산·운영 기록 검사기와 운영자 CLI 셋을 두고 배포 A·B 와 측정·판정 절차를 배포 체크리스트와 기록 양식으로 적는다

## 판정 요약

- 만드는 것: TASK-0a 스텁의 몸체를 채운다. (1) `measurement.ts` 의 주 계산·평균·판정 함수(UTC 산술만). (2) `records.ts` 의 마크다운 표 파서와 `checkSeoRecords` 규칙. (3) 운영자 CLI 셋(`seo-records-check`·`seo-crawler-check`·`seo-english-smoke`). (4) `ops-log.md`·`metrics.md` 빈 양식과 `deploy-checklist.md`. 실제 배포·측정·판정은 만들지 않는다(사람 몫).
- 지금 판정할 것(무인 모드라 가장 관습적인 쪽으로 정했다. 뒤집으려면 이 줄을 고친다):
  1. `Judgment` 는 `"성공" | "성공 아님"` 으로 고친다. 스텁의 `"실패"` 는 TASK-0a 의 추정이었고 인수 테스트가 반대로 단언한다(`records-baseline.test.ts:145-146` judge(3.75, 3.75) = "성공 아님", `records-judged.test.ts:121` 「마」가 `"실패"` 를 위반으로 본다). 출처: 스텁 `measurement.ts:28`.
  2. `earliestIndexingDeploy` 는 `(indexingOffDate: IsoDate): IsoDate` 로 바꾼다(기준 넷째 주 다음 월요일 = `baselineWeeks(d)[3]` + 7일). 스텁은 `DeployRow[]` 를 받아 `DeployRow | null` 을 냈지만 TC-035 가 날짜 하나를 넘겨 `"2026-12-07"` 을 기대한다(`records-baseline.test.ts:118`). 스텁은 TASK-0a 가 ADR 에 원문이 없어 추정한 꼴이라 테스트 쪽 시그니처를 따른다. `measurement.ts` 의 `DeployRow` import 가 없어지고 `records.ts` → `measurement.ts` 단방향이 된다.
  3. 날짜는 모두 `YYYY-MM-DD` 문자열이고 계산은 `Date.UTC` 와 `getUTC*` 로만 한다. 배포 날짜는 `finished_at` 의 앞 10자이며 `+09:00` 오프셋이 아니면 문제로 낸다(KST 날짜 문자열 규칙, 스텁 머리 주석).
  4. 기록 양식의 나머지 열(ADR-0011 6절 원문을 못 읽음): 절 제목은 한국어 이름 그대로 `## <이름>`, 열은 타입 칸 이름의 snake_case. `phase` 는 절을 나누지 않고 표 열로 둔다. `미리보기` 절은 `SeoRecords` 에 대응 칸이 없어 파서가 읽지 않고 열은 `item | result | checked_on`. 불리언 칸은 `예`/`아니오`, 해당 없는 칸은 `-`.
  5. 검사기 규칙은 인수 테스트가 고정한 것만 구현한다(4-1 규칙표). 테스트 때문에 비대칭인 곳 둘: (a) 틀린 질문이 배포 뒤 단계에서 AC-027 과 AC-028 을 둘 다 낸다(TC-037 「나」는 027, TC-038 「마」는 028 을 기대). (b) 판정 행 `after_average` 는 AC-035 가 아니라 AC-028 로 주 평균 표와 견준다(TC-041 대조군이 `after_average` 를 그대로 둔 채 AC-035 0건이어야 함).
  6. 앞단 설정·크롤러 확인·robots 대조·영어 확인은 "행이 있어야 한다" 규칙 없이 열 꼴만 본다. `RECORDS_OK` 가 이 칸을 비운 채 judged 문제 0건이어야 한다(`fixtures/records.ts:142-150`).
  7. `RecordProblem.line` 은 항상 `null`(`SeoRecords` 에 줄 번호 칸이 없음). CLI 는 `<AC> <파일>: <문장>` 한 줄로 낸다.
  8. 단위 시험 4개(`server/seo-ops/__tests__/` 아래 셋, `scripts/ops/__tests__/seo-node-entry.test.ts`)를 더한다. 날짜 경계·판정 비교·열 파싱을 새로 쓰는 batch 라 시험이 붙어야 한다. task 2절·V5 경로 밖이며 TASK-9 가 같은 사안을 승인받았다(`impl/TASK-9.md` 「오케스트레이터 후속 2」). 별도 도우미 파일은 만들지 않고 `records.ts` 안에 둔다. 필요하다 판단되면 범위 밖이라 멈추고 보고한다.
  9. `seo-english-smoke.ts` 의 `englishSmokeTargets` 는 `Promise<readonly {...}[]>` 를 돌려준다(원문은 동기 반환). 이유는 5절 「Node 실행 조사」: `listPublicPages` 계보가 Node 직접 실행에서 읽히지 않아 정적 import 를 두면 `--help` 도 죽는다. 인수 테스트 062 는 `attempt(() => englishSmokeTargets())` 로 await 해서 받기 때문에 통과한다(`english-smoke-targets.test.ts:37,73`). 원문과 다르게 가는 결정이므로 여기에 올린다.
  10. `seo-crawler-check` 의 AI user-agent 여섯은 `GPTBot`·`OAI-SearchBot`·`ChatGPT-User`·`ClaudeBot`·`PerplexityBot`·`CCBot` 로 정한다(인수 테스트 상수 `ROBOTS_UAS` 의 `*`·`Googlebot`·`Yeti`·`Google-Extended`(요청 헤더가 아니라 robots 토큰)를 뺀 것). robots.txt 바이트 대조는 `--origin` 의 `/robots.txt` 본문과 `--compare-origin`(`cf:preview` 주소)의 `/robots.txt` 본문을 바이트로 견주는 것으로 읽는다. ADR 원문이 다르면 batch 4 에서 맞춘다.
- 남은 위험:
  - V4 는 `device` 서명 준비이며 서명은 배포 A·B 와 12주가 지나야 가능하다(task 3절). 이 task 는 체크리스트·양식·CLI 까지만 한다.
  - TC-062 가 영어 해설 글 경로를 기대하는데 등록표의 해설 글 갈래는 `isIndexingReleased()`(TASK-7 몫, 지금 스텁 `false`)가 켜져야 나온다. 미결 사안 3.
  - 이 워커는 Bash 로 Node 를 돌려 보지 못했다(권한 거부). Node 실행 조사는 import 그래프 정적 판독이며 batch 4 시작 때 실제 실행으로 확정한다.
  - `verify_gate_mapping.py` 가 task 의 `V1 [integration]:` 꼴을 못 읽어 `skipped` 를 내면 4-2 표의 V1~V5 커버와 게이트 값을 손으로 확인했다(TASK-9 와 같은 사례).

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| ADR-0011 6절 나머지 기록 표 열 원문(배포·검색 도구·앞단 설정·크롤러 확인·robots 대조·미리보기 / 주별 값·주 평균·AI 인용·이어짐·판정)을 이 워커가 못 읽음. V4 는 표 머리 행이 "ADR 6절과 글자까지 같다" 를 요구 | 오케스트레이터(Product ADR 접근) | 닫힘(2026-10-29): 원문 6절과 대조했다. 어긋난 곳은 「미리보기」 열 하나였고 고쳤다. 「오케스트레이터 후속 2」 참고 |
| ADR-0011 2절 「배포 순서」 0~7·「롤백」·「기록 검사」·「주 평균 검사」 본문과 환경값 표 원문을 못 읽음. 단계 이름은 task 1절(배포 A → 소유 확인 → 기준값 4주 → 배포 B → 영어 운영 확인·사이트맵 제출·앞단 설정 확인 → 9~12주 측정 → 판정)에서만 도출 가능 | 오케스트레이터 | 닫힘(2026-10-29): 2절 원문 0~7·롤백과 대조해 체크리스트 단계 번호를 원문대로 다시 짰다. 「오케스트레이터 후속 2」 참고 |
| TC-062 의 영어 해설 글 대상이 `isIndexingReleased()` 에 달림. 이 함수는 인자 없는 시그니처(스텁)이고 `listPublicPages(env)` 의 `env` 로 표지를 켤 길이 없을 수 있음. TASK-7 은 이 task 의 deps 에 없음 | 오케스트레이터(TASK-7 순서) | TASK-7 이 `isIndexingReleased` 를 env 인자로 받게 하거나 TC-062 를 TASK-7 뒤로 미룬다. 받는다면 `englishSmokeTargets` 가 `SEO_INDEXING_ENV: "1"` 을 env 에 넣는다(batch 4) |
| `seo-english-smoke`·`seo-crawler-check` 의 실제(비 `--help`) 실행이 Node 직접 실행으로 가능한지. 등록표 계보(`@/` 별칭·확장자 없는 상대 import·`@crossfate/narrate`)가 Node 로 안 읽히면 운영자가 배포 순서 5 를 돌릴 길이 막힘 | 사람(실행 방식) | batch 4 시작 때 `node apps/web/scripts/ops/seo-english-smoke.ts --origin <주소>` 를 실제로 돌려 확정. 안 읽히면 별도 task(서버 모듈 상대 경로화) 또는 운영자 실행 방식(예: vitest 경유 스크립트) 결정이 필요하다 |

## 1. 가정·전제

- A1: 기록 검사기 단계 뜻. `baseline` = 배포 A 와 소유 확인, 기준값 4주(주별 값·주 평균·AI 인용)를 적은 뒤 배포 B 전. `deployed` = 배포 B 와 배포 뒤 9~12주째 기록(주별 값·평균·AI 인용·영어 유입·사이트맵 제출)까지. `judged` = 판정·이어짐·영어 판정까지. 픽스처 `RECORDS_BASELINE` 이 배포 B 행을 이미 담고 있어 baseline 단계에서 B 의 날짜 규칙(B ≥ 기준 넷째 주 다음 월요일)도 본다. B 행이 없으면 그 규칙만 건너뛴다.
- A2: 기준 주 시작은 이름이 `A` 인 배포의 날짜(`finished_at` 앞 10자)에서 `baselineWeeks` 로 구한다. 배포 뒤 주는 `indexing` 이 `on` 인 배포 가운데 가장 이른 것의 날짜에서 `afterWeeks` 로 구한다. 영어 유입 주는 `locales` 쉼표 목록에 `en` 이 든 배포 가운데 `finished_at` 이 가장 이른 것에서 구한다(인수 테스트 063 「아」: `locales_change` 11-20 이 B 12-09 보다 이르면 `2027-01-18` 이 기대 첫 주). 배포 A 행이 없으면 그 사실만 AC-026 문제로 내고 기준 주 규칙은 건너뛴다.
- A3: 날짜 계산 정의(인수 테스트 035 의 손계산이 정본). `measurementWeekStart(d)` = d 이하의 월요일. `baselineWeeks(d)` = d 이상의 첫 월요일부터 7일 간격 네 개. `afterWeeks(d)` = `measurementWeekStart(d)` + 63일부터 7일 간격 네 개(9~12주째). `earliestIndexingDeploy(d)` = `baselineWeeks(d)[3]` + 7일. `weeklyAverage(values)` = 합 / 개수(빈 배열 0). `judge(b, a)` = `a > b` 면 `"성공"` 아니면 `"성공 아님"`. `judgeEnglish(a)` = `a > 0` 이면 `"성공"`. 손계산 대조: 11-04(수) → 기준 11-09·16·23·30, 다음 월요일 12-07. 12-09 → 12-07 + 63 = 2027-02-08. 10-14 → 10-12 + 63 = 12-14 이고 2027-01-03(일) → 12-28.
- A4: 비교는 `Math.abs(차) < 1e-9` 로 한다. 평균은 정수 4개의 합 / 4 라서 소수 둘째 자리 안에서 정확하다. 3.755 같은 값은 어긋남으로 낸다.
- A5: 파서 규칙. `|` 로 시작하는 줄만 표로 읽고 구분선은 건너뛴다. `## <이름>` 아래 첫 표가 그 절의 표이고 `query-research.md` 는 제목이 없어 파일 첫 표를 읽는다. 칸은 열 순서가 아니라 머리 행 이름으로 찾고 없는 열은 빈 문자열이다. 숫자 칸을 못 읽으면 `NaN`(검사기가 문제로 냄, 파서는 던지지 않음). `-` 는 상태·불리언·개수 칸에서 `null`, 문자열 칸에서는 빈 문자열.
- A6: Node 직접 실행 방침. `records.ts` 는 `./measurement.ts` 처럼 `.ts` 를 붙이고 타입은 `import type` 으로 가져온다. 근거: `apps/web/tsconfig.json` 에 `allowImportingTsExtensions: true`·`noEmit: true` 가 있고 서버 모듈이 `.ts` 를 붙여 부르는 선례가 있다(`server/metrics/unopened-rate.ts:11-12`, `scripts/ops/ops-cli.ts:18-19`). `server/seo-ops/` 는 `app/` 이 import 하지 않아 Next 번들러에 닿지 않고 vitest 도 확장자 붙은 경로를 푼다.
- A7: CLI 인자는 `node:util` 의 `parseArgs`(strict)로 직접 읽는다(`parseOpsArgs` 는 `--local/--remote` 를 강제해 못 씀). `runAsEntry`·`OpsResult` 는 `ops-cli.ts` 에서 가져온다. 세 CLI 는 `export function main(argv)` 를 둔다.
- A8: `seo-records-check` 의 `firstCommitOf` 는 git 으로 채운다. 해설 글이 `apps/web/content/guides/articles.<lang>.ts` 한 파일에 모여 있어 `git log --reverse -S 'slug: "<slug>"' --date=format-local:%Y-%m-%d --format=%cd -- <그 파일>` 의 첫 줄을 쓴다(`TZ=Asia/Seoul`, `execFileSync` 인자 배열, 셸 없음). 값이 안 나오면 `null` 이라 그 규칙만 건너뛴다. 추정이라 batch 4 에서 실제 20편으로 한 번 돌려 본다.
- A9: 이 task 는 새 화면·뷰가 없다(UI 명세 표 불필요).

## 2. 영향 파일

실재를 Read 로 확인한 기존 파일과, 상위 디렉터리 실재를 확인한 신규 파일이다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/seo-ops/measurement.ts` | 수정 | 스텁 몸체 일곱을 채움. `Judgment` 값 고침, `earliestIndexingDeploy` 시그니처 고침, `DeployRow` import 제거 | read |
| `apps/web/server/seo-ops/records.ts` | 수정 | `parseQueryResearch`·`parseSeoRecords`·`METRIC_ROWS`·`checkSeoRecords` 몸체. `measurement.ts` 값 import | read |
| `apps/web/scripts/ops/seo-records-check.ts` | 수정 | 스텁(종료 코드 1)을 `--stage`·`--dir` CLI 로 | read |
| `apps/web/scripts/ops/seo-crawler-check.ts` | 수정 | 스텁을 6 AI user-agent × 페이지와 robots.txt 바이트 대조 CLI 로 | read |
| `apps/web/scripts/ops/seo-english-smoke.ts` | 수정 | `englishSmokeTargets` 몸체와 `main`(상태·`<html lang>`·제목·`countPaidEntryPoints`) | read |
| `.planning/epics/seo-geo-aeo/ops-log.md` | 신규 | 배포·검색 도구·앞단 설정·크롤러 확인·robots 대조·미리보기·영어 확인 빈 양식 | read |
| `.planning/epics/seo-geo-aeo/metrics.md` | 신규 | 주별 값·주 평균·AI 인용·이어짐·판정·영어 유입·영어 판정 빈 양식 | read |
| `.planning/epics/seo-geo-aeo/deploy-checklist.md` | 신규 | 배포 순서 0~7·롤백·환경값 표·단계별 기록 표 이름과 서명 TC | read |
| `apps/web/server/seo-ops/__tests__/measurement.test.ts` | 신규 | 주 계산 경계·판정 같음 경계 단위 시험(판정 요약 8) | read |
| `apps/web/server/seo-ops/__tests__/records.test.ts` | 신규 | 파서 열 찾기·`-` 처리·검사기 날짜 경계 단위 시험 | read |
| `apps/web/server/seo-ops/__tests__/records-template.test.ts` | 신규 | 실제 `ops-log.md`·`metrics.md` 빈 양식을 `parseSeoRecords` 가 오류 없이 읽음 | read |
| `apps/web/scripts/ops/__tests__/seo-node-entry.test.ts` | 신규 | 세 CLI 를 진짜 Node 로 `--help` 실행해 종료 코드 0 | read |

읽기만 하는 파일(고치지 않음): `apps/web/scripts/ops/ops-cli.ts`(`runAsEntry`·`OpsResult`), `apps/web/scripts/ops/__tests__/node-entry.test.ts`(시험 선례), `.planning/epics/seo-geo-aeo/query-research.md`(운영자가 쓴 기록), `apps/web/server/seo/public-pages.ts`(`listPublicPages`), `apps/web/server/seo/page-seo.ts`(`publicPageHeading`), `apps/web/server/guides/guide-routing.ts`(`birthInputPath`), `apps/web/server/guides/guide-source.ts`(`getGuideArticles`), `apps/web/server/seo/release.ts`(`SEO_INDEXING_ENV`), 인수 테스트와 픽스처(QA 소유).

**손대지 말 것**: `apps/web/scripts/ops/` 의 다른 에픽 스크립트(`backfill-opened-at`·`unopened-rate`·`refunded-after-open`·`ops-store.ts`)와 `.planning/epics/open-to-unlock/deploy-checklist.md`(형식만 참고), `query-research.md`, `integration_test/**`·`test/**` 의 인수 테스트와 픽스처, `ops-cli.ts`. CIC-0001 가 UTC 실행기에서 도는 것을 해치지 않는다(날짜 계산이 UTC 산술이라 `TZ` 에 안 기댄다).

## 3. Commit 로드맵

검증 칸의 명령은 모두 이 한 줄이다: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/seo-geo-aeo`. 게이트·테스트는 이 래퍼로만 돌린다. 테스트 러너·tsc·lint 를 직접 부르거나 서브셸·파이프·리다이렉트로 감싸지 않는다. 래퍼가 `GATE_REPEAT_STOP` 줄을 내면 더 고치지 말고 그 줄을 보고서에 옮겨 끝낸다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 측정 주 계산과 판정 함수 | `apps/web/server/seo-ops/measurement.ts` `apps/web/server/seo-ops/__tests__/measurement.test.ts` | `gate_verify.sh --base origin/epic/seo-geo-aeo`. 새 단위 시험 `measurement.test.ts`(주 경계: 월요일·일요일, 같음 경계 `judge(3.75, 3.75)`, `afterWeeks` 연말 넘김). 자가검증: V2 의 `rg` 0건(Grep 도구) |
| 2 | 검색어 조사·운영 기록 마크다운 파서 | `apps/web/server/seo-ops/records.ts` `apps/web/server/seo-ops/__tests__/records.test.ts` | `gate_verify.sh --base origin/epic/seo-geo-aeo`. 새 단위 시험 `records.test.ts` 의 파서 절(열 순서 바뀜·`-`→null·숫자 아님→NaN·표 없음→빈 배열). 실제 `query-research.md` 20행 읽기 |
| 3 | 운영 기록 검사 규칙 | `apps/web/server/seo-ops/records.ts` `apps/web/server/seo-ops/__tests__/records.test.ts` | `gate_verify.sh --base origin/epic/seo-geo-aeo`. `records.test.ts` 검사기 절(날짜 같은 날 허용·하루 앞 위반, 평균 1e-9 경계). 인수 테스트 TC-021·022·034~039·041·042·063 은 메인이 돌린다 |
| 4 | 운영자 CLI 셋 | `apps/web/scripts/ops/seo-records-check.ts` `apps/web/scripts/ops/seo-crawler-check.ts` `apps/web/scripts/ops/seo-english-smoke.ts` `apps/web/scripts/ops/__tests__/seo-node-entry.test.ts` | `gate_verify.sh --base origin/epic/seo-geo-aeo`. 새 단위 시험 `seo-node-entry.test.ts`(세 CLI `--help` 종료 코드 0, 잘못된 인자 종료 코드 1). 자가검증: 아래 batch 4 메모의 CLI 출력 |
| 5 | 기록 양식 둘과 배포 체크리스트 | `.planning/epics/seo-geo-aeo/ops-log.md` `.planning/epics/seo-geo-aeo/metrics.md` `.planning/epics/seo-geo-aeo/deploy-checklist.md` `apps/web/server/seo-ops/__tests__/records-template.test.ts` | `gate_verify.sh --base origin/epic/seo-geo-aeo`. 새 단위 시험 `records-template.test.ts`(빈 양식 파싱, 절 제목·머리 행 상수 대조) |

batch 2 와 3 은 같은 `records.ts` 를 두 번 고친다. 파서와 검사 규칙은 책임이 다르고 합치면 diff 가 200줄을 넘는다.

커밋 메시지 초안(한국어, 마지막 줄에 `Refs: TASK-seo-geo-aeo-8`):

- B1: `feat: 측정 주 계산과 성공 판정 함수를 UTC 날짜로 셈`
- B2: `feat: 검색어 조사와 운영 기록 마크다운 표를 읽는 파서를 채움`
- B3: `feat: 운영 기록 검사기가 기준값·배포 뒤 주·판정 기록의 위반을 AC 번호로 냄`
- B4: `feat: 운영 기록 검사·크롤러 확인·영어 운영 확인 CLI 를 Node 로 돌게 함`
- B5: `docs: 배포 체크리스트와 운영 기록 양식을 추가`

### batch 별 구현 메모

**batch 1.** `measurement.ts`.
- 날짜 도우미(파일 안 비공개): `parse(d)` = `/^\d{4}-\d{2}-\d{2}$/` 검사 뒤 `Date.UTC(y, m-1, day)` 를 만들고 `toISOString().slice(0,10)` 가 입력과 같은지로 달력 날짜인지 본다(2월 30일 거부). 잘못된 입력은 `RangeError` 를 던진다(검사기는 던진 오류를 문제로 바꾸기 전에 `isIsoDate` 로 먼저 거른다). `addDays(d, n)` = `Date.UTC(y, m-1, day+n)`. `weekday` = `getUTCDay()`(0 일요일). 월요일 보정 = `(weekday + 6) % 7` 일을 뺀다. `export` 하는 것은 원문 함수와 `IsoDate`·`Judgment` 뿐이다. 검사기도 쓸 `addDays`·`isIsoDate` 는 `export` 해서 `records.ts` 가 import 한다(별도 도우미 파일을 만들지 않는 대신).
- `earliestIndexingDeploy` 가 `DeployRow` 를 받지 않으므로 `import type { DeployRow } from "./records"` 를 지운다. 스텁 머리의 `eslint-disable` 와 "TASK-0a 스텁" 주석도 지운다.
- 금지 문자열: `getTimezoneOffset`·`toLocaleDateString`·`new Date()`(인자 없는 호출). `new Date(Date.UTC(...))` 는 `new Date()` 패턴에 걸리지 않는다(V2 의 `rg "new Date\(\)"` 는 빈 괄호만 잡는다).
- 시험: 손계산 표(A3 의 값)를 그대로 단언한다. 추가 경계: 월요일 입력은 `baselineWeeks` 첫 주가 입력 그대로, `measurementWeekStart` 가 월요일에 자기 자신, 2026-12-31 → `afterWeeks` 가 연도를 넘김, 달력에 없는 날짜는 던짐. 파일 머리 `// @vitest-environment node`. TZ 가 달라도 같은 값이어야 하므로 시험 안에서 `process.env.TZ` 를 건드리지 않는다.

**batch 2.** 파서. 상수는 `records.ts` 위쪽에 둔다(절 제목 → 열 이름 배열 맵 `SECTION_COLUMNS`). batch 5 의 양식 머리와 `records-template.test.ts` 가 이 상수를 import 해 같은 글자인지 대조한다.
- `METRIC_ROWS` 여섯 쌍(AC-026 순서, 픽스처 `METRIC_PAIRS` 와 같다): `indexed_pages/google_search_console`, `indexed_pages/naver_search_advisor`, `ai_cited_queries/ai_citation_check`, `search_clicks/google_search_console`, `search_clicks/naver_search_advisor`, `search_visits/cloudflare_web_analytics`.
- 표 읽기 공통 함수 `readTables(markdown): Map<string, Row[]>`(제목 없는 첫 표는 키 `""`). 각 `parse*` 는 `SECTION_COLUMNS` 의 머리 이름으로 칸을 찾는다. 절 이름 맵(ops-log.md): `배포`→deploys, `검색 도구`→tools, `앞단 설정`→edge, `크롤러 확인`→crawler, `robots 대조`→robotsMatch(첫 행만), `영어 확인`→englishChecks. metrics.md: `주별 값`→weekly, `주 평균`→averages, `AI 인용`→citations, `이어짐`→funnel, `판정`→judgments, `영어 유입`→englishVisits, `영어 판정`→englishJudgment(첫 행만, 없으면 `null`).
- 이어짐의 세 숫자 칸은 `볼 수 없음` 이면 그 문자열, 숫자면 숫자, 빈 칸이면 빈 문자열을 그대로 둔다(타입은 `number | "볼 수 없음"` 이지만 빈 칸을 검사기가 잡아야 해서 `as never` 로 빈 문자열을 통과시킨다. 인수 테스트 042 「라」가 `"" as never` 를 넣는다).
- `parseQueryResearch` 는 인수 테스트 022 의 세 행 예시와 `toEqual` 이 같아야 한다(칸 그대로, trim 외 가공 없음).
- 스텁 머리의 `eslint-disable` 주석을 지운다(쓰지 않는 인자가 없어짐).
- `Judgment` 칸은 문자열을 그대로 두고 허용값 검사는 검사기가 한다.

**batch 3.** 검사기. 4절 규칙표대로 쓴다. 구조: `checkSeoRecords` 는 `refs`(A 날짜·B 날짜·indexing-on 날짜·영어 배포 날짜)를 먼저 구하고 규칙 함수 여럿을 `stage` 에 맞춰 부른다. 규칙 함수는 `problems.push({ file, line: null, ac, message })` 만 한다. 문장은 어긋난 값과 기대값을 둘 다 담는다(예: `주 평균 3.7 이 주별 값의 평균 3.75 와 다르다`, `배포 뒤 첫 주는 2027-02-08 이어야 한다`). 인수 테스트 036 「바」가 `3.7`·`3.75` 를, 038 「가」가 `2027-02-08` 을, 063 「아」가 `2027-01-18` 을 문장 안에서 찾는다.
- 숫자 표기는 `String(Number)`(3.75 → "3.75"). 개수 상수: 조사 기록 20행, 주당 AI 인용 20 질문 × 엔진 2, 지표 쌍 `METRIC_ROWS.length`, 주 4.
- 파서가 낸 `NaN`·빈 문자열은 해당 AC 문제로 바꾼다. 검사기는 던지지 않는다. 날짜 칸이 달력 날짜가 아니면 문제로 내고 그 칸을 쓰는 비교는 건너뛴다.

**batch 4.** CLI 셋.
- 공통: 상대 import 는 `.ts` 를 붙인 것만, `@/` 별칭 금지. 무거운 모듈(`public-pages`·`page-seo`·`guide-routing`·`guide-source`·`paid-entry`, jsdom)은 `main` 안 `await import(...)` 로만 가져온다. `--help` 는 `parseArgs` 직후 분기해 동적 import 전에 `{ exitCode: 0, lines: [사용법] }` 을 낸다. 구조는 `unopened-rate.ts` 의 `main(argv): Promise<OpsResult>` + `runAsEntry(import.meta.url, main)` 와 같다.
- **seo-records-check**: `--stage baseline|deployed|judged`(필수), `--dir`(기본 `.planning/epics/seo-geo-aeo`). 세 파일을 읽어 `parseSeoRecords` → `checkSeoRecords(records, { stage, firstCommitOf })`. 문제마다 `<ac> <file>: <message>` 한 줄, 없으면 `문제 없음 (stage=<단계>)`. 문제가 있으면 종료 코드 1. 파일 없음·단계 오류는 한 줄 오류와 사용법 줄로 1.
- **seo-crawler-check**: `--origin`(필수), `--compare-origin`(없으면 robots 대조를 건너뛰고 한 줄로 알림), `--pages`(기본 `/`·`/guides`·`/en`·`/en/guides`). user-agent 여섯 × 페이지마다 `fetch` 로 상태와 `<title>` 존재를 「크롤러 확인」 표 줄 꼴로 낸다. robots 는 두 `/robots.txt` 본문을 `Buffer.compare` 로 견준다. 상태 ≠ 200, 제목 없음, 바이트 다름이면 종료 코드 1. 오늘 날짜는 `Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" })` 로 만든다.
- **seo-english-smoke**: `englishSmokeTargets(resultPath?)` 는 `async`. `listPublicPages({ ENABLED_LOCALES: "ko,en", [SEO_INDEXING_ENV]: "1" })`(미결 사안 3) 가운데 `paths` 에 `en` 이 있고 `legal` 이 아닌 항목을 `page`, `/en` 과 `birthInputPath("en")` 을 `paid_entry`, `resultPath` 가 있으면 그 경로를 `paid_entry` 로 더한다. `expectedHeading`: `guide` 는 `getGuideArticles()` 영어 글 제목, `guide_index` 는 `"Guides"`(출처는 `server/guides/guide-ui-copy.ts` 를 읽어 확인), 나머지는 `publicPageHeading(page, "en")`(guide 계열은 이 함수가 던지므로 분기 필수). 나머지 종류는 `null`. `main` 은 `--origin`(필수)·`--result-path` 로 대상마다 fetch 해 상태·`<html lang>`·`<h1>`·`countPaidEntryPoints`(jsdom)를 「영어 확인」 표 줄 꼴로 낸다. 상태 ≠ 200, lang ≠ `en`, 제목 불일치, 개수 ≠ 0 이 하나라도 있으면 1. 결제 화면 전용 주소의 404 확인은 없다.
- 자가검증(batch 4 끝): 두 CLI `--help` 종료 코드 0, `seo-records-check --stage judged --dir <임시 디렉터리>` 종료 코드 0 과 한 행 지운 판의 1 및 `AC-seo-geo-aeo-0NN` 줄. `RECORDS_OK` 를 표로 직렬화하는 탐침 시험은 커밋하지 않고 메인이 돌린다(TASK-9 의 HTML diff 탐침 선례). Bash 로 Node 가 안 돌면 막힌 명령과 이유를 6절에 적는다.

**batch 5.** 양식·체크리스트.
- `ops-log.md`·`metrics.md`: 머리에 쓰는 법(날짜 꼴, 해당 없는 칸은 `-`, 비밀 값 금지)을 두고 `SECTION_COLUMNS` 대로 `## <절>` + 머리 행 + 구분선만 있는 빈 표를 둔다. 「영어 확인」 위에 `check` 값 안내(`page`·`paid_entry`·`result_flow` 셋뿐), 「주별 값」 위에 `phase` 값 안내(`baseline`·`after`). 데이터 행은 만들지 않는다.
- `deploy-checklist.md`: 구조는 `open-to-unlock/deploy-checklist.md` 를 따른다(쓰는 법, 배포 순서, 단계마다 명령 코드 블록과 칸/값 표). 단계마다 명령·채울 표 이름·서명할 TC 를 적는다. 환경값 표: `SEO_GEO_AEO_INDEXING`·`ENABLED_LOCALES`·`GOOGLE_SITE_VERIFICATION`·`NAVER_SITE_VERIFICATION`·`NEXT_PUBLIC_SITE_URL` 의 A·B 값(미결 사안 2 의 원문을 따른다). "두 값 가운데 하나만 넣은 빌드는 내지 않는다" 를 굵게 적는다. 배포 순서 5 는 `seo-english-smoke --origin <운영 주소>` 를 `--result-path` 없이 한 번, 브라우저로 만든 영어 결과 경로로 한 번 돌리고 시험 결과를 지우는 것이다(지우기는 `OWNER_SECRET` 필요). 운영 배포·D1 반영은 사용자 승인 뒤에 한다는 문장을 쓰는 법에 넣는다(`AGENTS.md` 배포 절).
- 시험 `records-template.test.ts`: repo 루트 기준 세 파일을 읽는다(경로는 `node-entry.test.ts` 처럼 `fileURLToPath(new URL(...))`). `parseSeoRecords` 결과가 `queries` 20 외 모든 배열이 비고 `robotsMatch`·`englishJudgment` 가 `null` 이어야 한다. `SECTION_COLUMNS` 를 import 해 각 `## 절` 첫 표 머리와 대조한다.

## 4. 검증 매핑

### 4-1. 검사기 규칙표(batch 3 의 정의)

| AC | 파일 | 단계 | 규칙 |
|---|---|---|---|
| 016 | query-research.md | 전 단계 | 행 정확히 20. `(slug, lang)` 중복 없음. `source`·`target_query` 가 비지 않음. `researched_on` 이 달력 날짜. `firstCommitOf` 가 값을 주면 `researched_on` ≤ 첫 커밋 날짜(같은 날 허용, 다음 날 위반) |
| 025 | ops-log.md | 전 단계 | 검색 도구 행이 `google_search_console`·`naver_search_advisor` 각 정확히 1. `verification` = `확인됨`. 배포 A 날짜 ≤ `verified_on`(같은 날 허용). B 가 있으면 `verified_on` < B 날짜(같은 날 위반) |
| 026 | metrics.md·ops-log.md | 전 단계 | A 행 있음. 배포 `finished_at` 이 `+09:00` 꼴. `baselineWeeks(V)` 네 주 × 지표 여섯 쌍의 기준 행이 빠짐·중복·표에 없는 쌍 없이 정확히(V 는 두 검색 도구 `verified_on` 가운데 늦은 날). `week_end` = `week_start` + 6. `measured_on` 달력 날짜이고 `week_end` 보다 뒤. `value` 가 0 이상 정수. 주 평균 행이 쌍마다 1이고 `average` = `weeklyAverage(주별 값)`. B 가 있으면 B 날짜 ≥ `earliestIndexingDeploy(V)` |
| 027 | metrics.md·query-research.md | 전 단계(배포 뒤 행은 deployed 부터 필수) | AI 인용: 단계별 주 집합(기준/배포 뒤)마다 `(query, engine)` 이 질문 20 × 엔진 2 = 40행 정확히. `query` 는 조사 기록 `target_query` 와 글자까지 같음(아니면 배포 뒤 행은 AC-028 도 낸다). `asked_on` ∈ [`week_start`, `week_start`+6]. `cited`=`예` 이면 `cited_ref` 가 `http` 로 시작. 그 주 엔진 무관 `예` 질문 수(중복 질문 1회) = 같은 주 `ai_cited_queries` 주별 값. 조사 기록 `researched_on` < 기준 첫 주(026 과 같은 `baselineWeeks(V)[0]`, 같은 날 위반) |
| 028 | metrics.md | deployed·judged | `afterWeeks(indexing on 배포 날짜)` 네 주 × 쌍 여섯의 배포 뒤 행이 정확히(026 의 행 모양 규칙 동일). 배포 뒤 주 평균 행 쌍마다 1이고 일치. 판정 행의 `after_average` = 배포 뒤 주 평균(judged). 배포 뒤 AI 인용 질문 목록이 조사 기록 `target_query` 집합과 같음. 첫 주 어긋남 문장에 기대 첫 주 날짜를 담음 |
| 033 | ops-log.md | deployed·judged | 두 도구 행: `sitemap_url` = `<origin>/sitemap.xml`(그 행의 `origin`). `sitemap_status` = `성공`. `submitted_on` 달력 날짜이고 B 날짜 이상(같은 날 허용, 하루 앞 위반). baseline 단계에서는 보지 않음 |
| 035 | metrics.md | judged | 판정 행이 쌍마다 1. `judged_on` > 마지막 배포 뒤 주 `week_end`(같은 날 위반). `judgment` ∈ {`성공`, `성공 아님`} 이고 `judge(기준 평균 표, 배포 뒤 평균 표)` 와 같음. `baseline_average` = 기준 평균 표 값 |
| 036 | metrics.md | judged | 이어짐 4행: `week_start` 가 `afterWeeks` 와 정확히 같은 집합. 세 숫자 칸이 0 이상 정수 또는 `볼 수 없음`(빈 칸 위반). 어느 칸이든 `볼 수 없음` 이면 `screens` 가 비지 않음 |
| 043 | metrics.md·ops-log.md | 유입은 deployed·judged, 판정은 judged | 영어 배포(위 A2) 있음. 영어 유입 4행의 주 = `afterWeeks(영어 배포 날짜)`, `week_end`·`measured_on` 규칙, `value` 0 이상 정수. 영어 판정 행 있음(judged). `after_average` = `weeklyAverage(영어 유입 값)`. `judgment` = `judgeEnglish(after_average)`. `judged_on` > 마지막 영어 유입 `week_end` |

기록 안의 값이 도구 화면과 같은지는 검사기가 보지 않는다(task N절). 앞단 설정·크롤러 확인·robots 대조·영어 확인은 열 꼴이 맞는지(`check` 가 `page`·`paid_entry`·`result_flow`, `by` 가 `script`·`browser`, 날짜 칸 달력 날짜)만 보고 문제는 AC-038(영어 확인)·AC-026(나머지 셋, 근거 없는 임시 배정)로 낸다.

### 4-2. V 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 2, 3, 4 | integration | 인수 테스트 TC-035(batch 1 뒤)·021(batch 2 뒤)·022·034·036·037·038·039·041·042·063(batch 3 뒤)·062(batch 4 뒤)를 메인이 CIC-0002 명령으로 돌린다. 워커는 각 batch 에서 `gate_verify.sh` 와 단위 시험을 돌린다. TC-062 는 미결 사안 3 에 달림 | TC-seo-geo-aeo-021·022·034·035·036·037·038·039·041·042·062·063 이 CIC-0002 명령에서 통과한다. |
| V2 | 1 | static | Grep 도구로 `apps/web/server/seo-ops` 에서 `getTimezoneOffset\|toLocaleDateString\|new Date\(\)` 가 0건 | `rg -n "getTimezoneOffset|toLocaleDateString|new Date\(\)" apps/web/server/seo-ops` 결과가 0건이다. |
| V2 | 1 | unit | `measurement.test.ts` 가 TZ 와 무관한 고정 값을 단언한다. 메인이 task V2 원문 명령(`TZ=UTC` 판·`TZ=Asia/Seoul` 판의 `-t "TC-seo-geo-aeo-035"`)을 돌려 두 결과를 6절 칸에 옮긴다(batch 1 자가검증 단계) | `TZ=UTC corepack pnpm test test/acceptance/seo-geo-aeo integration_test/acceptance/seo-geo-aeo -t "TC-seo-geo-aeo-035"` 와 `TZ=Asia/Seoul` 판이 모두 통과한다. |
| V3 | 4 | static | batch 4 자가검증: 임시 디렉터리 `RECORDS_OK` 마크다운에 `seo-records-check --stage judged --dir` 종료 코드 0, 한 행 지운 판 종료 코드 1 과 `AC-seo-geo-aeo-0NN` 줄, 두 CLI `--help` 종료 코드 0. 세 출력을 PR 본문에 붙인다 | TASK-0b 픽스처 `RECORDS_OK` 를 세 파일 마크다운으로 쓴 임시 디렉터리에 `seo-records-check --stage judged --dir <그 디렉터리>` 를 돌리면 종료 코드 0, 한 행을 지운 판은 종료 코드 1 과 `AC-seo-geo-aeo-0NN` 이 든 줄을 낸다. `seo-english-smoke --help` 와 `seo-crawler-check --help` 가 종료 코드 0 이다. 세 출력을 PR 본문에 붙인다. |
| V3 | 4 | unit | `seo-node-entry.test.ts` 가 `node --experimental-strip-types apps/web/scripts/ops/<세 이름>.ts --help` 를 `spawnSync` 로 돌려 종료 코드 0 과 표준 출력의 `사용:` 줄을 단언 | (위 V3 와 같은 문구의 `--help` 부분) `seo-english-smoke --help` 와 `seo-crawler-check --help` 가 종료 코드 0 이다. |
| V4 | 5 | unit | `records-template.test.ts` 가 실제 `ops-log.md`·`metrics.md` 를 읽어 `parseSeoRecords` 가 던지지 않고 빈 배열을 내며, 절 제목·머리 행이 `SECTION_COLUMNS` 와 같음을 단언. 「영어 확인」 안내의 `check` 값이 셋뿐임은 파일 본문에서 정규식으로 단언 | `ops-log.md`·`metrics.md` 의 절 제목과 표 머리 행이 ADR-0011 6절과 글자까지 같고 `parseSeoRecords` 가 빈 양식을 오류 없이 읽는다. 「영어 확인」 표의 `check` 값 안내가 `page`·`paid_entry`·`result_flow` 셋뿐이다. |
| V4 | 5 | device | TC-019·046·047·048·058 서명 준비: `deploy-checklist.md` 가 배포 순서 0~7 과 롤백을 모두 담고 단계마다 기록할 표 이름과 서명할 TC 를 적는다. 서명 자체는 배포 A·B 와 12주 뒤 사람이 한다(task 3절). 이 task 의 합격은 문서 구조가 task 문구를 모두 담았는가이고 리뷰에서 단계 번호 0~7 이 하나씩 있는지 센다 | TC-seo-geo-aeo-019·046·047·048·058 서명 준비. `deploy-checklist.md` 가 배포 순서 0~7 과 롤백을 모두 담고 단계마다 기록할 표 이름과 그 단계에서 서명할 TC 를 적는다. |
| V5 | 1~5 | static | 끝에서 CIC-0001 다섯 명령이 종료 코드 0. `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 2절 경로와 `impl/TASK-8.md` 밖을 내지 않음. 신규 단위 시험 4개는 2절에 올렸고 판정 요약 8 에서 경계를 확인받는다 | CIC-0001 다섯 명령이 종료 코드 0 이고 `git diff --name-only origin/epic/seo-geo-aeo...HEAD` 가 2절 경로와 `impl/TASK-8.md` 밖을 내지 않는다. |

## 5. 리스크·트레이드오프

- **Node 실행 조사(정적 판독)**. 이 워커는 `node` 를 `-e` 로 돌리는 것이 훅에 막히고 스크립트 실행은 권한이 거부돼 실행으로 확인하지 못했다. 근거는 파일 판독이다.
  - 읽히는 것: `ops-cli.ts` 와 그 상대 import 는 모두 `.ts` 를 붙인 경로라 Node 로 읽힌다(`node-entry.test.ts` 가 실제로 돌려 봄). `records.ts`·`measurement.ts`(외부 의존 0)와 세 CLI 의 `--help` 는 그래서 읽힌다.
  - 안 읽히는 것: `server/seo/public-pages.ts` 는 `@crossfate/narrate` 와 `@/` 별칭 여덟 개, 확장자 없는 `./locales`·`./release` 를 import 한다. `page-seo.ts` 도 `@/i18n/messages` 등을 쓰고 `guide-source.ts` 는 확장자 없는 `../../content/guides/articles.en` 을 import 한다. Node 의 타입 지우기는 별칭도 확장자 보충도 하지 않아 정적 import 하면 로드에서 죽는다. 그래서 `--help` 가 살려면 `main` 안 동적 import 로 미루고, `englishSmokeTargets` 가 비동기가 된다.
  - 한계: 동적 import 로 미뤄도 `--help` 가 아닌 실제 실행은 위 계보를 읽는 순간 실패할 수 있다. 로더 훅이나 `tsx` 는 새 파일·새 의존성이라 범위 밖이다. 미결 사안 4. batch 4 에서 실제 인자로 한 번 돌려 오류를 PR 본문에 적는다.
  - 배제한 대안: (1) 계보의 import 를 모두 `.ts`·상대 경로로 바꾸기 — `server/seo`·`i18n`·`lib`·`packages/narrate` 수십 파일이라 범위 밖. (2) 시험 러너 경유 스크립트 — 새 도입이라 배제.
- 리스크 1: ADR-0011 6절·2절 원문 부재(미결 사안 1·2). 대응: 추정한 열 이름을 `SECTION_COLUMNS` 한 곳에 모아 어긋나면 파서·양식·시험이 한 상수만 보고 같이 고쳐지게 했다.
- 리스크 2: 비대칭 규칙 둘(판정 요약 5)은 ADR 의도와 어긋날 수 있다. 대응: 인수 테스트가 고정한 최소 동작만 구현하고 문장에 규칙 근거(AC 번호)를 담는다. 배포 뒤 질문 불일치 이중 보고는 오탐이 아니라 같은 위반의 두 AC 표기다.
- 리스크 3: 첫 커밋 날짜 읽기(A8)는 글 소스 형식(`articles.en.ts:6` 의 `slug: "…",`)에 기댄다. 형식이 바뀌면 값이 안 나오고 규칙만 건너뛴다. 대응: `null` 이면 CLI 가 한 줄 경고를 낸다.
- 리스크 4: `+09:00` 아닌 오프셋의 `finished_at` 을 거부하면 운영자가 UTC 로 적을 때 막힌다. 대응: 문제 문장과 양식 머리에 `2026-11-02T15:00:00+09:00` 예시를 담는다.
- 리스크 5: `records.ts` 가 커진다(파서 + 규칙 아홉). 대응: batch 2·3 으로 나눠 커밋하고 규칙은 함수 하나에 AC 하나. 600줄을 넘으면 보고만 한다(별도 파일은 범위 밖).
- fan-in: graphify skip 사유는 worktree 에서 graphify MCP 가 막혀 있고 변경이 전부 스텁 몸체 채우기와 신규 파일이라는 것이다. 대신 호출자를 파일 판독으로 확인했다. `measurement.ts`·`records.ts` 의 export 는 `apps/web` 안에서 `app/` 이 import 하지 않는다. 읽는 곳은 인수 테스트 셋(`records-baseline`·`records-judged`·`english-smoke-targets`)과 세 CLI 뿐이다. `englishSmokeTargets` 는 인수 테스트 한 곳이 부르고 반환형 변경(`Promise`)은 그 테스트가 `attempt` 로 await 해서 받는다. caller 가 5 미만이라 분할 사유가 없다. caller 0 은 대조군 없이 근거가 못 되므로 호출된다고 아는 `runAsEntry` 를 같은 방식(파일 판독)으로 돌려 `unopened-rate.ts` 한 곳이 잡힌 것을 대조했다.
- 무인 모드 가정: 판정 요약 1~10 전부.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 비어 있으면 `_N/A_` 로 채우지 않는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 static 충족 · Grep `getTimezoneOffset\|toLocaleDateString\|new Date\(\)` 0건. V2 unit 충족 · 인수 TC-035 가 TZ 기본·UTC·Asia/Seoul 세 판 모두 통과(measurement.test.ts 는 메인 결정으로 만들지 않음). V1 일부(035) 충족 · gate_verify green | skip: export 시그니처 변경(earliestIndexingDeploy·Judgment)이나 caller 는 인수 테스트와 records.ts 뿐, worktree 에서 graphify MCP 막힘 | `judge` 의 `>` 를 `>=` 로 돌리면 TC-035 가 judge2 `성공 아님` 기대에서 실패, 복구 뒤 통과 | 테스트: 새 파일 없음(메인 결정, 인수 TC-035 가 경계 단언)<br>테스트 이름: 해당 없음<br>케이스 판단: 같음 경계 judge(3.75, 3.75)·월요일/일요일 주 경계는 TC-035 가 고정<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 일부(021) 충족 · 인수 TC-021 통과, gate_verify green. 022·036 은 batch 3 검사기 몫 | skip: records.ts 파서 몸체와 상수 추가뿐, 기존 export 시그니처 불변 | 안 돌림: 파서 판별은 TC-021 의 20행 읽기와 TC-022 의 세 행 toEqual 이 맡고 TC-022 는 검사기가 없어 batch 3 에서 돈다 | 테스트: 새 파일 없음(메인 결정)<br>테스트 이름: 해당 없음<br>케이스 판단: 열 순서·`-`·NaN 경계는 batch 3 이후 인수 TC와 batch 5 양식 시험이 확인<br>주석 문체: 직역·의인화·자리 0건 |
| 3a | V1 일부(022·034·036·039) 충족 · 인수 TC-021·022·034·035·036 통과(records-baseline 5/5), TC-039 통과, gate_verify green. RECORDS_OK judged 문제 0건(expectBaseClean) 유지. 027·028·035·036·043 규칙은 3b 몫. 메인 고침: 기준 주는 두 검색 도구 가운데 늦은 `verified_on` 이후 첫 월요일부터 센다(픽스처 11-04 → 11-09. TC-035 가 `baselineWeeks("2026-11-04")` 로 부르는 날짜와 같다). 워커의 첫 안(배포 A 다음 날)은 같은 픽스처 값을 내지만 task 1절 순서 "소유 확인 → 기준값 4주" 와 맞지 않아 바꿨다 | skip: records.ts 안 비공개 검사 함수만 추가, 기존 export 시그니처 불변 | `sitemapStatus !== "성공"` 검사를 `false` 로 바꾸면 TC-039 변형 「나」가 `AC-033 문제 0건` 으로 빨개짐, 복구 뒤 통과 | 테스트: 새 파일 없음(메인 결정, 인수 TC 가 경계·조합 단언)<br>테스트 이름: 해당 없음<br>케이스 판단: 같은 날 허용·하루 앞 위반(016·025·033)과 평균 1e-9 비교(026)는 TC-022·034·036·039 변형이 고정<br>주석 문체: 직역·의인화·자리 0건 |
| 3b | V1 일부(037·038·041·042·063) 충족 · 인수 records-baseline 5/5 + records-judged 6/6 통과(11건), gate_verify green(5 checks, sha=3348830). 앞 절반과 합쳐 TC-021·022·034~039·041·042·063 모두 통과. TC-062 는 batch 4 몫 | skip: records.ts 안 비공개 검사 함수만 추가, 기존 export 시그니처 불변. 기준점 계산은 `baselineAnchor` 로 꺼내 checkBaseline 과 새 규칙이 함께 씀 | `checkJudgments` 의 `j.judgment !== judge(base, aft)` 를 `false &&` 로 막으면 TC-041 변형 「다」가 `AC-035 문제 0건` 으로 빨개짐, 복구 뒤 11건 통과 | 테스트: 새 파일 없음(메인 결정, 인수 TC 가 경계·조합 단언)<br>테스트 이름: 해당 없음<br>케이스 판단: 판정 같음 경계(judge 3.75/3.75)·judged_on 같은 날 위반·영어 첫 주(locales_change)는 TC-041·063 변형이 고정<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V1 일부(062) 미충족 · TC-062 실패, 원인은 `isIndexingReleased()` 스텁 false 라 등록표에 영어 해설 목록·글 11건이 없음(TASK-7 몫, 이 task 코드 아님). gate_verify green(5 checks, sha=e7ceb41). V3 static 미충족 · `node` 실행이 don't-ask 권한 거부로 `--help` 세 건·records-check 종료 코드·실제 인자 실행을 돌리지 못함(gate: 미실행 — 권한 거부) | skip: 세 CLI 는 스텁을 채운 것이고 export 변경은 `englishSmokeTargets` 반환형 Promise 뿐(caller 는 TC-062 한 곳). worktree 에서 graphify MCP 막힘 | 안 돌림: TC-062 가 TASK-7 문제로 앞선 단언에서 이미 빨개 판별자가 갈리지 않음. node 실행도 권한 거부 | 테스트: 새 파일 없음(메인 결정, `seo-node-entry.test.ts` 건너뜀)<br>테스트 이름: 해당 없음<br>케이스 판단: CLI 인자 분기·`--help`는 node 실행 V3 로 확인할 몫이라 메인이 돌림<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V4 unit 충족 · 임시 탐침 vitest 1건 통과(빈 양식을 parseSeoRecords 가 오류 없이 읽고 queries 외 배열이 비며 robotsMatch·englishJudgment 가 null, 절 제목·머리 행 열네 절이 SECTION_COLUMNS 와 같음). 탐침은 지움(records-template.test.ts 는 메인 결정으로 만들지 않음). V4 device 서명 준비 · deploy-checklist.md 에 단계 0~7 과 롤백이 있고 단계마다 명령·기록 표·서명 TC 를 적음(gate: 대기 — device, satisfied: not-yet). TC 배정 019·046·047·048·058 은 TC 이름을 못 읽어 전부 추정이라고 문서에 적음 | skip: 코드 변경 없음(문서 셋만) | 안 돌림: 문서 양식이라 판별할 코드가 없음 | 테스트: 새 파일 없음(메인 결정, 탐침은 커밋하지 않고 지움)<br>테스트 이름: 해당 없음<br>케이스 판단: 빈 양식 파싱과 머리 행 대조는 탐침 1건으로 확인<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 인수 테스트 파일: `integration_test/acceptance/seo-geo-aeo/records-baseline.test.ts`(TC-021·022·034·035·036), `records-judged.test.ts`(037·038·039·041·042·063), `english-smoke-targets.test.ts`(062), 픽스처 `fixtures/records.ts`, 도우미 `support/tc-helpers.ts`. 모두 QA 소유라 고치지 않는다. 인수 테스트는 메인이 돌린다. 워커 batch 검증은 `gate_verify.sh` 한 줄이다.
- 이 문서가 읽은 입력: task 파일, `context/TASK-0a.md` 2.3절, 위 인수 테스트, 스텁과 `ops-cli.ts`, `impl/TASK-9.md`(형식 예시), `open-to-unlock/deploy-checklist.md`(형식 참고). brief.md 는 상류 목록이라 열지 않았다. Product ADR 은 읽지 못했다.
- `spawnSync` 시험 선례는 `node-entry.test.ts` 다. `--experimental-strip-types` 를 항상 앞에 주고(22.6~22.17 대비) 제한 시간 20초를 `spawnSync` 와 시험 둘에 맞춘다.
- 판정 뒤 표지와 `LEGACY_*` 를 걷는 일은 다음 에픽 몫이다(ADR-0011 3절).

## 오케스트레이터 후속 (2026-10-29, TC-062 닫힘)

- 검증이 TC-062 red 로 막았다(`page 대상 경로 집합: 빠짐 11건 /en/guides, /en/guides/birth-time-unknown …`). `englishSmokeTargets()` 가 `listPublicPages` 만 읽는데 등록표는 색인 표지(`isIndexingReleased`)가 꺼지면 해설 글을 뺀다. 이 확인은 표지를 켠 배포 B 뒤에 돌므로 대상이 표지에 기대면 안 된다.
- 고침: 영어 글 목록(`/en/guides`)과 영어 글 주소를 글 출처(`getGuideArticles`)에서 직접 더하고 이미 있는 경로는 겹쳐 넣지 않는다(`apps/web/scripts/ops/seo-english-smoke.ts`).
- 에픽 브랜치(TASK-6·9 머지 뒤)를 병합했다. 이 head 에서 인수 시험 318건 중 300건 통과 18건 실패다. 실패 TC 는 001·002·003·004·008·009·018·031·040·043·049·050·051·055·056·057 로 모두 TASK-7(사이트맵·robots·llms.txt) 배정 TC 이고 이 task 배정 TC(021·022·034~039·041·042·062·063)는 모두 통과한다. 전체 단위 시험 1755건 중 실패 18건은 같은 인수 시험이다. `corepack pnpm typecheck` 통과. lint 오류 0 경고 2(기존 두 건). `node apps/web/scripts/ops/seo-english-smoke.ts --help` 는 사용법을 낸다.

## 오케스트레이터 후속 2 (2026-10-29)

PR #181 독립 검토의 차단 한 건과 확인 세 건을 처리했다. Product ADR-0011 원문(2절 배포 순서·롤백, 6절 기록 양식)과 테스트 계획을 읽고 대조했다.

### 1. 차단: 체크리스트대로 따라가면 진행이 막힘

- 원인은 검토 지적대로다. `checkSeoRecords` 의 `baseline` 은 단계가 아니라 검사 범위다. 검색어 조사·검색 도구(AC-025)·배포 A 와 기준 네 주(AC-026·027)를 한 번에 본다. 그래서 1 끝에서는 검색 도구 표가 비어 늘 종료 코드 1 이고 2 끝에서는 아직 안 적은 기준 네 주 행을 문제로 낸다. 옛 체크리스트는 0 단계에만 "문제가 나오는 것이 정상" 예외를 두었다.
- 옛 체크리스트는 ADR 2절과 단계 번호도 달랐다. 원문은 5 에 영어 운영 확인·사이트맵 제출·앞단 설정 확인·링크 미리보기를 묶고 6 이 배포 뒤 측정이며 7 이 판정이다. 옛 문서는 5 를 영어 확인만으로 하고 6 에 사이트맵·앞단을 두었다. 원문대로 다시 짰다.
- 고침은 문서 쪽이다. `baseline`/`deployed`/`judged` 의 판정 범위는 인수 시험(`records-baseline`·`records-judged`)과 ADR 6절 「stage 까지 와야 할 칸만 본다」 가 고정하므로 CLI 판정은 건드리지 않았다. 체크리스트 4절에 단계 끝마다 `--stage` 와 "나와도 되는 AC / 나오면 안 되는 AC" 표를 두었다.
- 단계마다 기록 상태를 임시 디렉터리에 만들어(인수 시험 픽스처 `RECORDS_OK` 를 단계별로 잘라 `ops-log.md`·`metrics.md` 양식에 채움) CLI 를 실제로 돌려 표를 얻었다. 아래는 그 실행 결과다.

| 단계 끝 | `--stage` | 종료 코드 | 나온 AC 줄(개수) |
|---|---|---|---|
| 0 조사 20행 | baseline | 1 | 025(2) 026(1: 배포 A 행이 없다) |
| 1 배포 A | baseline | 1 | 025(2: 검색 도구 행 0개) |
| 2 소유 확인 | baseline | 1 | 026(30) 027(4) |
| 3 기준값 4주 | baseline | 0 | 없음 |
| 4 배포 B | baseline | 0 | 없음 |
| 5 확인 넷(사이트맵 제출 포함) | deployed | 1 | 027(4: after) 028(31) 043(1) (033 없음) |
| 6 배포 뒤 4주 | deployed | 0 | 없음 |
| 6 끝에서 판정 전 judged 를 돌리면 | judged | 1 | 035(6) 043(1: 영어 판정 행이 없다) |
| 7 판정 | judged | 0 | 없음 |

- 5 끝의 `baseline` 은 종료 코드 0 이지만 사이트맵 제출 규칙(033)은 `deployed` 부터 보므로 표는 5 끝을 `deployed` 로 잡았다.
- TC-047 의 전제는 "배포 B 와 사이트맵 제출이 끝났다" 이고 관측은 `--stage deployed` 종료 코드 0 이다. 그런데 `deployed` 는 배포 뒤 9~12주째 값을 요구하므로 5 끝에서는 종료 코드 0 이 나올 수 없다. 서명은 6 끝에서 한다고 체크리스트에 적었다. 테스트 계획 TC-047 전제 문구는 QA 소유라 고치지 않았고 이 불일치를 보고에 올린다.
- 같은 대조 중 크롤러 CLI 의 옵션 이름이 ADR 6절·TC-019 의 `--compare-robots` 와 달랐다(구현은 `--compare-origin`). `parseArgs` 가 strict 라 TC-019 대로 돌리면 인자 오류가 난다. `apps/web/scripts/ops/seo-crawler-check.ts` 가 `--compare-robots` 를 받게 했고 기존 `--compare-origin` 도 그대로 받는다. 사용법 줄은 `--compare-robots` 로 바꿨다.

### 2. 확인: 양식 머리와 서명 TC

- `ops-log.md`·`metrics.md` 의 절 제목 14개와 표 머리 행을 ADR 6절 원문과 글자 단위로 대조했다. 어긋난 곳은 「미리보기」 하나였다(양식 `item | result | checked_on` 을 원문 `link_kind | app | preview_shown | checked_on` 으로). `records.ts` 의 `SECTION_COLUMNS` 도 같이 고쳤다. 파서는 이 표를 읽지 않아 동작은 같다. 두 파일 머리의 "원문을 읽지 못해 추정" 주석은 원문 대조 결과 문장으로 바꿨다.
- 서명할 TC 배정(원문 대조 결과): 019 는 5(앞단 설정·크롤러 확인·robots 대조), 046 은 3 끝(배포 B 전, `baseline` 종료 코드 0), 047 은 사이트맵 제출(5)과 `deployed` 종료 코드 0(6 끝), 048 은 7(`judged`), 058 은 5(영어 운영 확인). 옛 문서의 "추정" 배정(019=2, 048=4, 047=6, 058=7)은 원문과 달라 고쳤다.
- 환경값 표의 `SEO_GEO_AEO_INDEXING` 배포 B 값은 ADR 2절 원문대로 `on` 으로 채웠다. 배포 A 의 `ENABLED_LOCALES` 는 원문대로 "비움" 이다. 롤백은 원문대로 "고친 커밋을 앞으로 배포" 이고 표지 끄기와 `en` 빼기는 예외로 두었다(옛 문서는 직전 커밋 체크아웃으로 적었다).
- impl 미결 사안 1(6절 열 원문)과 2(2절 원문)를 닫았다. 사안 3(TC-062 의 색인 표지)은 오케스트레이터 후속 1 에서 이미 닫혔고 사안 4(CLI 실제 실행)는 TASK-7 쪽 등록표가 `--help` 밖 실행에서 읽히는지에 달린 채 남는다.

### 3. V3: CLI 출력 (node 직접 실행)

- `seo-records-check --stage judged --dir <RECORDS_OK 임시 디렉터리>`: 종료 코드 0, 출력 `문제 없음 (stage=judged)`. 글 첫 커밋 날짜를 git 에서 못 읽었다는 `경고:` 줄이 따라 나온다(픽스처 slug 가 실제 글이 아니라서이며 종료 코드와 무관하다).
- 같은 디렉터리에서 판정 표 한 행(`indexed_pages | google_search_console | 3.75 | 12 | 성공 | 2027-03-09`)을 지운 판: 종료 코드 1, 출력 `AC-seo-geo-aeo-035 metrics.md: indexed_pages/google_search_console 판정 행이 0개다. 정확히 1개여야 한다`.
- `seo-records-check --help` 종료 코드 0(`사용: node apps/web/scripts/ops/seo-records-check.ts --stage <baseline|deployed|judged> [--dir <디렉터리>]`), `seo-crawler-check --help` 종료 코드 0(`사용: ... --origin <주소> [--compare-robots <주소>] [--pages <경로,경로>]`), `seo-english-smoke --help` 종료 코드 0(`사용: ... --origin <주소> [--result-path <경로>]`).
- `seo-crawler-check --origin http://127.0.0.1:1 --pages / --compare-robots http://127.0.0.1:1` 는 인자 오류 없이 요청 실패 줄을 내고 끝난다(새 옵션이 읽힌다는 확인).

### 4. V5: CIC-0001 다섯 명령 (이 head, 위 수정 반영)

| 명령 | 종료 코드 | 요지 |
|---|---|---|
| `corepack pnpm install --frozen-lockfile --prefer-offline` | 0 | |
| `corepack pnpm test --exclude '**/acceptance/**'` | 0 | 124 파일 1471건 통과 |
| `corepack pnpm typecheck` | 0 | |
| `corepack pnpm --filter @crossfate/web lint` | 0 | 오류 0 경고 2(기존 두 건) |
| `corepack pnpm build` | 0 | |

- 인수 시험까지 포함한 전체(`vitest run --exclude '.worktrees/**' --exclude '**/node_modules/**'`)는 190 파일 중 2 파일의 2건만 실패다(1789건 중 1787건 통과). 실패는 `integration_test/acceptance/open-to-unlock/support-ux-copy.test.ts` 와 `support-ux-registry.test.ts` 다. 이 후속 1 의 TASK-7 배정 TC 18건 실패는 에픽 브랜치 병합으로 모두 사라졌다.
- 원인: `support-ux-registry.test.ts` 는 `.planning/epics/open-to-unlock/brief.md` 의 `| uxkey:` 줄이 48개라고 단언하는데 brief 는 2026-10-21·22 의 승인 커밋으로 50줄이 되었다(상수 파일 `support/ux-registry.ts` 는 2026-10-14 에 48개로 맞춘 뒤 안 바뀜). `support-ux-copy.test.ts` 도 같은 brief 의 5.8·5.9 원문과 상수를 견주는 같은 계열이다.
- base·main 에서도 같다: 두 시험 입력(brief.md 의 uxkey 줄 50개와 `ux-registry.ts` 상수)이 HEAD·`origin/epic/seo-geo-aeo`·`origin/main` 에서 같고 이 PR 의 변경 파일 목록에 둘 다 없다. base 에서 따로 돌리지는 않았고 입력 동일로 판단했다. 두 시험은 `acceptance` 경로라 CIC-0001 에서 빠지고 CIC-0002(비필수)에서만 돈다. 이 PR 이 건드리지 않았고 고치지 않았다. open-to-unlock 쪽 시험 상수 갱신이 필요하다.
- `git diff --name-only origin/epic/seo-geo-aeo...HEAD`(이 후속 커밋 전)는 task 2절 경로와 이 문서뿐이다.
