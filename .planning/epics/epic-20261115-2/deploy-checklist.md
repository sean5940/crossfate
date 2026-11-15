# 배포 체크리스트: 착지 출처 측정 (epic-20261115-2)

ADR-0034 2.6 의 배포 항목을 `context/TASK-2.md` 5절 순서대로 옮긴 표다. 운영 배포·바인딩 적용·게시·기준선 기록·`LANDING_MODE` 환경 값 설정은 사람이 한다. 이 문서를 만든 task 는 어느 것도 실행하지 않았다.

- 상태 칸은 `확인됨`·`해당 없음`·`미확인` 셋 중 하나다. 처음에는 모두 `미확인` 이다.
- 확인 시각은 오프셋이 붙은 ISO 8601 로 적는다(예: `2026-12-16T09:00:00+09:00`).
- 근거 칸에는 명령 출력·대시보드 화면·링크·날짜를 적는다. 토큰·계정 아이디 값은 적지 않는다.
- 이관이 없어 한 번의 배포로 낸다. 배포 명세 `release.json` 의 `target` 은 `none` 이다(운영자 배포. S6 는 배포하지 않는다).

## 1. 배포 전

| 번호 | 항목 | 상태 | 확인 시각 | 근거 |
|---|---|---|---|---|
| B-1 | 기준선 28일을 기록한다. Search Console·네이버 서치어드바이저의 노출·클릭·색인 주소 수, GA4 세션 수와 기본 채널 그룹별 값, Cloudflare Web Analytics 방문 수와 상위 리퍼러를 운영자가 적는다 | 미확인 | | |
| B-2 | 배포할 커밋에서 CIC-0001 이 green 이다. 이 에픽 자동 TC 와 epic-20261104 공유 상자 인수 TC 도 green 이다 | 미확인 | | |
| B-3 | 같은 커밋을 `cf:preview`(`--var LANDING_MODE:capture`)로 띄워 연기 테스트를 끝까지 돌린다. 종료 코드가 0 이고 `landing_point` 줄이 0 개다. 같은 미리보기에 Referer `https://www.google.com/` 을 단 `curl` 한 번을 보내 `landing_point` 줄이 1 개 생기는지 본다 | 미확인 | | |
| B-4 | `CLOUDFLARE_API_TOKEN` 에 Account Analytics Read 권한이 있는지 운영자가 Cloudflare 대시보드에서 본다(값은 적지 않는다) | 미확인 | | |

B-3 을 돌리는 방법은 둘이다.

- `cf:preview` 스크립트에 `--var` 가 없어서 `--var LANDING_MODE:capture` 가 먹는지 이 task 가 확인하지 못했다. 먼저 `cd apps/web && corepack pnpm cf:preview -- --var LANDING_MODE:capture` 꼴을 시도한다.
- 막히면 `apps/web/.dev.vars` 에 `LANDING_MODE=capture` 한 줄을 더하고 `corepack pnpm cf:preview` 를 띄운다. 이 파일에는 `PAYMENT_MODE=dev` 와 `OWNER_SECRET` 이 이미 있어야 연기 테스트가 끝까지 돈다(`AGENTS.md` 검증 절). 확인이 끝나면 `LANDING_MODE=capture` 줄을 지운다. 지우지 않으면 다음 미리보기에서도 호스트 판정 없이 로그만 남는다.
- 연기 테스트는 `node scripts/smoke.mjs http://localhost:8787` 로 돌린다. 미리보기 로그에서 `landing_point ` 로 시작하는 줄을 센다.
- `curl` 은 User-Agent 에 `bot`·`crawl`·`spider` 같은 글자가 들지 않는 값으로 보낸다(예: `curl -s -o /dev/null -H 'Referer: https://www.google.com/' http://localhost:8787/`).

## 2. 배포

| 번호 | 항목 | 상태 | 확인 시각 | 근거 |
|---|---|---|---|---|
| D-1 | 배포가 끝난 시각 D 를 적는다(판정 기간 시작). 이 칸의 확인 시각이 곧 D 다 | 미확인 | | |
| D-2 | 운영 연기 테스트를 돌린다 | 미확인 | | |
| D-3 | `traffic-report --from <D 날짜> --to <D 날짜>` 를 돌려 종료 코드가 0 이고 출력이 나온다 | 미확인 | | |
| D-4 | 운영 화면의 결과 공유 「링크 복사」 주소에 `utm_source=copy&utm_medium=share&utm_campaign=result` 가 붙어 있다 | 미확인 | | |

## 3. 1주차

| 번호 | 항목 | 상태 | 확인 시각 | 근거 |
|---|---|---|---|---|
| W1-1 | 게시하지 않는다(기준선 주). 이 주에 올린 글이 없는지 적는다 | 미확인 | | |

