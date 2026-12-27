/**
 * 한자의 한국 소리 표를 만드는 개발 스크립트다. 손으로 적은 `hanja-by-hand.json` 을 고쳤을 때만 돌린다.
 *
 * `corepack pnpm --filter @crossfate/web name-match:hanja`
 *
 * Node 의 한국어 정렬은 한자를 같은 소리의 한글 바로 뒤에 놓는다. 완성형 한글과 견줘 그 자리를 찾으면 소리가 나온다.
 * 기기마다 정렬이 달라 브라우저에서는 쓰지 않고 여기서 한 번 뽑아 `packages/engines/src/hangul-name/zh-readings.json` 에 적는다.
 * 정렬에 없는 글자, 성으로 쓸 때의 소리, 둘째 소리는 손으로 적은 것을 더한다.
 */
import { readFile, writeFile } from "node:fs/promises";

type Grouped = Readonly<Record<string, string>>;

interface ByHand {
  /** 정렬에 없는 글자다. 대만 꼴이 한국 꼴과 달라 빠진 것이 많다. */
  add: Grouped;
  /** 이름에서 정렬의 소리보다 먼저 쓰는 소리다. 정렬의 소리는 둘째로 남는다. */
  first: Grouped;
  /** 둘째 소리다. */
  more: Grouped;
  /** 성으로 쓸 때의 소리다. 이름으로 쓸 때와 다르거나 둘인 글자만 적는다. 둘이면 먼저 낼 것을 앞에 적는다. */
  surname: Grouped;
  /** 성으로 흔한 글자다. */
  surnames: string;
  /** 두 글자 성이다. */
  pairs: string;
}

const HERE = new URL("./hanja-by-hand.json", import.meta.url);
const OUT = new URL("../../../../packages/engines/src/hangul-name/zh-readings.json", import.meta.url);
const FIRST_HANJA = 0x4e00;
const LAST_HANJA = 0x9fff;

const collator = new Intl.Collator("ko");
const syllables = Array.from({ length: 11_172 }, (_, at) => String.fromCharCode(0xac00 + at));

/** 이 한자보다 앞에 놓이는 마지막 한글이다. 마지막 글자까지 가면 소리가 없는 한자다. */
function soundOf(hanja: string): string | null {
  let [low, high] = [0, syllables.length - 1];
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (collator.compare(syllables[middle]!, hanja) <= 0) low = middle;
    else high = middle - 1;
  }
  return low === syllables.length - 1 ? null : syllables[low]!;
}

const pairsOf = (grouped: Grouped): [hanja: string, sound: string][] => Object.entries(grouped).flatMap(([sound, all]) => [...all].map((hanja) => [hanja, sound] as [string, string]));

/** 「가佳假각各」 처럼 소리 뒤에 그 소리의 한자를 잇는다. 소리가 둘인 한자는 먼저 넣은 소리가 앞이다. */
function packed(pairs: Iterable<readonly [hanja: string, sound: string]>): string {
  const groups = new Map<string, string>();
  for (const [hanja, sound] of pairs) groups.set(sound, (groups.get(sound) ?? "") + hanja);
  return [...groups].map(([sound, all]) => sound + all).join("");
}

const hand = JSON.parse(await readFile(HERE, "utf8")) as ByHand;
const table = new Map<string, string>();
for (let code = FIRST_HANJA; code <= LAST_HANJA; code += 1) {
  const hanja = String.fromCharCode(code);
  const sound = soundOf(hanja);
  if (sound !== null) table.set(hanja, sound);
}
const sorted = table.size;
for (const [hanja, sound] of pairsOf(hand.add)) {
  if (table.has(hanja)) throw new Error(`${hanja} 는 정렬에 이미 있다(${table.get(hanja)})`);
  table.set(hanja, sound);
}
const more = pairsOf(hand.more);
for (const [hanja, sound] of pairsOf(hand.first)) {
  const before = table.get(hanja);
  if (before === undefined || before === sound) throw new Error(`${hanja} 의 첫 소리를 바꿀 것이 없다`);
  table.set(hanja, sound);
  more.push([hanja, before]);
}
for (const [hanja, sound] of more) if (!table.has(hanja) || table.get(hanja) === sound) throw new Error(`${hanja} 의 둘째 소리가 첫 소리와 같다`);
for (const hanja of hand.surnames + hand.pairs.replaceAll(" ", "")) if (!table.has(hanja)) throw new Error(`성 ${hanja} 의 소리가 없다`);

await writeFile(OUT, `${JSON.stringify({ table: packed([...table].sort(([, a], [, b]) => (a === b ? 0 : a < b ? -1 : 1))), more: packed(more), surname: packed(pairsOf(hand.surname)), surnames: hand.surnames, pairs: hand.pairs.split(" ") })}\n`);
console.log(`정렬에서 ${sorted}자, 손으로 ${table.size - sorted}자를 담았다.`);
