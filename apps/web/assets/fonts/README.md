# 신년 화면 글꼴

원본은 Google Fonts 저장소(`google/fonts` 의 `ofl/`)에서 2026-12-22 에 받았다. 세 글꼴 모두 SIL OFL 1.1 이고 라이선스 글은 `OFL-*.txt` 다.

| 파일 | 원본 | 쓰는 곳 |
|---|---|---|
| `core/serif-*.woff2`·`core/sans-*.woff2` | 아래 두 원본을 굵기마다 핵심 벌과 나머지 벌로 나눈 것이다. `fonts:core` 가 만든다 | 화면 제목과 본문 |
| `hahmlet-var.woff2` | Hahmlet 가변(굵기 100~900) | 화면에는 싣지 않는다. 제목 글꼴과 다른 Hahmlet 조각을 여기서 뽑는다 |
| `gothic-a1-400.woff2`·`-500`·`-700` | Gothic A1 | 화면에는 싣지 않는다. 본문 글꼴을 여기서 뽑는다 |
| `noto-serif-kr-700-branches.ttf` | Noto Serif KR 굵기 700 | 낙관의 지지 열두 글자. 화면과 공유 이미지 |
| `noto-serif-kr-700-ganji.ttf` | Noto Serif KR 굵기 700. 천간 열 자와 지지 열두 자만 담았다. 2026-12-25 에 Google Fonts CSS API 의 `text=` 로 받았다 | 만세력 활자와 일간 카드 공유 그림 |
| `hahmlet-700-names.ttf`·`noto-serif-kr-700-names.ttf` | Hahmlet 700, Noto Serif KR 700. 이름 143개에 쓴 한글과 한자(뒤의 것은 부수 표의 글자까지)만 담았다. `names:glyphs` 가 Google Fonts CSS API 의 `text=` 로 받는다 | 한국 이름 화면(`/korean-name`)의 한글과 한자 |
| `hahmlet-700-kana.ttf` | Hahmlet 700. 가나를 옮기면 나올 수 있는 한글과 한국 이름·성에 쓰는 한글만 담았다. `name-match:font` 가 Google Fonts CSS API 의 `text=` 로 받는다 | 일본어 이름 궁합 화면의 한글 |
| `noto-serif-kr-500-jibang.ttf` | Noto Serif KR 500. 지방 글귀 표에 나오는 한자만 담았다. `jibang:glyphs` 가 Google Fonts CSS API 의 `text=` 로 받는다 | 지방 쓰는 법(`/jesa/jibang`)의 글귀 표 |
| `hahmlet-400-greetings.ttf` | `hahmlet-var.woff2` 의 굵기 400. `content/newyear-greetings/` 의 `ja`·`zh-hant`·`th` 에 나오는 한글과 빈칸·`!`·`,`·`.` 만 담았다 | 세 언어 인사말 쪽(`/<언어>/newyear/greetings`)의 한글과 번체·태국어 연하장에 적는 한국말 인사 |
| `hahmlet-700-what-to-call.ttf` | `hahmlet-var.woff2` 의 굵기 700. `content/what-to-call/` 의 `ja`·`zh-hant`·`th` 에 나오는 한글과 빈칸·`!`·`?`·`,`·`.`·`/` 만 담았다 | 세 언어의 서로 부르는 말 쪽(`/<언어>/what-to-call`)의 한글 |
| `hahmlet-700-og-title.ttf` | Hahmlet 굵기 700 | 공유 이미지에 나오는 정해진 한국어 글(유형 이름과 앞말, 자기 칸 이름, 궁합 등급, 뽑기 등급, 요일 줄, 고정 문구)과 ASCII |

woff2 는 `pyftsubset` 으로 완성형 한글 2,350자, 자모, 라틴·라틴 확장, 문장 부호만 남겼다. 그 밖의 글자는 다음 순위 글꼴로 그린다.

## 핵심 벌과 나머지 벌

화면 글꼴은 굵기마다 두 벌이다. 두 벌을 합치면 원본의 글자와 같고 서로 겹치지 않는다.

