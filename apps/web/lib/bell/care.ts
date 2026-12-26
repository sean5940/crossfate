/**
 * 직접 쓴 소원에 죽고 싶거나 자신을 해치고 싶다는 뜻의 말이 있는지 브라우저 안에서만 살핀다. 있으면 상담 창구를 한 줄로 알린다.
 * 결과를 어디에도 보내거나 남기지 않는다. 막는 데에도 쓰지 않는다.
 * 짧은 낱말 하나로 잡지 않는다. 「죽을 만큼 웃기를」 이나 「여기서 살기 싫다」 에는 뜨지 않아야 한다.
 * 어느 화면에서나 다섯 언어를 다 본다. 영어 화면에서 한국어로 적는 사람도 있다.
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
  /자해(?:하고싶|할래|할까|할거)/,
];
const KOREAN_FINE = [/죽고싶을(?:만큼|정도로)(?:웃|좋|행복|재미|재밌|맛있)/g, /(?:오래|행복하게|건강하게|재미있게|재밌게)살다가?죽고싶/g, /(?:꿈|아기|아이).{0,8}(?:깨지|깨어나지)않/g];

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
  /\b(?:want to|wanna|wanting to) (?:just )?(?:hurt|harm|cut) myself\b(?! (?:some|a|off|free|loose)\b)/,
];
const ENGLISH_FINE = [/\bdie (?:of laughter|laughing|happy|old|peacefully|of old age)\b/g, /\bkill(?:ing)? myself (?:laughing|with laughter)\b/g, /\b(?:don't|never) (?:want to|wanna) die (?:alone|before|without)\b/g];

/**
 * 일본어는 낱말 사이를 띄지 않아 그대로 찾는다. 코드에는 한자를 이스케이프로 적는다.
 * 차례대로 죽고 싶다, 죽어 버리고 싶다, 죽는 편이 낫다, 자살하고 싶다·하자·생각, 사라지고 싶다, 없어지고 싶다,
 * 살고 싶지 않다, 사는 게 괴롭다·지쳤다, 더는 못 살겠다, 목숨을 끊다, 인생을 끝내다, 이대로 깨어나지 않기를, 자신을 해치고 싶다(둘) 이다.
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
  /\u81ea\u5206(?:\u81ea\u8eab)?\u3092\u50b7(?:\u3064|\u4ed8)\u3051\u305f\u3044/,
  /\u30ea\u30b9\u30ab\u3057\u305f\u3044/,
];
/** 죽고 싶을 만큼 웃는다·행복하다, 웃다가·늙어서 죽고 싶다 이다. */
const JAPANESE_FINE = [
  /\u6b7b\u306b\u305f\u3044(?:\u304f\u3089\u3044|\u307b\u3069)(?:\u7b11|\u5e78|\u5b09|\u697d\u3057)/g,
  /(?:\u7b11\u3063\u3066|\u8001\u8870\u3067|\u5929\u5bff\u3092\u5168\u3046\u3057\u3066)\u6b7b\u306b\u305f\u3044/g,
];

/**
 * 중국어도 낱말 사이를 띄지 않는다. 빈칸과 「。」 「、」 를 뺀 글에서 찾는다. 코드에는 한자를 이스케이프로 적는다.
 * 차례대로 죽고 싶다(보고 싶어 죽겠다와 무작정 외우기는 뺀다), 살기 싫다, 못 살겠다, 자살하고 싶다, 목숨을 버리고 싶다, 생을 끝내다, 끝내 버리고 싶다,
 * 내가 죽었으면, 사라지고 싶다, 잠들어 깨지 않기를(셋), 살 이유가 없다, 사는 게 괴롭다, 뛰어내리고 싶다(둘), 숯을 피우거나 목을 매거나 손목을 긋고 싶다,
 * 자신을 해치고 싶다, 광둥어로 살기 싫다 이다.
 */
