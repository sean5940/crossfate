import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";

import { HeadingText, QuestionText } from "../HeadingText";

const draw = (text: string, locale: string) => renderToStaticMarkup(<HeadingText text={text} locale={locale} />);

it("태국어의 떼면 안 되는 말만 한 줄에 붙들고 글자와 다른 언어 제목은 그대로 둔다", () => {
  expect(draw("ดูปีนักษัตรและซัมแจของทั้งบ้าน", "th")).toBe('ดูปีนักษัตรและ<span class="whitespace-nowrap">ซัมแจ</span>ของทั้งบ้าน');
  expect(draw("ดูดวงไม่รู้เวลาเกิด ปาจื้อยังอ่านอะไรได้บ้าง", "th").replace(/<[^>]*>/g, "")).toBe("ดูดวงไม่รู้เวลาเกิด ปาจื้อยังอ่านอะไรได้บ้าง");
  expect(draw("คนเกาหลีสวัสดีปีใหม่ตอนซอลลัล", "th")).toBe('คนเกาหลีสวัสดี<span class="whitespace-nowrap">ปีใหม่</span>ตอน<span class="whitespace-nowrap">ซอลลัล</span>');
  expect(draw("โทจองบีกยอลคืออะไร", "th")).toBe('<span class="whitespace-nowrap">โทจองบีกยอล</span>คืออะไร');
  expect(draw("วันปลอดผีกวนที่ตรงกับสุดสัปดาห์", "th")).toBe(
    '<span class="whitespace-nowrap">วันปลอดผีกวน</span>ที่ตรงกับ<span class="whitespace-nowrap">สุดสัปดาห์</span>',
  );
  expect(draw("우리 집 띠와 삼재", "ko")).toBe("우리 집 띠와 삼재");
});

it("번체의 묻는 제목은 쉼표와 물음표로 나뉜 마디를 한 줄에 붙든다", () => {
  const question = (text: string, locale = "zh-hant") => renderToStaticMarkup(<QuestionText text={text} locale={locale} />);
  expect(question("\u54ea\u4e9b\uff1f\u4e00\u8d77\u770b")).toBe('<span class="inline-block">\u54ea\u4e9b\uff1f</span><span class="inline-block">\u4e00\u8d77\u770b</span>');
  expect(question("\u5144\u5f1f\uff0c\u600e\u9ebc\u53eb\uff1f")).toBe('<span class="inline-block">\u5144\u5f1f\uff0c</span><span class="inline-block">\u600e\u9ebc\u53eb\uff1f</span>');
  expect(question("\u600e\u9ebc\u53eb\uff1f")).toBe("\u600e\u9ebc\u53eb\uff1f");
  expect(question("언제예요? 어디예요?", "ko")).toBe("언제예요? 어디예요?");
});
