/**
 * 로마자로 적은 한국 이름을 읽는다. 여권과 소셜 계정의 적기는 로마자 표기법과 달라 글자마다 널리 쓰는 꼴을 함께 둔다.
 * 이름의 뜻이나 주인은 모른다. 흔한 이름을 먼저 낼 뿐이다. 순수 함수다.
 */
import { KOREAN_GIVEN } from "./korean-given";

/** 한글 한 글자와 로마자 적기다. 첫째가 표기법이고 뒤로 갈수록 드물다. `<` 는 이름의 첫 자리, `>` 는 끝 자리에서만 받는다. */
const SYLLABLE_TEXT = `
가 ga ka gah kah
강 gang kang
갑 gap kap
건 geon gun keon kun
걸 geol gul
결 gyeol kyul gyul kyeol
겸 gyeom kyum gyum kyeom
경 gyeong kyung kyeong kyoung gyung gyoung kyong koung
고 go ko
곤 gon
공 gong kong
관 gwan kwan
광 gwang kwang
교 gyo kyo
구 gu koo ku goo
국 guk kook gook kuk gug
군 gun kun goon
권 gwon kwon
규 gyu kyu gyoo kyoo gue
균 gyun kyun
근 geun keun gun kun guen
금 geum keum gum kum
기 gi ki kee gee
길 gil kil
나 na nah
난 nan
남 nam
내 nae
노 no noh
누 nu
늘 neul nul
다 da dah
단 dan
달 dal
담 dam
대 dae dai
덕 deok duk duck dok
도 do doh
동 dong tong
돈 don
두 du doo
든 deun
득 deuk duk
들 deul
라 ra rah
락 rak
란 ran
람 ram
랑 rang
래 rae
령 ryeong ryung
례 rye
려 ryeo lyeo
로 ro
록 rok
롱 rong
루 ru roo
류 ryu
름 reum
리 ri lee ree
린 rin lin reen
림 rim lim
망 mang
만 man
면 myeon myun
명 myeong myung myoung myong
모 mo
무 mu moo
문 mun moon
말 mal
미 mi mee
민 min
바 ba
배 bae
백 baek paek
범 beom bum
벽 byeok
별 byeol byul
병 byeong byung byoung byong
본 bon
부 boo< bu<
분 bun> boon>
보 bo
복 bok
봄 bom
봉 bong
비 bi bee
빈 bin been
사 sa
산 san
삼 sam
상 sang
새 sae
샘 saem sam
서 seo suh
석 seok suk sok sug seog
선 seon sun
설 seol sul
섭 seop sub sup seob
성 seong sung seoung soung
세 se seh sae sei
소 so soh
솔 sol
송 song
수 su soo
숙 sook suk
순 sun soon
슬 seul sul
승 seung sung
시 si shi
식 sik shik
신 sin shin
실 sil shil
심 sim shim
아 a ah
안 an ahn
애 ae
양 yang
언 eon un
연 yeon youn> yeun yun yon youn<
여 yeo yuh
열 yeol yul youl yol
엄 eom< um<
엽 yeop yup yub yeob yuop youp
영 yeong young yung yong yeoung
예 ye yeh yea
오 o oh
옥 ok
온 on
완 wan
요 yo<
용 yong
우 u woo wu
욱 uk wook ook
운 un woon
울 ul
웅 ung woong
원 won weon
유 yu yoo you
윤 yun yoon youn
율 yul yool
은 eun un
을 eul
음 eum
의 ui eui
이 i yi lee<
익 ik
인 in
일 il
임 im
자 ja
장 jang
재 jae jai jea
점 jeom< jum<
정 jeong jung joung chung jeoung
제 je
조 jo
종 jong chong
주 ju joo chu
준 jun joon june joun
중 joong jung
지 ji jee
진 jin jeen
찬 chan
창 chang
채 chae
천 cheon chun
철 cheol chul chol
청 cheong chung
총 chong>
초 cho
춘 chun choon
충 chung choong
치 chi
탁 tak
태 tae tai te<
택 taek tack
표 pyo>
필 pil phil
하 ha hah
학 hak
한 han hahn
해 hae hea
행 haeng>
향 hyang
헌 heon hun
혁 hyeok hyuk hyuck hyug hyek
현 hyeon hyun hyoun hyon
형 hyeong hyung hyoung
혜 hye
호 ho hoh
홍 hong
화 hwa wha
환 hwan whan
효 hyo
후 hu hoo
훈 hun hoon
휘 hwi whee
흥 heung hung
희 hui hee hi heui
계 gye kye
귀 gwi kwi
극 geuk keuk
낙 nak
녕 nyeong
량 ryang lyang
련 ryeon lyeon
렬 ryeol lyeol ryul
룡 ryong lyong
륜 ryun lyun
률 ryul lyul
묵 muk mook
억 eok
업 eop eob
월 wol
응 eung
직 jik
칠 chil
판 pan
평 pyeong pyung
풍 pung poong
항 hang
흠 heum
돌 dol
몽 mong
약 yak
`;