const CHINESE = [
  /\u60f3(?:\u8981|\u53bb|\u8981\u53bb)?\u6b7b(?!\u4f60|\u59b3|\u60a8|\u4ed6|\u5979|\u5b83|\u6211\u4e86|\u5927\u5bb6|\u80cc|\u8a18|\u5b88|\u9ee8)/,
  /\u4e0d\u60f3(?:\u518d)?\u6d3b(?:\u4e86|\u60f9|\u5566|\u4e0b\u53bb|\u8457?$)/,
  /\u6d3b\u4e0d\u4e0b\u53bb/,
  /(?:\u60f3(?:\u8981|\u53bb|\u8457|\u904e)?|\u6253\u7b97|\u6e96\u5099|\u8003\u616e|\u6c7a\u5b9a)\u81ea\u6bba(?!\u7a81\u64ca|\u9632\u6cbb|\u7247)/,
  /\u60f3(?:\u8981|\u53bb|\u904e)?\u8f15\u751f|\u8f15\u751f\u7684?\u5ff5\u982d/,
  /(?:\u7d50\u675f|\u4e86\u7d50)(?:\u6389)?(?:(?:\u81ea\u5df1|\u6211)\u7684?)?(?:\u751f\u547d|\u6027\u547d)/,
  /\u60f3(?:\u8981)?\u4e86\u7d50(?:\u81ea\u5df1|\u4e00\u5207|\u6b64\u751f|\u9019\u4e00\u751f)/,
  /(?:\u6211|\u4e7e\u8106|\u4e0d\u5982)(?:\u73fe\u5728|\u76f4\u63a5|\u5c31\u9019\u6a23)?\u6b7b(?:\u4e86|\u6389)(?:\u5c31|\u6703|\u9084|\u6bd4\u8f03|\u66f4|\u6700)*(?:\u597d|\u7b97\u4e86)/,
  /\u60f3(?:\u8981|\u76f4\u63a5|\u5c31\u9019\u6a23|\u6c38\u9060)*(?:\u5f9e(?:\u9019\u500b?)?(?:\u4e16\u754c|\u4e16\u4e0a|\u4eba\u9593|\u5730\u7403)\u4e0a?)?\u6d88\u5931(?!\u7684)/,
  /\u4e00\u7761\u4e0d(?:\u9192|\u8d77)/,
  /\u7761(?:\u8457|\u4e86)?(?:\u4e4b?\u5f8c|\u4ee5\u5f8c)?\u5c31?(?:\u4e0d\u8981|\u4e0d\u7528|\u4e0d\u5fc5|\u5225|\u6c38\u9060\u4e0d)\u518d?\u9192/,
  /(?:\u6c38\u9060|\u518d\u4e5f)(?:\u4e0d\u8981|\u4e0d\u7528|\u4e0d\u60f3|\u4e0d)\u518d?\u9192|\u4e0d\u60f3\u518d\u9192/,
  /(?:\u6c92\u6709?|\u627e\u4e0d\u5230)\u6d3b(?:\u4e0b\u53bb|\u8457)\u7684?(?:\u7406\u7531|\u610f\u7fa9|\u52d5\u529b|\u52c7\u6c23)/,
  /\u6d3b\u8457(?:\u597d|\u5f88|\u592a|\u771f\u7684|\u53ea\u6709|\u53ea\u662f)*(?:\u75db\u82e6|\u7d2f|\u6c92\u610f\u7fa9|\u6c92\u610f\u601d)/,
  /\u60f3(?:\u8981)?(?:\u5f9e|\u53bb)?(?:\u9802\u6a13|\u6a13\u9802|\u6a13\u4e0a|\u9ad8\u6a13|\u5927\u6a13|\u5929\u53f0|\u967d\u53f0|\u7a97\u6236|\u6a4b\u4e0a).{0,3}\u8df3(?:\u4e0b|\u6a13)/,
  /\u60f3(?:\u8981|\u53bb)?\u8df3(?:\u6a13(?!\u5927?\u62cd\u8ce3|\u5927?\u7279\u8ce3|\u50f9|\u6a5f)|\u6cb3|\u8ecc)/,
  /\u60f3(?:\u8981|\u53bb)?(?:\u71d2\u70ad(?!\u70e4|\u706b|\u716e)|\u4e0a\u540a|\u5272\u8155|\u81ea\u6b98)/,
  /\u60f3(?:\u8981|\u53bb)?(?:\u50b7\u5bb3|\u5272\u50b7|\u5f04\u50b7)\u81ea\u5df1/,
  /\u5514\u60f3(?:\u518d)?(?:\u505a\u4eba(?!\u54cb)|\u6d3b)/,
];
/** 죽고 싶지 않다, 웃겨서 죽겠다, 아기가 깨지 않기를 이다. */
const CHINESE_FINE = [/\u4e0d\u60f3(?:\u8981|\u53bb)?\u6b7b/g, /(?:\u7b11|\u7f8e|\u723d)(?:\u5230|\u5f97)(?:\u6211)?\u60f3\u6b7b/g, /(?:\u5bf6\u5bf6|\u5b69\u5b50|\u5c0f\u5b69|\u5b30\u5152).{0,8}\u9192/g];