## 4. 2주차 게시

글 본문은 이 저장소에 없다. ADR-0034 2.6 원문(Product 저장소)에서 가져온다. 올리기 직전에 게시처 규칙을 다시 읽는다. 외부 링크나 자기 홍보를 막으면 올리지 않고 근거 칸에 적는다.

| 번호 | 게시처 | 올릴 링크(표지 단 링크) | 상태 | 확인 시각(올린 시각) | 근거 |
|---|---|---|---|---|---|
| P-1 | 디스콰이엇 | `https://crossfate.app/?utm_source=disquiet&utm_medium=post&utm_campaign=maker` | 미확인 | | |
| P-2 | GeekNews Show GN | `https://crossfate.app/?utm_source=geeknews&utm_medium=post&utm_campaign=maker` | 미확인 | | |
| P-3 | X | `https://crossfate.app/?utm_source=x&utm_medium=post&utm_campaign=maker` | 미확인 | | |

올린 시각은 보고 스크립트의 `--post <게시처>=<시각>` 인자로 쓴다. 게시처 값은 `disquiet`·`geeknews`·`x` 다.

## 5. 판정 기간 중 매주 보고

매주 한 번 `traffic-report --from <D 날짜> --to <어제>` 를 돌린다. 게시 뒤에는 `--post` 를 게시처마다 함께 준다. 마지막 JSON 줄을 근거 칸에 붙인다. Analytics Engine 보관 기간(약 3개월)을 넘는 판단은 이렇게 쌓아 둔 출력으로 한다. GA4 쪽 값(MET-epic-20261115-2-03·04)은 GA4 탐색 보고서에서 읽어 같이 적는다.

| 번호 | 항목 | 상태 | 확인 시각 | 근거(JSON 줄 + GA4 값) |
|---|---|---|---|---|
| R-1 | 1주차 보고 | 미확인 | | |
| R-2 | 2주차 보고(게시 뒤 `--post` 포함) | 미확인 | | |
| R-3 | 3주차 보고 | 미확인 | | |
| R-4 | 4주차 보고 | 미확인 | | |

## 6. 조기 중단

세 경우 모두 날짜와 근거를 적는다.

| 번호 | 조건과 조치 | 상태 | 확인 시각 | 근거 |
|---|---|---|---|---|
| E-1 (가) | 응답 시간이나 오류율이 눈에 띄게 오르면 `LANDING_MODE=off` 로 집계를 끄고 고친 뒤 다시 켠다. 다시 켠 날부터 다시 센다(한 번만) | 미확인 | | |
| E-2 (나) | 게시처 운영진이 글을 지우거나 경고하면 그 게시처에는 다시 올리지 않는다 | 미확인 | | |
| E-3 (다) | 기준선 주 착지가 연기 테스트 일정과 함께 튀거나 한 `path_group` 에 몰리면 거르기를 고친 배포 뒤 다시 센다(한 번만) | 미확인 | | |

## 7. 롤백

| 번호 | 항목 | 상태 | 확인 시각 | 근거 |
|---|---|---|---|---|
| RB-1 | 코드를 되돌리면 착지 쓰기와 링크 표지가 함께 멈춘다. 쓰기만 멈추려면 `LANDING_MODE=off` 로 둔다. 어느 쪽을 골랐는지와 날짜를 적는다 | 미확인 | | |

## 8. 실패 관측

| 번호 | 항목 | 상태 | 확인 시각 | 근거 |
|---|---|---|---|---|
| F-1 | Workers 로그의 `landing_write_failed` 줄 수를 센다 | 미확인 | | |
| F-2 | Workers 로그의 `landing_mode_invalid` 줄 수를 센다 | 미확인 | | |
| F-3 | 보고 스크립트 종료 코드를 매주 적는다(0 정상 1 조회·해석 실패 2 인자 오류나 자격 없음) | 미확인 | | |
| F-4 | 전체가 0 인 주가 있는지 본다 | 미확인 | | |
| F-5 | Workers 대시보드의 응답 시간과 오류율을 배포 전후로 견준다 | 미확인 | | |

## 9. 운영 요청 `cf` 칸 확인

TASK-0a 대응표가 「알 수 없음」 으로 남긴 항목이다. 확인 봇 거르기가 `cf` 칸을 쓰는지 User-Agent 목록뿐인지 가른다. 값이 없으면 E-3 (다)가 이를 본다.

| 번호 | 항목 | 상태 | 확인 시각 | 근거 |
|---|---|---|---|---|
| C-1 | 운영 요청 하나의 `cf` 칸에 `botManagement` 와 `verifiedBotCategory` 가 있는지 적는다. `worker.ts` 가 `withLanding` 에 넘기는 요청(`decision.request`)이 `cf` 를 옮기는지도 함께 본다 | 미확인 | | |
