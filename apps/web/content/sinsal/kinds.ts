/**
 * 서른두 이름의 표에 쓰는 글이다. 뜻 쪽이 있는 열둘은 `cards.ts` 의 이름표로 잇고 나머지는 규칙 한 줄만 적는다.
 * 찾는 글자는 여기에 적지 않는다. 엔진의 표에서 바로 꺼내 어긋날 일이 없다(`lib/sinsal/rule-table.ts`).
 */
import type { SinsalId } from "@crossfate/engines/sinsal";

export type SinsalGroup = "sign" | "dayStem" | "dayPillar" | "month" | "pair" | "count";

/** 무엇으로 찾는지다. 이 차례로 표를 나눈다. */
export const GROUP_LABELS: Readonly<Record<SinsalGroup, { name: string; note: string }>> = {
  sign: { name: "띠와 태어난 날의 지지로 찾아요", note: "열두 신살이에요. 원숭이·쥐·용처럼 세 띠가 한 묶음이라 찾는 글자가 같아요." },
  dayStem: { name: "태어난 날의 천간으로 찾아요", note: "날 기둥의 위 글자를 먼저 보고 아래 글자 넷에서 짝을 찾아요." },
  dayPillar: { name: "두 글자가 붙은 간지로 찾아요", note: "위아래 두 글자가 정해진 간지인지 봐요." },
  month: { name: "태어난 달로 찾아요", note: "절기로 나눈 달의 아래 글자에서 출발해요." },
  pair: { name: "두 글자의 짝으로 찾아요", note: "아래 글자 넷에서 둘씩 맞춰 봐요." },
  count: { name: "글자 수를 세요", note: "여덟 글자 전체를 봐요." },
};

export interface SinsalKind {
  name: string;
  group: SinsalGroup;
  /** 뜻 쪽이 있는 이름의 짧은 뜻이다. 패 아래에 놓는다. */
  short?: string;
  /** 뜻 쪽이 없는 이름의 규칙 한 줄이다. */
  rule?: string;
}

export const SINSAL_KINDS: Readonly<Record<SinsalId, SinsalKind>> = {
  dohwa: { name: "도화살", group: "sign", short: "사람 눈길을 끄는 매력" },
  yeokma: { name: "역마살", group: "sign", short: "자리를 자주 옮기는 일" },
  hwagae: { name: "화개살", group: "sign", short: "혼자 파고드는 재주" },
  banan: { name: "반안살", group: "sign", short: "귀인이 끌어 주는 자리" },
  geop: { name: "겁살", group: "sign", rule: "묶음 마지막 글자의 바로 다음 글자예요. 열두 신살은 여기서 세기 시작해요." },
  jae: { name: "재살", group: "sign", rule: "겁살 다음 글자예요. 수옥살이라고도 불러요." },
  cheon: { name: "천살", group: "sign", rule: "묶음 첫 글자의 바로 앞 글자예요." },
  ji: { name: "지살", group: "sign", rule: "묶음의 첫 글자예요. 역마와 마주 봐요." },
  wol: { name: "월살", group: "sign", rule: "도화 다음 글자예요. 고초살이라고도 불러요." },
  mangsin: { name: "망신살", group: "sign", rule: "묶음 가운데 글자의 바로 앞 글자예요. 겁살과 마주 봐요." },
  jangseong: { name: "장성살", group: "sign", rule: "묶음의 가운데 글자예요." },
  yukhae: { name: "육해살", group: "sign", rule: "역마 다음 글자예요." },
  cheoneul: { name: "천을귀인", group: "dayStem", short: "나쁜 일이 비켜 가는 자리" },
  taegeuk: { name: "태극귀인", group: "dayStem", short: "처음과 끝을 지키는 복" },
  hongyeom: { name: "홍염살", group: "dayStem", short: "눈웃음과 많은 정" },
  yangin: { name: "양인살", group: "dayStem", short: "한 걸음 더 나가는 힘" },
  munchang: { name: "문창귀인", group: "dayStem", rule: "녹을 하나로 세어 네 번째에 오는 글자예요." },
  hakdang: { name: "학당귀인", group: "dayStem", rule: "날의 천간이 처음 나는 장생 자리예요." },
  amnok: { name: "암록", group: "dayStem", rule: "녹이 앉은 글자와 짝을 이루는 글자예요." },
  geumyeo: { name: "금여록", group: "dayStem", rule: "녹에서 두 칸 앞에 있는 글자예요." },
  goegang: { name: "괴강살", group: "dayPillar", short: "총명하고 빠른 결단" },
  baekho: { name: "백호살", group: "dayPillar", rule: "네 기둥 어디에 있는지 봐요. 날 기둥이 아니면 책마다 답이 갈려요." },
  goran: { name: "고란살", group: "dayPillar", rule: "태어난 날 기둥만 봐요. 신음살이라고도 불러요." },
  chachak: { name: "음양차착살", group: "dayPillar", rule: "날 기둥이 열두 간지에 드는지 봐요. 네 곳에서 사흘씩 이어져요." },
  sibak: { name: "십악대패", group: "dayPillar", rule: "날의 천간이 녹을 잃는 열 날이에요." },
  gongmang: { name: "공망", group: "dayPillar", rule: "태어난 날이 속한 열흘 묶음에서 빠지는 두 글자예요." },
  cheondeok: { name: "천덕귀인", group: "month", rule: "달마다 정한 글자가 네 기둥에 있는지 봐요. 묘월은 지지 신이고 사월은 천간 신이에요." },
  woldeok: { name: "월덕귀인", group: "month", rule: "달이 속한 묶음과 같은 오행의 양의 천간을 위 글자 넷에서 찾아요." },
  wonjin: { name: "원진살", group: "pair", short: "서로 꺼린다고 본 짝" },
  gwimun: { name: "귀문관살", group: "pair", short: "섬세한 감각과 집중" },
  cheolla: { name: "천라지망", group: "pair", rule: "술과 해가 함께 있으면 천라, 진과 사가 함께 있으면 지망이에요." },
  hyeonchim: { name: "현침살", group: "count", short: "바늘처럼 살피는 눈" },
};