- 핵심 벌(`core/<서체>-<굵기>-core.woff2`)에는 화면이 그리는 글자를 담는다. 보통 쪽은 이 가운데 네 벌(제목 700, 본문 400·500·700)만 받는다.
- 나머지 벌(`core/<서체>-<굵기>-rest.woff2`)에는 그 밖의 글자를 담는다. 브라우저는 별명처럼 핵심 벌에 없는 글자가 화면에 나올 때만 받는다. 글자의 범위(`unicode-range`)는 `components/newyear/fonts-rest.ts` 에 있다.
- 핵심 벌의 글자 목록은 `core/<서체>-<굵기>.txt` 다. 세 가지를 더한 것이다: 개발 서버의 한국어·영어 화면이 그린 글자, 화면을 다 열 수 없는 글(산통 시조, 그림에만 쓰는 글, 파는 날에야 나오는 소원지 글)의 글자, 한국어 자료에 자주 나오는 글자.
- 핵심 벌에는 브라우저가 스스로 켜는 글꼴 기능과 `tabular-nums` 만 남겼다. `small-caps` 같은 다른 기능을 새로 쓰려면 `scripts/fonts/core.mts` 의 `CORE_FEATURES` 에 더한다.
- 제목 글꼴의 굵기는 400·500·700 뿐이다. 다른 굵기를 쓰면 가까운 굵기로 그려진다.

**글을 많이 더한 뒤에는 다시 만든다.** 다시 만들지 않아도 글자는 그대로 보이지만 그 쪽은 나머지 벌까지 받아 느려진다.

```
# 개발 서버를 켜 두고(언어 스위치는 ko,en 을 켠다) 글자 목록부터 다시 만든다. 10분쯤 걸린다.
corepack pnpm --filter @crossfate/web fonts:core --server=http://localhost:3000
# 저장소의 글자 목록만으로 글꼴을 다시 만든다. 서버가 없어도 된다.
corepack pnpm --filter @crossfate/web fonts:core --from-lists
```

HarfBuzz 의 `hb-subset` 15.2.0 이 있어야 한다. 크기 한도(핵심 여섯 벌 390KB, 보통 쪽 네 벌 300KB)를 넘으면 명령이 실패로 끝난다. 그때는 화면에 그대로 나오지 않는 자료가 더 있는지 보고 `scripts/fonts/corpus.mts` 의 `SKIP` 에 더한다. 그래도 넘으면 `scripts/fonts/core.mts` 의 `FREQUENT` 를 줄인다. 잦은 글자는 거의 다 화면에 나와서 이 수를 줄여도 1KB 가 채 줄지 않는다.
`hb-subset` 에 woff2 를 바로 주지 않는다. FreeType 으로 열면(`--face-loader=ft`) 맨 마지막 글리프가 빠진다. Gothic A1 에서는 「랗」 의 받침이고 Hahmlet 에서는 굵기 500·700 의 「₩」 다. `fonts:core` 와 `og:fonts` 는 원본을 `scripts/fonts/woff2.mts` 의 `toTtf` 로 먼저 푼다. 아래에 적은 손 명령은 이 두 글자를 담지 않을 때만 쓴다.

서버를 도는 명령은 지어낸 사람으로 결과를 만든다. 그래서 이 기기의 개발 서버가 아닌 주소를 주면 공개 쪽만 연다.

## 한 화면이나 그림에만 쓰는 조각

유형 이름이나 공유 이미지 문구를 바꿔 `hahmlet-700-og-title.ttf` 에 글자가 빠지면 `components/og/__tests__/og-title-font.test.ts` 가 알려 준다. 그 글자를 더해 `pyftsubset` 으로 다시 뽑는다. 빠진 채로 두면 `next/og` 가 그 글자를 구글 글꼴 서버에 묻는다.

