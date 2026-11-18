// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  OMIKUJI_BURN_COPY_KO,
  OMIKUJI_DRAW_COPY_KO,
  OMIKUJI_RESULT_COPY_KO,
  OMIKUJI_SHARED_COPY_KO,
} from "@/components/omikuji/copy";
import {
  OMIKUJI_SOUND_SRC,
  OPEN_VIBRATION_PATTERN,
  SHAKE_CUE_INTERVAL_MS,
  SHAKE_VIBRATION_MS,
  SOUND_PREF_KEY,
  SOUND_VOLUME,
} from "@/components/omikuji/sound";
import { uxKeyI2 } from "@/components/omikuji/ux-key";

import {
  OMIKUJI_BURNED_PREVIEW_PATH,
  OMIKUJI_PREVIEW_SIZE,
  OMIKUJI_PREVIEW_VERSION,
  OMIKUJI_SHARE_QUERY,
  formatDrawDateKo,
  omikujiPreviewPath,
  omikujiSharePath,
  omikujiShareUrl,
} from "../paths";
import { SHARE_ID_LENGTH, SHARE_ID_PATTERN, newShareId } from "../share-id";
import { BURN_FORBIDDEN_TERMS, BURN_TIME_PATTERN, burnCopyViolations } from "../verses";

describe("공유 ID", () => {
  it("omikuji share id format", () => {
    const ids = Array.from({ length: 10_000 }, () => newShareId());
    expect(ids.every((id) => SHARE_ID_PATTERN.test(id))).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("공유 ID 1만 개에는 62글자(0-9A-Za-z)가 모두 나온다", () => {
    const seen = new Set(Array.from({ length: 10_000 }, () => newShareId()).join(""));
    const all = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    expect([...all].filter((char) => !seen.has(char))).toEqual([]);
  });

  it("꼴 검사는 12자 base62 만 받고 11자·13자·기호·빈 글은 거절한다", () => {
    expect(SHARE_ID_LENGTH).toBe(12);
    expect(SHARE_ID_PATTERN.test("k7Qm2xPa9cZZ")).toBe(true);
    expect(SHARE_ID_PATTERN.test("k7Qm2xPa9cZ")).toBe(false);
    expect(SHARE_ID_PATTERN.test("k7Qm2xPa9cZZZ")).toBe(false);
    expect(SHARE_ID_PATTERN.test("k7Qm2xPa9c-Z")).toBe(false);
    expect(SHARE_ID_PATTERN.test("")).toBe(false);
  });
});

describe("공유 주소와 날짜 줄", () => {
  it("공유 주소는 공유 페이지 경로에 유입 표시를 붙이고 뽑기 토큰·ID 를 싣지 않는다", () => {
    expect(omikujiSharePath("k7Qm2xPa9cZZ")).toBe("/omikuji/s/k7Qm2xPa9cZZ");
    expect(OMIKUJI_SHARE_QUERY).toBe("utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i2");
    expect(omikujiShareUrl("https://x.example", "k7Qm2xPa9cZZ")).toBe(
      "https://x.example/omikuji/s/k7Qm2xPa9cZZ?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i2",
    );
  });

  it("미리보기 경로는 판 이름·단계·글 번호로 만들고 재 상태는 burned.png 다", () => {
    expect(OMIKUJI_PREVIEW_VERSION).toBe("v1");
    expect(OMIKUJI_PREVIEW_SIZE).toEqual({ width: 800, height: 400 });
    expect(omikujiPreviewPath("daehyung", 7)).toBe("/omikuji/og/v1/daehyung-7.png");
    expect(OMIKUJI_BURNED_PREVIEW_PATH).toBe("/omikuji/og/v1/burned.png");
  });

  it("날짜가 1일이면 '1일', 두 자리 달·일이면 그대로 쓴다", () => {
    expect(formatDrawDateKo("2026-12-01")).toBe("2026년 12월 1일에 뽑은 운세");
    expect(formatDrawDateKo("2026-01-09")).toBe("2026년 1월 9일에 뽑은 운세");
    expect(formatDrawDateKo("2026-11-17")).toBe("2026년 11월 17일에 뽑은 운세");
  });
});

describe("뽑기 화면 Key 와 소리 상수", () => {
  it("화면 번호와 요소 이름으로 ux.omikuji_draw_i2 Key 를 만든다", () => {
    expect(uxKeyI2("02", "burn_block")).toBe("ux.omikuji_draw_i2.02.burn_block");
    expect(uxKeyI2("01", "sound_toggle")).toBe("ux.omikuji_draw_i2.01.sound_toggle");
    expect(uxKeyI2("03", "try_draw")).toBe("ux.omikuji_draw_i2.03.try_draw");
  });

  it("소리·진동 상수가 ADR-0041 2.7 의 값과 같다", () => {
    expect(SOUND_PREF_KEY).toBe("omikuji:sound");
    expect(OMIKUJI_SOUND_SRC).toEqual({ shake: "/omikuji/sound/shake.mp3", open: "/omikuji/sound/open.mp3" });
    expect(SOUND_VOLUME).toBe(0.6);
    expect(SHAKE_CUE_INTERVAL_MS).toBe(400);
    expect(SHAKE_VIBRATION_MS).toBe(30);
    expect(OPEN_VIBRATION_PATTERN).toEqual([60, 40, 60]);
  });
});

// 금지 낱말은 UX-omikuji-draw-i2-02 1절 둘째 목록(context/TASK-0a.md 3절 S4a 주)에서 글자째 옮겼다.
const EXPECTED_BURN_FORBIDDEN_TERMS = [
  "불길",
  "재앙",
  "화를 입",
  "조심하지 않으면",
  "큰일",
  "위험",
  "망하",
  "죽",
  "사고",
  "병",
  "저주",
  "액운",
  "지금 바로",
  "서둘러",
  "남은 시간",
  "곧 사라",
  "마감",
  "놓치",
  "오늘만",
  "안 태우면",
  "운이 바뀌",
  "나쁜 기운",
  "씻어",
  "막아",
];

describe("불태우기 문구 검사", () => {
  it("omikuji burn copy", () => {
    expect(burnCopyViolations(Object.values(OMIKUJI_BURN_COPY_KO))).toEqual([]);
    expect(burnCopyViolations(["30초 안에 태우세요"])).not.toEqual([]);
  });

  it("공유 페이지의 재 상태 문구에도 금지 낱말과 시간 꼴이 없다", () => {
    const { burnedTitle, burnedArtAlt, burnedNote, burnedPageTitle, burnedDescription } = OMIKUJI_SHARED_COPY_KO;
    expect(burnCopyViolations([burnedTitle, burnedArtAlt, burnedNote, burnedPageTitle, burnedDescription])).toEqual([]);
  });

  it("금지 낱말 목록은 브리프의 스물네 낱말과 같다", () => {
    expect(BURN_FORBIDDEN_TERMS).toEqual(EXPECTED_BURN_FORBIDDEN_TERMS);
  });

  it("금지 낱말이 하나라도 든 글은 그 낱말이 걸려 나온다", () => {
    const missed = EXPECTED_BURN_FORBIDDEN_TERMS.filter(
      (term) => !burnCopyViolations([`오늘은 ${term} 이야기를 하지 않아요`]).includes(term),
    );
    expect(missed).toEqual([]);
  });

  it("숫자 뒤에 초·분이 붙은 글은 공백이 있어도 시간 꼴로 걸린다", () => {
    expect(BURN_TIME_PATTERN.test("30초 안에 태우세요")).toBe(true);
    expect(burnCopyViolations(["5 분 뒤에 다시 와요"])).toEqual(["5 분"]);
  });

  it("숫자가 없는 초·분이나 다른 단위는 시간 꼴로 걸리지 않는다", () => {
    expect(burnCopyViolations(["몇 분 뒤에 다시 와요", "초대장 세 장", "광고 1편을 보세요"])).toEqual([]);
  });
});

// 기대값은 brief.md 4.1·4.2·4.3 「보이는 문구 절 원문」 표에서 글자째 옮겼다.
describe("불태우기·공유 페이지·소리 문구 값", () => {
  it("소리 토글과 링크 상자 이름이 화면 명세 표와 같다", () => {
    expect(OMIKUJI_DRAW_COPY_KO.soundToggle).toBe("소리·진동 켜기");
    expect(OMIKUJI_RESULT_COPY_KO.shareBoxLabel).toBe("친구에게 이 결과 보내기");
  });

  it("불태우기 문구 열세 칸이 결과 화면 명세 표와 글자까지 같다", () => {
    expect(OMIKUJI_BURN_COPY_KO).toEqual({
      offerTitle: "원하면 이 종이를 태워 보낼 수 있어요",
      notice:
        "광고 한 편을 끝까지 보면 이 결과가 적힌 종이가 타서 재가 돼요. 태우지 않아도 풀이는 그대로 볼 수 있어요.",
      button: "광고 보고 불태우기",
      checking: "광고 시청을 확인하고 있어요",
      failNotConfirmed: "광고 시청을 확인하지 못했어요. 다시 시도해 주세요.",
      failNotFinished: "광고를 끝까지 보지 않아 태우지 못했어요. 다시 시도해 주세요.",
      failOffline: "인터넷 연결이 끊겨 광고 시청을 확인하지 못했어요. 연결된 뒤 다시 시도해 주세요.",
      unavailable: "지금 볼 수 있는 광고가 없어요. 잠시 뒤에 다시 시도해 주세요.",
      retry: "다시 시도",
      burning: "종이를 태우고 있어요",
      burnedTitle: "태워 보낸 뽑기",
      burnedArtAlt: "재 그림: 타고 남은 화선지 재 몇 줌",
      burnedNote: "이 뽑기는 종이째 태워 재가 됐어요. 남은 하루는 가볍게 보내요.",
    });
  });

  it("공유 페이지 문구 칸이 공유 페이지 명세 표와 글자까지 같다", () => {
    const { pageTitle, description, ...fixed } = OMIKUJI_SHARED_COPY_KO;
    void pageTitle;
    void description;
    expect(fixed).toEqual({
      tryHint: "폰을 흔들어 하루 세 번, 내 오늘의 운세도 뽑을 수 있어요.",
      tryButton: "나도 뽑아 보기",
      burnedTitle: "태워 보낸 뽑기",
      burnedArtAlt: "재 그림: 타고 남은 화선지 재 몇 줌",
      burnedNote: "뽑은 사람이 이 종이를 태워 보내 재만 남았어요. 오늘의 운세는 직접 뽑아 보세요.",
      notFoundTitle: "이 뽑기를 찾을 수 없어요",
      notFoundMessage: "주소가 잘못됐거나 보관 기간이 지나 지워진 뽑기예요.",
      notFoundLink: "오늘의 운세 뽑으러 가기",
      burnedPageTitle: "태워 보낸 뽑기 - 교차운세",
      burnedDescription: "뽑은 사람이 태워 보낸 운세예요. 폰을 흔들어 나도 오늘의 운세를 뽑아 보세요.",
      previewFooter: "교차운세 crossfate.app",
    });
  });

  it("공유 페이지 제목과 설명 메타에 단계 이름이 들어간다", () => {
    expect(OMIKUJI_SHARED_COPY_KO.pageTitle("대운")).toBe("흔들어 뽑은 오늘의 운세 대운 - 교차운세");
    expect(OMIKUJI_SHARED_COPY_KO.description("대운")).toBe(
      "수묵화 위 시조 한 수로 받은 대운 풀이예요. 폰을 흔들어 나도 오늘의 운세를 뽑아 보세요.",
    );
  });
});
