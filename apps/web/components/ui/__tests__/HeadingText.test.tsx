import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";

import { HeadingText } from "../HeadingText";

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