`hahmlet-700-og-title.ttf` 는 `hahmlet-var.woff2` 에서 통째로 다시 뽑지 않는다. 그 원본에는 베트남어 글자가 없어 다시 뽑으면 베트남어 그림의 글자가 빠진다. 2026-12-26 에 궁합 등급과 카드 줄에 쓰는 열한 글자(격·끼·돈·락·명·볼·설·슷·엔·정·척)를 더할 때는 새 글자만 옮겨 넣었다. 먼저 `hb-subset --face-loader=ft --no-hinting hahmlet-var.woff2 --unicodes=<새 글자> --variations="wght=700" -o new.ttf` 로 새 글자만 뽑는다. 그다음 fontTools 4.60.1 로 새 글자의 윤곽선과 너비와 글자표(cmap)를 옛 파일에 옮긴다. 옛 글자와 글자 사이 간격은 건드리지 않는다. fontTools 는 저장소에 없으니 쓰기 전에 설치 허락을 받는다. 글을 고칠 수 있으면 이미 있는 글자로 된 낱말을 먼저 고른다.

공유 이미지가 그릴 때 자기 주소에서 받는 글꼴은 `public/og-fonts/` 에 있다. 모두 굵기 700 이고 `og:fonts`(`scripts/og-fonts/build.mts`)가 만든다. 원본 전체를 Google Fonts 에서 받아 이 기기에서 `hb-subset` 으로 자른다. 공유 이미지 글에 새 글자가 나오면 `server/newyear/__tests__/og-own-fonts.test.ts` 가 알려 준다.

| 파일 | 원본과 담은 글자 | 쓰는 곳 | 라이선스 |
|---|---|---|---|
| `gothic-a1-700.ttf` | `gothic-a1-700.woff2` 를 그대로 푼 것 | 별명, 신년 그림의 한국어 본문 | `OFL-gothic-a1.txt` |
| `noto-sans-jp-700.ttf` | Noto Sans JP. 가나, 상용한자와 인명용 한자(Unicode Unihan), 라틴·베트남어 글자, 별·하트 기호 | 일본어 그림의 글, 가나·한자·베트남어 별명 | `OFL-noto-sans-jp.txt` |
| `noto-sans-tc-700.ttf` | Noto Sans TC. 번체 그림에 나오는 글자만 | 번체 그림의 글 | `OFL-noto-sans-tc.txt` |
| `noto-sans-thai-700.ttf` | Noto Sans Thai. 태국 글자 전체와 ASCII, 부호를 제자리에 놓은 글리프(개인 영역) | 태국어 그림의 글, 태국어 별명 | `OFL-noto-sans-thai.txt` |

`next/og` 는 태국어 성조 부호를 제자리로 올리지 않아 윗모음에 파묻는다. 그래서 자리를 옮긴 글리프를 태국어 글꼴의 개인 영역에 넣고 그리기 직전에 글을 바꾼다(`components/og/og-element.ts`). 새 공유 이미지를 만들 때도 요소를 `ogElement` 에 거쳐 `ImageResponse` 에 넘긴다. 글꼴과 표(`server/newyear/thai-og-marks.json`)는 `corepack pnpm --filter @crossfate/web og:fonts --thai-marks` 가 함께 만든다. 아무것도 받지 않고 `hb-shape` 만 쓴다.

`hahmlet-400-greetings.ttf` 에 빠진 글자는 `components/newyear/__tests__/newyear-greetings-abroad.test.tsx` 가 알려 준다. 글자를 파일(`hangul.txt`)에 모아 HarfBuzz 로 다시 뽑는다. 밖에서 받지 않는다: `hb-subset --face-loader=ft --no-hinting hahmlet-var.woff2 --text-file=hangul.txt --variations="wght=400" -o hahmlet-400-greetings.ttf`

`hahmlet-700-what-to-call.ttf` 에 빠진 글자는 `components/what-to-call/__tests__/what-to-call-page.test.tsx` 가 알려 준다. 위와 같은 방법으로 `--variations="wght=700"` 을 주고 다시 뽑는다.

다른 언어의 산통 공유 그림 글꼴은 그림을 만드는 `scripts/omikuji-grade-preview/` 에 있다. 모두 굵기 700 이고 카드에 쓰는 글자만 남겼다. 만들 때만 읽고 화면에는 싣지 않는다.