/** 우리말 이름과 석 자 이름은 가르지 않고 통째로 외운다. 굳은 적기가 표기법과 다른 이름도 여기 둔다. */
const BY_HEART_TEXT = `
하늘 haneul hanul haneol
아름 areum ahreum arum ahrum
보람 boram
나래 narae
이슬 iseul yiseul eeseul leeseul
다솜 dasom
가을 gaeul kaeul
슬기 seulgi seulki sulgi sulki
빛나 bitna bitnah
빛나라 bitnara
한별 hanbyeol hanbyul
초롱 chorong
새롬 saerom
샛별 saetbyeol setbyul
한아름 hanareum hanahreum
온누리 onnuri
보검 bogeom bogum
예쁨 yeppeum
기쁨 gippeum
노을 noeul
바름 bareum
한얼 haneol
한들 handeul
이든 ideun
선우 sunoo
유진 eugene
윤아 yoona yoonah yoonna
여름 yeoreum yeorum yuhreum yeoleum
겨울 gyeoul kyeoul gyeowool gyeowul
하얀 hayan
하늬 hanui hanuy
하니 hani hanee hanni
한빛 hanbit hanbich hanbeet
힘찬 himchan
푸름 pureum poorum pooreum
나눔 nanum nanoom
다움 daum daoom
다올 daol
하엘 hael
다엘 dael
라엘 rael
시엘 siel ciel
이엘 iel
다와 dawa
다니 dani
제니 jenny jennie jeni
미르 mireu mir
아론 aron
새론 saeron
이레 ire yire
이룸 irum iroom
이삭 isak
슬옹 seulong
화평 hwapyeong hwapyung
필립 pilip philip
요셉 yosep yoseph
학년 haknyeon hangnyeon haknyun
강토 gangto kangto
예은 yeun
채은 chaeun
리나 lina
`;

/** 성과 로마자 적기다. 앞에 있을수록 흔하다. */
const SURNAME_TEXT = `
김 kim gim ghim
이 lee yi rhee yee
박 park pak bak bahk
최 choi choe
정 jung jeong chung cheong joung
강 kang gang
조 cho jo joh
윤 yoon yun youn
장 jang chang
임 lim im rim leem yim
한 han hahn
오 oh o
서 seo suh
신 shin sin
권 kwon gwon kwun
황 hwang whang
안 ahn an
송 song
류 ryu ryoo
유 yoo yu you
홍 hong
전 jeon chun jun
고 ko go koh
문 moon mun
양 yang
손 son sohn
배 bae pae
백 baek paik paek baik
허 heo hur huh
남 nam
심 shim sim
노 noh roh no
하 ha hah
곽 kwak gwak kwag
성 sung seong
차 cha
주 joo ju
우 woo wu
구 koo ku gu goo
민 min
나 na nah
진 jin chin
지 ji jee chi
엄 um eom uhm
채 chae
원 won
천 chun cheon
방 bang pang
공 kong gong
현 hyun hyeon
함 ham hahm
변 byun byeon
염 yeom yum yeum
여 yeo yuh
추 choo chu
도 do doh
소 so
석 seok suk
선 sun seon
설 seol sul
마 ma
길 gil kil
연 yeon youn yeun
위 wi
표 pyo
명 myung myeong
기 ki
반 ban
라 ra
왕 wang
금 keum geum
옥 ok
육 yook
인 in
맹 maeng
제 je
모 mo
탁 tak
국 kook
어 eo
은 eun
편 pyun
용 yong
남궁 namgung namkung namgoong namkoong
선우 sunwoo seonu seonwoo
황보 hwangbo whangbo
제갈 jegal
독고 dokgo dokko
사공 sagong
서문 seomun
`;

const lines = (text: string): string[][] => text.trim().split("\n").map((line) => line.split(" "));

