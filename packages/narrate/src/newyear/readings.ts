/**
 * 토정비결 괘 글과 띠별 신년 글(ADR-0072 2절 7).
 *
 * 괘 글은 상괘별 파일 여덟에 있고 여기서 하나로 모은다. 상괘 5~8 은 아직 비어 있어 그 괘를 찾으면 오류 결과가 나간다.
 */

import type { SamjaeStage } from "@crossfate/engines";

import { TOJEONG_READINGS_1 } from "./tojeong-1";
import { TOJEONG_READINGS_2 } from "./tojeong-2";
import { TOJEONG_READINGS_3 } from "./tojeong-3";
import { TOJEONG_READINGS_4 } from "./tojeong-4";
import { TOJEONG_READINGS_5 } from "./tojeong-5";
import { TOJEONG_READINGS_6 } from "./tojeong-6";
import { TOJEONG_READINGS_7 } from "./tojeong-7";
import { TOJEONG_READINGS_8 } from "./tojeong-8";
import type { TojeongReading } from "./types";

export type { TojeongReading } from "./types";

/** 괘 키(「811」 꼴)로 찾는 글. */
export const TOJEONG_READINGS: Readonly<Record<string, TojeongReading>> = {
  ...TOJEONG_READINGS_1,
  ...TOJEONG_READINGS_2,
  ...TOJEONG_READINGS_3,
  ...TOJEONG_READINGS_4,
  ...TOJEONG_READINGS_5,
  ...TOJEONG_READINGS_6,
  ...TOJEONG_READINGS_7,
  ...TOJEONG_READINGS_8,
};

