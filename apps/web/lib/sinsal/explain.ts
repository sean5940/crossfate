/** 결과를 말로 옮긴다. 크게 말하는 답 하나와 어떤 줄로 찾았는지다. */
import {
  ganjiOf,
  type Branch,
  type SinsalId,
  type SinsalPillars,
  type SinsalResult,
  type SinsalVerdict,
  type SinsalWay,
  type Spot,
  type Stem,
} from "@crossfate/engines/sinsal";

import { josa, letterName, letterNames, PILLAR_WORDS, spotWords } from "./words";

const VERDICT_WORDS: Readonly<Record<Exclude<SinsalVerdict, "few">, string>> = { yes: "있어요", no: "없어요", split: "갈려요" };

const COUNTS = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟"] as const;

/** 크게 말하는 답이다. 현침살만 글자 수로 답한다. */
export function verdictWords({ id, verdict, spots }: SinsalResult): string {
  if (id === "hyeonchim" && spots.length > 0) return `${COUNTS[spots.length]} 글자 있어요`;
  return verdict === "few" ? "있어요" : VERDICT_WORDS[verdict];
}

/** 패를 뒤집고 공유 그림에 담는 답이다. 갈리는 이름은 있다고 보는 책이 있어 함께 담는다. */
export const isHeld = ({ verdict }: Pick<SinsalResult, "verdict">): boolean => verdict === "yes" || verdict === "split";

export interface WayLine {
  key: string;
  /** 「태어난 해로 찾으면」 처럼 어느 기준인지다. */
  name: string;
  found: boolean;
  text: string;
}

const letterAt = (pillars: SinsalPillars, { at, part }: Spot): string => letterName(pillars[at]![part] as Stem | Branch, part);

/** 「달의 아래 글자와 시의 아래 글자」 다. */
const places = (spots: readonly Spot[]): string => spots.map(spotWords).reduce((before, next) => `${josa(before, "과")} ${next}`);

/** 해·날의 지지나 날의 천간에서 출발하는 길이다. */
function fromWay(pillars: SinsalPillars, { from, looks, found }: SinsalWay): string {
  if (from === null) throw new Error("출발하는 자리가 없는 길이다");
  const base = `태어난 ${PILLAR_WORDS[from.at]}의 ${from.part === "stem" ? "천간이" : "지지가"} ${josa(letterAt(pillars, from), "이라")}`;
  if (looks.length === 0) return `${base} 찾을 글자가 없어요.`;
  const wanted = josa(letterNames(looks), "을");
  if (found.length === 0) return `${base} ${wanted} 찾아요. ${from.part === "stem" ? "아래 글자" : "나머지 아래 글자"}에는 없어요.`;
  const letters = [...new Set(found.map((spot) => letterAt(pillars, spot)))];
  return `${base} ${wanted} 찾아요. ${josa(places(found), "이")} ${josa(letters.join("·"), "이에요")}.`;
}

/** 대표 표와 글자가 다른 책이다. 엔진의 길 이름과 짝을 이룬다. */
const OTHER_BOOK: Partial<Record<SinsalId, { key: string; name: string }>> = {
  cheoneul: { key: "song", name: "『신봉통고』의 노래로 찾으면" },
  taegeuk: { key: "song", name: "『오행정기』의 노래를 글자대로 읽으면" },
  hongyeom: { key: "sammyeong", name: "『삼명통회』로 찾으면" },
  yangin: { key: "all", name: "음의 천간까지 세면" },
};

function dayStemLines({ id, ways }: SinsalResult, pillars: SinsalPillars): WayLine[] {
  const main = ways[0]!;
  const lines = [{ key: "main", name: "날의 천간으로 찾으면", found: main.found.length > 0, text: fromWay(pillars, main) }];
  const book = OTHER_BOOK[id];
  const other = ways.find(({ key }) => key === book?.key);
  if (!book || !other || other.looks.join() === main.looks.join()) return lines;
  return [...lines, { key: other.key, name: book.name, found: other.found.length > 0, text: fromWay(pillars, other) }];
}

const GOEGANG_LISTS = [
  { key: "old", name: "옛 책으로 보면", list: "옛 책이 든 네 날" },
  { key: "modern", name: "요즘 목록으로 보면", list: "요즘 많이 쓰는 네 날" },
  { key: "widest", name: "가장 넓게 보면", list: "여섯 날을 다 넣은 목록" },
] as const;

function goegangLines({ verdict, ways }: SinsalResult, pillars: SinsalPillars): WayLine[] {
  const day = ganjiOf(pillars.day);
  if (verdict !== "split") {
    const found = verdict === "yes";
    return [{ key: "day", name: "날 기둥을 보면", found, text: `태어난 날 기둥이 ${josa(day, "이에요")}. ${found ? "어느 책으로 봐도 괴강 날이에요." : "괴강 날 여섯에 들지 않아요."}` }];
  }
  return GOEGANG_LISTS.map(({ key, name, list }) => {
    const found = ways.some((way) => way.key === key && way.found.length > 0);
    return { key, name, found, text: `${list}에 ${josa(day, "이")} ${found ? "들어 있어요" : "없어요"}.` };
  });
}