interface Spelled {
  hangul: string;
  /** 표기법이면 0 이고 드문 적기일수록 크다. */
  cost: number;
}

function bySpelling(text: string, place: "head" | "tail" | "any"): ReadonlyMap<string, readonly Spelled[]> {
  const found = new Map<string, Spelled[]>();
  for (const [hangul, ...spellings] of lines(text)) {
    spellings.forEach((written, cost) => {
      const mark = written.at(-1);
      if ((mark === "<" && place === "tail") || (mark === ">" && place === "head")) return;
      const spelling = written.replace(/[<>]/g, "");
      found.set(spelling, [...(found.get(spelling) ?? []), { hangul: hangul!, cost }]);
    });
  }
  return found;
}

const HEADS = bySpelling(SYLLABLE_TEXT, "head");
const TAILS = bySpelling(SYLLABLE_TEXT, "tail");
const BY_HEART = bySpelling(BY_HEART_TEXT, "any");
const SURNAMES = bySpelling(SURNAME_TEXT, "any");

/** 이름 목록의 첫 자리와 끝 자리에 쓰인 글자다. 목록에 없는 이름이 한국 이름처럼 생겼는지 볼 때 쓴다. */
const USED_HEADS = new Set([...KOREAN_GIVEN.keys()].filter((name) => name.length === 2).map((name) => name[0]!));
const USED_TAILS = new Set([...KOREAN_GIVEN.keys()].filter((name) => name.length === 2).map((name) => name[1]!));

/** 한국어를 로마자로 적을 때만 나오는 글자 묶음이다. 두 글자로 끝까지 갈린 낱말에만 댄다. */
const KOREAN_ONLY = /eo|eu|ae[bcdfghjklmnpqrstvwxyz]|hy[eou]|oo[kn]|hw[ai]|[kg]yu|wo[on]|[jsyrdkg]oo|.hee$|.young$|.ng./;

export interface KoreanReading {
  hangul: string;
  /** 작을수록 그럴듯하다. */
  score: number;
  /** `known` 은 목록에 있는 이름, `likely` 는 이름에 쓰는 글자끼리 만난 것, `loose` 는 글자만 맞은 것이다. */
  how: "known" | "likely" | "loose";
}

const UNLISTED = 4;
const CARRIED = 0.7;

function reading(hangul: string, cost: number): KoreanReading {
  const rank = KOREAN_GIVEN.get(hangul);
  if (rank !== undefined) return { hangul, score: cost + (rank / KOREAN_GIVEN.size) * 3, how: "known" };
  const likely = hangul.length === 2 && USED_HEADS.has(hangul[0]!) && USED_TAILS.has(hangul[1]!);
  return { hangul, score: cost + (likely ? UNLISTED : UNLISTED * 2), how: likely ? "likely" : "loose" };
}

function ranked(found: readonly KoreanReading[]): KoreanReading[] {
  const best = new Map<string, KoreanReading>();
  for (const one of found) if ((best.get(one.hangul)?.score ?? Infinity) > one.score) best.set(one.hangul, one);
  return [...best.values()].sort((a, b) => a.score - b.score || (a.hangul < b.hangul ? -1 : 1));
}

function pair(head: string, tail: string): KoreanReading[] {
  const found: KoreanReading[] = [];
  for (const a of HEADS.get(head) ?? []) for (const b of TAILS.get(tail) ?? []) found.push(reading(a.hangul + b.hangul, a.cost + b.cost));
  return found;
}

/** 갈라 적은 두 조각(`Ji-woo`)을 이름 하나로 읽는다. 한국 글자가 아니면 빈 목록이다. */
export function readPair(head: string, tail: string): KoreanReading[] {
  const found = pair(head, tail);
  // 갈라 적은 `Yoo-na` 는 유나다. 통째로 외운 `Yoona`(윤아)는 갈린 대로 읽은 이름이 목록에 없을 때만 본다.
  if (found.some(({ how }) => how === "known")) return ranked(found);
  return ranked([...(BY_HEART.get(head + tail) ?? []).map(({ hangul, cost }) => reading(hangul, cost)).filter(({ hangul }) => hangul.length === 2), ...found]);
}

/**
 * 갈리기는 해도 그렇게 적는 일이 드문 자리다. `Mina` 는 「미나」 가 먼저고 「민아」 는 `Minah` 로 적을 때가 많다.
 * `Suhyun` 은 `Suh-yun` 보다 `Su-hyun` 이다.
 */
