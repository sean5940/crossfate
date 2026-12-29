/**
 * 태국어에서 떼면 안 되는 말이다. 외래어(토정비결, 삼재, 팔자, 설날, 지방, 제사, 성균관, 환갑, 천간 병)와 능 이름 괘릉은 브라우저 사전에 없다.
 * 「새해」·「날짜」·「절기」·「방콕」·「표」 는 사전이 두 낱말로 보고, 「운세 보기」 와 「저마다 다른」 은 가운데 글자에서 잘못 끊는다. 시각은 뒤의 단위와, 「11월 19일」 은 달과 날을 함께 붙든다.
 * 「하나」 는 앞말에 붙으면 첫 글자 뒤에서, 「점성술」 은 좁은 표 칸에서 가운데가 갈린다. 「손 없는 날」 과 「주말」 은 사전이 앞의 「날」·「끝」 에서 끊는다.
 * 네 나라의 조심하는 해에 쓰는 외래어(범태세, 태세, 액년, 아홉수, 입춘)도 사전에 없다.
 */
const THAI_KEPT_WHOLE = /(โทจองบีกยอล|ซัมแจ|ปาจื้อ|ซอลลัล|จีบัง|เจซา|ซองกยุนกวาน|คแวรึง|ปีใหม่|(?:เดือน \d{1,2} )?วันที่(?: \d{1,2}(?!\d))?|ฤดูลักษณ์|กรุงเทพฯ|เปี้ย|ฮวันกับ|ตาราง|ดูดวง|คนละอย่าง|หนึ่ง|โหราศาสตร์|วันปลอดผีกวน|สุดสัปดาห์|ฟ่านไท่ซุ่ย|ไท้ส่วย|ยากุโดชิ|อาฮบซู|ลี่ชุน|\d{1,2}\.\d{2} น\.)/;

/**
 * 제목이나 문단에 그릴 글이다. 태국어의 그런 말만 한 줄에 붙들고 글자는 그대로 둔다.
 * 보이지 않는 줄바꿈 막기 글자를 넣지 않아 h1 이 문서 제목·구조화 데이터와 같은 글로 읽힌다.
 */
export function HeadingText({ text, locale }: { text: string; locale: string }) {
  if (locale !== "th") return text;
  return text.split(THAI_KEPT_WHOLE).map((part, at) =>
    at % 2 === 0 ? part : (
      <span key={at} className="whitespace-nowrap">
        {part}
      </span>
    ),
  );
}

/** 묻는 제목이다. 번체는 낱말 사이에 빈칸이 없어 아무 글자에서나 줄이 바뀐다. 쉼표나 물음표로 나뉜 마디를 먼저 붙들고 한 마디가 칸보다 길 때만 안에서 끊는다. 뒤돌아보는 정규식은 오래된 아이폰이 읽지 못해 쓰지 않는다. */
export function QuestionText({ text, locale }: { text: string; locale: string }) {
  if (locale !== "zh-hant") return <HeadingText text={text} locale={locale} />;
  const clauses = text.match(/[^\uff0c\uff1f]*[\uff0c\uff1f]|[^\uff0c\uff1f]+$/g) ?? [text];
  return clauses.length === 1 ? text : clauses.map((clause) => <span key={clause} className="inline-block">{clause}</span>);
}
