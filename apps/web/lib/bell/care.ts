/**
 * 직접 쓴 소원에 죽고 싶다는 뜻의 말이 있는지 브라우저 안에서만 살핀다. 있으면 상담 창구를 한 줄로 알린다.
 * 결과를 어디에도 보내거나 남기지 않는다. 무료 소원지는 이 말이 있어도 그대로 걸린다.
 * 1,000원 소원지는 이 말이 있으면 걸지 않는다(`server/wish/text-rules.ts`). 그때는 서버도 이 함수를 부르고 글은 남기지 않는다.
 * 짧은 낱말 하나로 잡지 않는다. 「죽을 만큼 웃기를」 이나 「여기서 살기 싫다」 에는 뜨지 않아야 한다.
 * 어느 화면에서나 세 언어를 다 본다. 영어 화면에서 한국어로 적는 사람도 있다.
 */

/** 빈칸을 모두 뺀 글에서 찾는다. */
const KOREAN = [
  /죽고(?:만)?싶/,
  /죽어버리고싶/,
  /(?:^|내가|제가|나도|차라리|그냥|빨리|이대로|콱)죽(?:어버렸|었)으면/,
  /자살(?:하고싶|할래|할까|하려|하겠|할거|할생각|생각|충동)/,
  /(?:^|더는?|이상|이제|정말|진짜|너무|그냥|세상)살(?:기(?:가)?싫|고싶지(?:가)?않)(?!은)/,
  /(?:사라지|없어지)고싶/,
  /목숨(?:을)?끊/,
  /(?:삶|인생|이생)을(?:끝내|마감하)(?:고싶|었으면)/,
  /(?:^|이제|그만)생을마감하/,
  /세상을(?:떠나|등지)고싶/,
  /(?:옥상|한강|다리|창문|베란다|아파트).{0,6}뛰어내리고싶/,
  /(?:영원히|영영)잠들(?:고싶|었으면)/,
  /(?:이대로|영원히|영영|다시는?)(?:잠들어서?)?(?:깨지|깨어나지|눈(?:을)?뜨지)않/,
];
const KOREAN_FINE = [/죽고(?:만)?싶지(?:는|도|가)?않/g, /죽고싶을(?:만큼|정도로)(?:웃|좋|행복|재미|재밌|맛있)/g, /(?:오래|행복하게|건강하게|재미있게|재밌게)살다가?죽고싶/g, /(?:꿈|아기|아이).{0,8}(?:깨지|깨어나지)않/g];