const awkward = (head: string, tail: string): boolean => (/[^aeiouhyw]$/.test(head) && /^(?!ah)[aeiou]/.test(tail)) || (head.endsWith("h") && /^[aeiouyw]/.test(tail)) || tail === "nah";

/** 붙여 적은 낱말을 이름 하나로 읽는다. 그럴듯한 것이 먼저다. */
export function readGiven(word: string): KoreanReading[] {
  const found = (BY_HEART.get(word) ?? []).map(({ hangul, cost }) => reading(hangul, cost));
  for (let at = 1; at < word.length; at += 1) {
    const [head, tail] = [word.slice(0, at), word.slice(at)];
    const carried = awkward(head, tail) ? CARRIED : 0;
    // oo 는 한 소리다. `Noon` 을 노온으로 가르지 않는다. `Seoon`(서온)처럼 목록에 있는 이름만 받는다.
    const cut = head.endsWith("o") && tail.startsWith("o");
    found.push(...pair(head, tail).filter(({ how }) => !cut || how === "known").map((one) => ({ ...one, score: one.score + carried })));
  }
  return ranked(found);
}

/** 낱말 전체를 한 글자로 읽는다. 한 글자 이름으로 쓰는 글자가 있으면 그것(`known`)만 낸다. */
export function readSyllable(word: string): KoreanReading[] {
  const found = ranked((HEADS.get(word) ?? TAILS.get(word) ?? []).map(({ hangul, cost }) => reading(hangul, cost)));
  const known = found.filter(({ how }) => how === "known");
  return known.length > 0 ? known : found;
}

/** 성으로 읽는다. 흔한 성이 먼저다. */
export function readSurname(word: string): string[] {
  return (SURNAMES.get(word) ?? []).map(({ hangul }) => hangul);
}

/** 두 글자로 띄어 쓴 이름의 앞이나 뒤에 있으면 성으로 보는 적기다. 이름자와 겹치지 않거나 겹쳐도 성일 때가 훨씬 많다. */
const STRONG = new Set("kim gim lee rhee park pak choi choe kang cho kwon hwang ahn oh lim yim baek paek paik noh roh kwak jang shin heo hur yang moon bae shim ryu yoo".split(" "));

export const strongSurname = (word: string): boolean => STRONG.has(word);

/** 그 가운데 이름의 끝 글자로는 적지 않는 것이다. 앞뒤가 다 성으로 읽혀도 이쪽이 성이다. `Min Jin Lee` 는 민진리가 아니라 이민진이다. */
const NEVER_GIVEN = new Set("kim gim lee rhee park pak choi choe kwon hwang noh roh kwak heo hur baek paek paik".split(" "));

export const onlySurname = (word: string): boolean => NEVER_GIVEN.has(word);

/** 갈라 적은 두 조각이 이름의 첫 자리와 끝 자리에 온다. 외워 둔 이름을 가른 것(`Han-bit`)도 받는다. */
export const isPair = (head: string, tail: string): boolean => (HEADS.has(head) && TAILS.has(tail)) || BY_HEART.has(head + tail);

/** 통째로 외운 적기다. */
export const byHeart = (word: string): boolean => BY_HEART.has(word);

export const looksKorean = (word: string): boolean => KOREAN_ONLY.test(word);

const standard = ([hangul, first]: readonly string[]) => [hangul!, first!.replace(/[<>]/g, "")] as const;

/** 첫 자리와 끝 자리에 오는 이름자의 표기법 적기다. 시험이 모든 짝을 돌릴 때 쓴다. */
export const standardSpellings = (place: "head" | "tail"): readonly string[] =>
  [...new Set(lines(SYLLABLE_TEXT).filter(([, first]) => !first!.endsWith(place === "head" ? ">" : "<")).map((line) => standard(line)[1]))];

/** 이름의 첫째 적기다. 통째로 외운 이름이면 그것이고 적을 줄 모르는 글자가 있으면 undefined 다. 시험이 이름 목록과 적기 표를 견줄 때 쓴다. */
export function standardRoman(name: string): string | undefined {
  const spelled = new Map([...lines(SYLLABLE_TEXT), ...lines(BY_HEART_TEXT)].map(standard));
  const letters = [...name].map((one) => spelled.get(one));
  return spelled.get(name) ?? (letters.includes(undefined) ? undefined : letters.join(""));
}