| 파일 | 원본 | 라이선스 |
|---|---|---|
| `noto-serif-jp-700-santong.ttf` | Noto Serif JP | `OFL-noto-serif-jp.txt` |
| `noto-serif-tc-700-santong.ttf` | Noto Serif TC | `OFL-noto-serif-tc.txt` |
| `noto-serif-thai-700-santong.ttf` | Noto Serif Thai | `OFL-noto-serif-thai.txt` |
| `hahmlet-700-santong-vi.ttf` | Hahmlet | `OFL-hahmlet.txt` |

공개 페이지 공유 그림(`public/og/`)의 글꼴은 `scripts/share-preview/fonts/<언어>.ttf` 다. 한국어·영어·베트남어는 Hahmlet, 일본어는 Noto Serif JP, 번체는 Noto Serif TC, 태국어는 Noto Serif Thai 이고 모두 굵기 700, SIL OFL 1.1 이다. 그림에 쓰는 글자만 담았고 새 글자가 나오면 `share:previews` 가 다시 받는다.

연하장 화면에 펼쳐 둔 완성된 카드(`public/newyear/cards/`)도 만들 때만 글꼴을 읽는다. 일본어와 태국어는 `public/og-fonts/` 의 Noto Sans JP·Noto Sans Thai 를 쓰고 번체는 `scripts/newyear-cards/noto-sans-tc-700-cards.ttf` 를 쓴다. 뒤의 것은 Noto Sans TC 700(`OFL-noto-sans-tc.txt`)에서 번체 인사말 서른여섯 개의 글자만 `hb-subset --text-file=<글자 파일> --no-hinting` 으로 뽑았다. 이 세 언어에서 글꼴에 없는 글자가 나오면 `newyear:cards` 가 그 글자를 적고 멈춘다.

지방 종이의 글자는 글꼴 대신 윤곽선(`content/jesa/jibang-glyphs.json`, 본관은 `jibang-clan-glyphs.json`)으로 그린다. 같은 명령이 한글은 Hahmlet 500, 한자는 Noto Serif KR 500 에서 뽑는다. 본관 표를 바꾸면 다시 돌린다. 빠진 글자는 `lib/jibang/__tests__/paper.test.ts` 가 알려 준다.

입춘첩(`/jeolgi/ipchun`)의 글자도 윤곽선(`content/ipchun/glyphs/`)으로 그린다. 한글 여덟 자는 Hahmlet 700, 한자 스물두 자는 Yuji Boku 에서 뽑았다. Yuji Boku 는 SIL OFL 1.1 이고 라이선스 글은 `OFL-yuji-boku.txt` 다. 글꼴 파일(8.1MB)은 저장소에 두지 않는다. 2026-12-27 에 `google/fonts` 의 `ofl/yujiboku/YujiBoku-Regular.ttf` 를 받아 `ipchun:glyphs --font=<그 파일의 절대 경로>` 로 뽑았다. 글귀를 더해 새 한자가 나오면 받아서 다시 돌리고 `ipchun:files` 와 `share:previews` 를 이어서 돌린다.

달력 인쇄본(`public/calendar/2027/*.pdf`·`*.png`)의 글꼴은 저장소에 두지 않는다. `calendar:files` 가 만들 때만 Google Fonts 에서 받고 PDF 에는 쓰인 글자만 실린다. 제목·본문 차례로 한국어·영어는 Hahmlet·Gothic A1, 일본어는 Noto Serif JP·Noto Sans JP, 번체는 Noto Serif TC·Noto Sans TC, 태국어는 Noto Serif Thai·Noto Sans Thai, 베트남어는 Hahmlet·Noto Sans 다. 모두 SIL OFL 1.1 이라 문서에 넣어 나눠 줄 수 있다(2026-12-25 확인).

산통 그림의 뒤 세 글꼴은 2026-12-25 에 Google Fonts CSS API 의 `text=` 로 받았다. 등급 이름이나 공유 그림 문구를 바꿔 글자가 빠지면 `components/omikuji/__tests__/` 의 언어별 문구 시험이 알려 준다.