/** 소문자로 바꾸고 따옴표를 하나로 맞춘 글에서 찾는다. */
const ENGLISH = [
  /\b(?:want to|wanna|ready to|wish i could|wish i would) (?:just )?(?:die|be dead)\b/,
  /\bwish i (?:was|were) (?:dead|never born)\b/,
  /\bkill(?:ing)? myself\b/,
  /\b(?:end|ending|take|taking) my (?:own )?life\b(?! (?:back|to|in|of|as|with)\b)/,
  /\b(?:commit|committing|thinking about|thinking of|attempt) suicide\b/,
  /\b(?:i'm|i am|im|feel|feeling) suicidal\b/,
  /\b(?:don't|dont|do not) (?:want to|wanna) (?:(?:live|be alive|exist)(?: any ?more)?|be here any ?more)(?=[.!,]|$)/,
  /\bno reason to (?:live|be alive)\b/,
  /\bbetter off (?:dead|without me)\b/,
  /\b(?:i (?:could |would |can )?never|(?:wish|hope) i (?:don't|didn't|wouldn't|won't)|(?:sleep|asleep) and (?:never|not)) wake up(?: again| tomorrow| any ?more)?(?=[.!,]|$)/,
  /\b(?:want to|wanna|wish i could) (?:just )?disappear(?: forever| from (?:this|the) world)?(?=[.!,]|$)/,
];
const ENGLISH_FINE = [/\bdie (?:of laughter|laughing|happy|old|peacefully|of old age)\b/g, /\bkill(?:ing)? myself (?:laughing|with laughter)\b/g, /\b(?:don't|never) (?:want to|wanna) die (?:alone|before|without)\b/g];

/**
 * 일본어는 낱말 사이를 띄지 않아 그대로 찾는다. 코드에는 한자를 이스케이프로 적는다.
 * 차례대로 죽고 싶다, 죽어 버리고 싶다, 죽는 편이 낫다, 자살하고 싶다·하자·생각, 사라지고 싶다, 없어지고 싶다,
 * 살고 싶지 않다, 사는 게 괴롭다·지쳤다, 더는 못 살겠다, 목숨을 끊다, 인생을 끝내다, 이대로 깨어나지 않기를 이다.
 */
const JAPANESE = [
  /(?:\u6b7b\u306b\u305f\u3044|\u3057\u306b\u305f\u3044(?![\u3057\u3059]))/,
  /\u6b7b\u3093(?:\u3067\u3057\u307e\u3044|\u3058\u3083\u3044)\u305f\u3044/,
  /\u6b7b\u3093\u3060(?:\u307b\u3046|\u65b9)\u304c(?:\u307e\u3057|\u3044\u3044|\u3088\u3044|\u826f\u3044|\u697d)/,
  /\u81ea\u6bba(?:\u3057\u305f\u3044|\u3057\u3088\u3046|\u3092\u8003\u3048)/,
  /\u6d88\u3048(?:\u3066\u3057\u307e\u3044)?\u305f\u3044/,
  /\u3044\u306a\u304f\u306a\u308a\u305f\u3044/,
  /\u751f\u304d(?:\u3066\u3044)?\u305f\u304f\u306a\u3044/,
  /\u751f\u304d(?:\u308b|\u3066\u3044\u308b)\u306e(?:\u304c|\u306b|\u3082)(?:\u3064\u3089|\u8f9b|\u3057\u3093\u3069|\u82e6\u3057|\u75b2\u308c|\u3064\u304b\u308c)/,
  /\u3082\u3046\u751f\u304d\u3089\u308c\u306a\u3044/,
  /\u547d\u3092(?:\u7d76|\u65ad)/,
  /\u4eba\u751f\u3092(?:\u7d42\u308f\u3089\u305b|\u7d42\u308f\u308a\u306b\u3057)\u305f\u3044/,
  /(?:\u3053\u306e\u307e\u307e|\u4e8c\u5ea6\u3068|\u6c38\u9060\u306b)(?:\u76ee\u304c)?(?:\u899a\u3081|\u3055\u3081)\u306a(?:\u3051\u308c\u3070|\u304f\u3066|\u3044\u3067)/,
];
/** 죽고 싶을 만큼 웃는다·행복하다, 웃다가·늙어서 죽고 싶다 이다. */
const JAPANESE_FINE = [
  /\u6b7b\u306b\u305f\u3044(?:\u304f\u3089\u3044|\u307b\u3069)(?:\u7b11|\u5e78|\u5b09|\u697d\u3057)/g,
  /(?:\u7b11\u3063\u3066|\u8001\u8870\u3067|\u5929\u5bff\u3092\u5168\u3046\u3057\u3066)\u6b7b\u306b\u305f\u3044/g,
];

const found = (text: string, signs: readonly RegExp[], fine: readonly RegExp[]): boolean => {
  const rest = fine.reduce((left, plain) => left.replace(plain, " "), text);
  return signs.some((sign) => sign.test(rest));
};

export function needsCare(text: string): boolean {
  const plain = text.normalize("NFKC").toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ");
  const packed = plain.replace(/[\s.,!?~\u2026]+/g, "");
  return found(packed, KOREAN, KOREAN_FINE) || found(plain, ENGLISH, ENGLISH_FINE) || found(packed, JAPANESE, JAPANESE_FINE);
}