/** 해마다 띠 글 열둘. 자부터 해까지 지지 순서다. */
export const DDI_YEAR_READINGS: Readonly<Record<number, readonly string[]>> = {
  2027: [
    "쥐띠의 2027년은 말수를 줄이고 귀를 여는 쪽이 편해요. 봄에는 남의 부탁을 듣다가 내 할 일이 밀리기 쉬워요. 여름에 오래 못 본 사람이 먼저 안부를 물어 와요. 가을에는 모아 둔 메모와 영수증이 뜻밖에 쓸모가 있어요. 겨울 모임에서는 끝까지 남기보다 일찍 일어나는 날이 더 즐거워요.",
    "소띠는 2027년에 하던 방식을 한 번 바꿔 보게 돼요. 봄에 의견이 다른 사람과 한 조가 되고 처음 몇 주는 답답해요. 여름쯤 서로 잘하는 일을 나누면 말다툼이 줄어요. 가을에는 혼자 하던 일을 남에게 가르쳐 줄 자리가 생겨요. 겨울에 달력을 넘겨 보면 새로 익힌 일이 두세 가지는 적혀 있어요.",
    "호랑이띠에게 2027년은 앞장서던 걸음을 옆 사람과 맞추는 해예요. 이른 봄에 벌인 일은 셋 가운데 하나만 골라도 바빠요. 여름에는 먼저 전화한 약속이 재미있는 자리로 이어져요. 가을에 후배나 동생이 고민을 들고 찾아와요. 겨울에는 못 끝낸 일을 솔직히 말하고 날짜를 다시 잡아 보세요.",
    "토끼띠는 2027년에 마음 맞는 사람을 여럿 만나요. 봄에 들어간 모임에서 말이 잘 통하는 짝이 생겨요. 여름에는 약속이 겹치니 두 번에 한 번은 쉬어도 돼요. 가을에 함께 만든 결과물을 남 앞에 내놓을 일이 있어요. 겨울에는 고마운 사람 이름을 적어 보고 짧은 편지라도 건네 보세요.",
    "용띠의 2027년은 크게 말한 계획을 작게 쪼개는 해예요. 봄에 세운 목표는 한 주 단위로 나눠야 손이 가요. 여름에는 구경만 하던 일을 직접 맡게 돼요. 가을에 누가 진행 상황을 물으면 된 만큼만 보여 줘도 충분해요. 겨울에는 처음 계획과 달라진 부분이 오히려 이야깃거리가 돼요.",
    "뱀띠는 2027년에 혼자 알고 있던 것을 꺼내 놓게 돼요. 봄에는 회의나 모임에서 짧게 던진 한마디가 채택돼요. 여름에 맡는 일이 늘어나니 마감 날짜부터 물어보세요. 가을에는 예전에 배우다 만 것을 다시 펼치기 좋아요. 겨울이 되면 믿고 속을 털어놓을 사람이 한 명 더 생겨 있어요.",
    "말띠의 2027년은 바깥에서 보내는 날이 많아요. 봄에 다녀온 짧은 나들이가 새 취미의 시작이 돼요. 여름에는 손발이 잘 맞는 사람이 나타나 일이 빨리 끝나요. 가을에 집을 비우는 날이 이어지면 식구들이 서운해해요. 겨울에는 한자리에 앉아 사진을 고르며 한 해를 천천히 돌아보세요.",
    "양띠는 2027년에 자기 띠의 해를 맞아요. 열두 해 전에 무엇을 좋아했는지 떠올려 보면 올해 고를 일이 보여요. 봄에는 옷장이나 책상처럼 가까운 자리부터 바뀌어요. 여름에 남들이 골라 준 것과 내가 고른 것이 달라 망설여요. 가을과 겨울에는 내가 고른 쪽을 하나씩 해 보는 날이 이어져요.",
    "원숭이띠의 2027년은 재미로 시작한 일이 오래가는 해예요. 봄에 친구를 따라간 자리에서 새로운 도구나 놀이를 배워요. 여름에는 농담이 길어져 상대가 말을 못 꺼내는 날이 있어요. 가을에 손에 익은 재주로 누군가를 도와주게 돼요. 겨울에는 벌여 놓은 것 가운데 계속할 두 가지를 정해 보세요.",
    "닭띠는 2027년에 꼼꼼함을 어디에 쓸지 고르게 돼요. 봄에는 남이 놓친 날짜나 숫자를 먼저 찾아내요. 여름에 모든 일을 직접 챙기려다 저녁이 짧아져요. 가을에는 믿을 만한 사람에게 절반을 넘겨도 일이 잘 돌아가요. 겨울에 비워 둔 주말 하루가 올해 가장 기억에 남는 날이 돼요.",
    "개띠의 2027년은 의리와 내 시간 사이에서 저울질하는 해예요. 봄에 친한 사람의 이사나 행사를 돕느라 주말이 차요. 여름에는 거절 한 번을 어렵게 꺼내는데 상대는 금방 알아들어요. 가을에 예전에 도와준 사람이 거꾸로 손을 내밀어요. 겨울에는 나를 위한 약속을 먼저 적어 두세요.",
    "돼지띠는 2027년에 사람들과 둘러앉는 일이 많아요. 봄에 밥 한 끼 하자던 말이 진짜 약속이 돼요. 여름에는 좋아하는 일을 같이할 짝을 만나요. 가을에 계산을 도맡다가 지갑이 얇아지니 차례를 정하는 편이 좋아요. 겨울에는 한 해 동안 자주 만난 세 사람과 다음 여행을 의논하게 돼요.",
  ],
};

export const SAMJAE_STAGE_TEXTS: Readonly<Record<SamjaeStage, string>> = {
  none: "이 해는 삼재 아님으로 나와요. 삼재는 띠마다 열두 해에 한 번씩 세 해 동안 이어진다고 전해 오는 옛 셈법이에요. 이 띠는 그 세 해에 들지 않아요.",
  deul: "이 해는 들삼재예요. 삼재로 꼽는 세 해 가운데 첫해를 부르는 이름이에요. 집 안을 한 번 둘러보고 묵은 약속을 챙기는 때로 삼아 보세요. 새로 벌일 일이 있으면 순서를 적어 두고 하나씩 시작해 보세요.",
  nul: "이 해는 눌삼재예요. 세 해 중 두 번째 해이고 머물러 있다는 뜻으로 붙은 이름이에요. 하던 일을 이어 가면서 빠뜨린 것이 없는지 살피는 해로 여기면 돼요. 쉬는 날을 미리 달력에 표시해 두면 한결 느긋해요.",
  nal: "이 해는 날삼재예요. 세 해 가운데 마지막 해이고 나간다는 뜻으로 붙은 이름이에요. 지난 두 해에 미뤄 둔 일을 하나씩 마무리하기 좋은 때로 여겨 보세요. 한 해가 끝날 때 가까운 사람과 밥 한 끼 나누며 매듭을 지어도 좋아요.",
};