function countLine({ ways }: SinsalResult, pillars: SinsalPillars): WayLine {
  const { found } = ways[0]!;
  const all = pillars.hour === null ? "여섯" : "여덟";
  const text =
    found.length === 0
      ? `${all} 글자에 바늘 모양 글자가 없어요.`
      : `${all} 글자 가운데 ${found.length}개예요. ${found.map((spot) => `${PILLAR_WORDS[spot.at]}의 ${letterAt(pillars, spot)}`).join(", ")}.`;
  return { key: "count", name: "글자를 세면", found: found.length > 0, text };
}

function pairLines({ id, pairs = [] }: SinsalResult, pillars: SinsalPillars): WayLine[] {
  if (pairs.length === 0) {
    return [{ key: "none", name: "둘씩 맞춰 보면", found: false, text: `아래 글자 ${pillars.hour === null ? "셋" : "넷"}에 짝이 되는 글자가 없어요.` }];
  }
  return pairs.map(({ a, b, adjacent }) => {
    const [one, two] = [a, b].map((at) => letterName(pillars[at]!.branch, "branch")) as [string, string];
    const apart = id === "gwimun" ? "떨어진 두 기둥이라 세지 않는 책도 있어요." : "떨어진 두 기둥이에요.";
    return {
      key: `${a}.${b}`,
      name: `${josa(PILLAR_WORDS[a], "과")} ${josa(PILLAR_WORDS[b], "을")} 맞추면`,
      found: true,
      text: `${josa(one, "과")} ${josa(two, "이")} 짝이에요. ${adjacent ? "바로 옆에 붙은 두 기둥이에요." : apart}`,
    };
  });
}

/** 어떤 줄로 찾았는지다. 기준이 둘이면 나란히 보일 두 줄이다. */
export function wayLines(result: SinsalResult, pillars: SinsalPillars): readonly WayLine[] {
  if (result.id === "goegang") return goegangLines(result, pillars);
  if (result.id === "hyeonchim") return [countLine(result, pillars)];
  if (result.pairs) return pairLines(result, pillars);
  if (result.ways[0]!.from?.part === "stem") return dayStemLines(result, pillars);
  return result.ways.map((way) => ({
    key: way.key,
    name: `태어난 ${PILLAR_WORDS[way.from!.at]}로 찾으면`,
    found: way.found.length > 0,
    text: fromWay(pillars, way),
  }));
}

/** 답 아래에 붙는 한마디다. 그 밖에 알릴 것이 없으면 비운다. */
export function verdictNote({ id, verdict, differs, overlap }: SinsalResult): string | null {
  if (verdict === "split") return id === "goegang" ? "괴강 날로 넣는 책과 넣지 않는 책이 있어요." : "해와 날 가운데 한쪽에서만 찾았어요. 어느 쪽을 보는지는 책마다 달라요.";
  if (id === "hyeonchim" && verdict !== "no") return verdict === "yes" ? "옛 책이 말한 서너 글자를 채웠어요." : "옛 책은 서너 글자일 때를 현침이라 했어요.";
  if (overlap && overlap.length > 0) return `${overlap.map((at) => PILLAR_WORDS[at]).join("·")} 기둥에도 괴강 간지가 있어요.`;
  if (differs && OTHER_BOOK[id]) return "책마다 글자가 달라서 답도 달라져요.";
  return null;
}

/** 찾은 자리를 짧게 적는다. 「달의 오」, 두 글자가 붙은 간지면 「날 기둥 경진」, 짝이면 「해와 날의 자·미」 다. */
export function shortSpot({ id, spots, pairs }: SinsalResult, pillars: SinsalPillars): string {
  const [pair] = pairs ?? [];
  if (pair) return `${josa(PILLAR_WORDS[pair.a], "과")} ${PILLAR_WORDS[pair.b]}의 ${letterName(pillars[pair.a]!.branch, "branch")}·${letterName(pillars[pair.b]!.branch, "branch")}`;
  if (id === "hyeonchim") return `${COUNTS[spots.length]} 글자`;
  const whole = (at: Spot["at"]) => spots.filter((spot) => spot.at === at).length === 2;
  return spots
    .filter(({ at, part }) => part === "stem" || !whole(at))
    .map((spot) => (whole(spot.at) ? `${PILLAR_WORDS[spot.at]} 기둥 ${ganjiOf(pillars[spot.at]!)}` : `${PILLAR_WORDS[spot.at]}의 ${letterAt(pillars, spot)}`))
    .join(", ");
}

/** 패 아래의 한 줄이다. 갈리는 패는 갈린다는 말을 앞에 둔다. */
export function cardLine(result: SinsalResult, pillars: SinsalPillars): string {
  if (result.verdict === "no") return "없어요";
  if (result.verdict === "few") return `${shortSpot(result, pillars)}만 있어요`;
  return result.verdict === "split" ? `갈려요, ${shortSpot(result, pillars)}` : shortSpot(result, pillars);
}