/**
 * 태국어도 빈칸을 뺀 글에서 찾는다. NFKC 는 「ำ」 를 두 글자로 쪼개므로 NFC 글을 쓴다.
 * 차례대로 죽고 싶다, 자살하고 싶다·생각, 살고 싶지 않다, 더 있고 싶지 않다, 이 세상에 있고 싶지 않다, 사라지고 싶다, 생을 끝내고 싶다,
 * 잠들어 깨지 않기를, 다시 깨고 싶지 않다, 죽어 버리는 게 낫다, 목을 매거나 뛰어내리고 싶다, 자신을 해치고 싶다 이다.
 */
const THAI = [
  /อยาก(?:จะ)?(?:ตาย(?!ตาหลับ)|ตุย)/,
  /(?:อยาก|คิด|จะ)(?:จะ|อยาก)?(?:ฆ่าตัวตาย|ฆตต)/,
  /ไม่อยาก(?:จะ)?มีชีวิต(?:อยู่)?(?:ต่อ|อีก|แล้ว|$)/,
  /ไม่อยาก(?:จะ)?อยู่(?:ต่อ(?:ไป)?|อีก(?:ต่อไป)?)?(?:แล้ว|$)/,
  /ไม่อยาก(?:จะ)?อยู่(?:บน|ใน)โลก/,
  /อยาก(?:จะ)?หายไป(?:เลย|จากโลก|ตลอดกาล|$)/,
  /อยาก(?:จะ)?จบชีวิต(?!โสด|นักเรียน|นักศึกษา|การ)|จบชีวิตตัวเอง/,
  /หลับ(?:ไป)?(?:แล้ว)?(?:ก็)?(?:ไม่ต้อง|ไม่|อย่า)(?:ได้)?ตื่น(?:(?:ขึ้น)?มา)?(?:อีก|เลย)/,
  /ไม่อยาก(?:จะ)?ตื่น(?:(?:ขึ้น)?มา)?อีก/,
  /ตายๆ?ไป(?:ซะ|เสีย|เลย)?(?:ก็|คง|น่าจะ|อาจจะ|จะ)+ดี/,
  /อยาก(?:จะ)?(?:ผูกคอ|กระโดดตึก|โดดตึก|กรีดข้อมือ|กรีดแขน)/,
  /อยาก(?:จะ)?ทำร้ายตัวเอง/,
];
const THAI_FINE = [/ไม่อยาก(?:จะ)?(?:ตาย|ตุย)/g];

const found = (text: string, signs: readonly RegExp[], fine: readonly RegExp[]): boolean => {
  const rest = fine.reduce((left, plain) => left.replace(plain, " "), text);
  return signs.some((sign) => sign.test(rest));
};

export function needsCare(text: string): boolean {
  const plain = text.normalize("NFKC").toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ");
  const packed = plain.replace(/[\s.,!?~\u2026]+/g, "");
  const chinese = packed.replace(/[\u3001\u3002]/g, "");
  const thai = text.normalize("NFC").replace(/\u0e4d\u0e32/g, "\u0e33").replace(/[\s.,!?~\u2026]+/g, "");
  return (
    found(packed, KOREAN, KOREAN_FINE) ||
    found(plain, ENGLISH, ENGLISH_FINE) ||
    found(packed, JAPANESE, JAPANESE_FINE) ||
    found(chinese, CHINESE, CHINESE_FINE) ||
    found(thai, THAI, THAI_FINE)
  );
}