/** 입춘 기준 띠와 설 기준 띠가 다를 때 붙는 글. */
export const BASIS_SPLIT_TEXT: string =
  "태어난 날이 입춘과 설 사이에 있어서 띠가 둘로 나와요. 입춘에 해가 바뀐다고 세는 방식과 설에 해가 바뀐다고 세는 방식이 함께 쓰이기 때문이에요. 집에서 불러 온 띠가 있으면 그 띠의 글을 먼저 읽어 보세요.";

export const TOJEONG_BASIS_TEXT: string =
  "토정비결은 음력 생일과 세는나이로 괘를 찾아요. 상괘는 세는나이에 보려는 해의 태세수를 더해 8로 나눈 나머지예요. 중괘는 보려는 해에서 태어난 달의 날수에 월건수를 더해 6으로 나눈 나머지예요. 하괘는 태어난 날에 일진수를 더해 3으로 나눈 나머지예요. 나머지가 없으면 나눈 수를 그대로 써요. 날수와 태세와 월건과 일진은 모두 보려는 해의 달력에서 찾아요.";

export const DDI_BASIS_TEXT: string =
  "띠가 바뀌는 날은 두 가지로 세요. 하나는 봄이 시작되는 입춘이고 다른 하나는 음력 첫날인 설이에요. 두 날짜 사이에 태어난 사람은 어느 쪽을 쓰느냐에 따라 띠가 달라져요. 그래서 두 기준으로 모두 셈해서 보여 드려요.";

export const NEWYEAR_DISCLAIMER: string =
  "옛 셈법을 바탕으로 새로 지은 오락용 글이에요. 재미로 읽고 가볍게 참고해 주세요.";

export type NewyearTextError = "no_text_for_year" | "unknown_gua";

/** 괘 키로 글을 찾는다. 없는 괘면 `unknown_gua` 다. */
export function tojeongReading(
  guaKey: string,
):
  | { ok: true; reading: TojeongReading; basisText: string; disclaimer: string }
  | { ok: false; error: NewyearTextError } {
  // 「constructor」 처럼 객체가 물려받은 이름을 글로 잘못 찾지 않게 자기 키인지 먼저 본다.
  const reading = Object.hasOwn(TOJEONG_READINGS, guaKey) ? TOJEONG_READINGS[guaKey] : undefined;
  if (reading === undefined) return { ok: false, error: "unknown_gua" };
  return { ok: true, reading, basisText: TOJEONG_BASIS_TEXT, disclaimer: NEWYEAR_DISCLAIMER };
}

/** 띠와 해로 글을 찾는다. 글이 없는 해면 `no_text_for_year` 다. `splitText` 는 두 기준의 띠가 같으면 null 이다. */
export function ddiYearReading(
  ddiBranch: number,
  year: number,
  stage: SamjaeStage,
  split: boolean,
):
  | {
      ok: true;
      yearText: string;
      samjaeText: string;
      splitText: string | null;
      basisText: string;
      disclaimer: string;
    }
  | { ok: false; error: NewyearTextError } {
  const yearText = DDI_YEAR_READINGS[year]?.[ddiBranch];
  if (yearText === undefined) return { ok: false, error: "no_text_for_year" };
  return {
    ok: true,
    yearText,
    samjaeText: SAMJAE_STAGE_TEXTS[stage],
    splitText: split ? BASIS_SPLIT_TEXT : null,
    basisText: DDI_BASIS_TEXT,
    disclaimer: NEWYEAR_DISCLAIMER,
  };
}

/** 신년 글 전부. 겹침과 금지 낱말을 검사할 때 쓴다. */
export function listNewyearTexts(): readonly string[] {
  return [
    ...Object.values(TOJEONG_READINGS).flatMap(({ overview, months }) => [overview, ...months]),
    ...Object.values(DDI_YEAR_READINGS).flat(),
    ...Object.values(SAMJAE_STAGE_TEXTS),
    BASIS_SPLIT_TEXT,
    TOJEONG_BASIS_TEXT,
    DDI_BASIS_TEXT,
    NEWYEAR_DISCLAIMER,
  ];
}
