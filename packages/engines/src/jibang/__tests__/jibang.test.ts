import { describe, expect, it } from "vitest";

import { CLANS, HANGUL_ONLY, hangulLine, hangulPhrase, hanjaLine, hasHanja, isWhole, JIBANG_KINS, JIBANG_PHRASES, needsClan, readClan, soundOf, type Clan, type HangulKin } from "../index";
import json from "./clan-sources.json";

interface SourceRow extends Clan {
  /** 위키백과의 본관 항목이다. `surname` 이 있으면 「한국의 성씨」 표의 줄이고 성과 본관이 따로 적혀 있다. 항목이 없는 본관 하나만 신문 기사가 대신한다. */
  wiki?: { title: string; rev: number; surname?: string; quote: string };
  news?: { title: string; publisher: string; date: string; url: string; quote: string };
  ency: { id: string; title: string; name: string; quote: string };
}
const sources: readonly SourceRow[] = json;

const HANJA = /^[\u3400-\u9fff]+$/;
const charsOf = (kin: (typeof JIBANG_KINS)[number], clan: Clan | null) => hanjaLine(kin, clan).map((cell) => ("char" in cell ? cell.char : "")).join("");
const [KIMHAE] = CLANS.filter(({ seat, surname }) => seat === "김해" && surname === "김");

describe("지방 글귀", () => {
  it("관계마다의 글귀와 소리가 정본과 같다", () => {
    expect(Object.fromEntries(JIBANG_KINS.map((kin) => [kin, `${JIBANG_PHRASES[kin].hanja.join("{}")} ${JIBANG_PHRASES[kin].sound.join("{}")}`]))).toEqual({
      father: "\u986f\u8003\u5b78\u751f\u5e9c\u541b\u795e\u4f4d 현고학생부군신위",
      mother: "\u986f\u59a3\u5b7a\u4eba{}\u6c0f\u795e\u4f4d 현비유인{}씨신위",
      grandfather: "\u986f\u7956\u8003\u5b78\u751f\u5e9c\u541b\u795e\u4f4d 현조고학생부군신위",
      grandmother: "\u986f\u7956\u59a3\u5b7a\u4eba{}\u6c0f\u795e\u4f4d 현조비유인{}씨신위",
      great_grandfather: "\u986f\u66fe\u7956\u8003\u5b78\u751f\u5e9c\u541b\u795e\u4f4d 현증조고학생부군신위",
      great_grandmother: "\u986f\u66fe\u7956\u59a3\u5b7a\u4eba{}\u6c0f\u795e\u4f4d 현증조비유인{}씨신위",
      great_great_grandfather: "\u986f\u9ad8\u7956\u8003\u5b78\u751f\u5e9c\u541b\u795e\u4f4d 현고조고학생부군신위",
      great_great_grandmother: "\u986f\u9ad8\u7956\u59a3\u5b7a\u4eba{}\u6c0f\u795e\u4f4d 현고조비유인{}씨신위",
      husband: "\u986f\u8f9f\u5b78\u751f\u5e9c\u541b\u795e\u4f4d 현벽학생부군신위",
      wife: "\u4ea1\u5ba4\u5b7a\u4eba{}\u6c0f\u795e\u4f4d 망실유인{}씨신위",
      brother: "\u986f\u5144\u5b78\u751f\u5e9c\u541b\u795e\u4f4d 현형학생부군신위",
      brother_wife: "\u986f\u5144\u5ac2\u5b7a\u4eba{}\u6c0f\u795e\u4f4d 현형수유인{}씨신위",
    });
  });

  it("한자마다 소리가 하나씩 있고 호환 한자가 없다", () => {
    for (const kin of JIBANG_KINS) {
      const line = hanjaLine(kin, KIMHAE ?? null);
      expect(isWhole(line), kin).toBe(true);
      for (const cell of line) if ("char" in cell) expect([HANJA.test(cell.char), /^[가-힣]$/.test(cell.sound), cell.char.normalize("NFC") === cell.char], `${kin} ${cell.sound}`).toEqual([true, true, true]);
    }
  });

  it("아내에게 높이는 첫 글자를 쓰지 않고 남자분을 높이는 말을 여자분에게 쓰지 않는다", () => {
    expect(charsOf("wife", null)).not.toContain("\u986f");
    for (const kin of JIBANG_KINS) expect(charsOf(kin, null).includes("\u5e9c\u541b"), kin).toBe(!needsClan(kin));
  });

  it("본관을 모르면 빈자리를 남기고 완성으로 치지 않는다", () => {
    for (const kin of JIBANG_KINS) {
      const line = hanjaLine(kin, null);
      expect(isWhole(line), kin).toBe(!needsClan(kin));
      expect(line.filter((cell) => "gap" in cell), kin).toHaveLength(needsClan(kin) ? 1 : 0);
      expect(isWhole(hangulLine(kin)), kin).toBe(true);
    }
    expect(soundOf(hanjaLine("mother", null), "[본관]")).toBe("현비유인[본관]씨신위");
    expect(soundOf(hanjaLine("grandmother", KIMHAE ?? null), "")).toBe("현조비유인김해김씨신위");
  });

  it("외조부모님은 한글 글귀만 있고 본관을 묻지 않는다", () => {
    const kins = Object.keys(HANGUL_ONLY) as HangulKin[];
    expect(kins.map(hangulPhrase)).toEqual(["외할아버지신위", "외할머니신위"]);
    for (const kin of kins) expect([hasHanja(kin), needsClan(kin), isWhole(hangulLine(kin))], kin).toEqual([false, false, true]);
    expect(JIBANG_KINS.every(hasHanja)).toBe(true);
  });
});

describe("본관 표", () => {
  const key = (clan: Clan) => [clan.seat, clan.surname, clan.seatHanja, clan.surnameHanja].join(" ");
  const nfc = (text: string) => text.normalize("NFC");
  const PLAIN: Readonly<Record<string, string>> = { 류: "유", 림: "임", 로: "노", 라: "나", 량: "양", 려: "여", 리: "이" };
  const plain = (surname: string) => PLAIN[surname] ?? surname;

  it("출처 자료와 표의 줄이 하나도 빠지지 않고 같다", () => {
    expect(new Set(CLANS.map(key)).size).toBe(CLANS.length);
    expect([...CLANS.map(key)].sort()).toEqual(sources.map(key).sort());
  });

  it.each(sources)("$seat $surname씨의 한자를 두 원문이 똑같이 적는다", (row) => {
    // 위키백과: 「김해 김씨(○○ ○氏)」. 대백과: 「본관은 김해(○○)」 와 성명의 첫 글자.
    // 「한국의 성씨」 표: 「고(○)」 와 「제주(○○)」.
    const listed = [row.wiki?.quote, row.wiki?.surname].map((text) => /^([가-힣]+)\((\p{Script=Han}+)\)$/u.exec(nfc(text ?? "")));
    // 신문: 「광주(○○)김씨」. 성의 한자는 적지 않아 대백과의 성명에서만 본다.
    const wiki = /^([가-힣]{2,4}) ?([가-힣])씨 ?\((\p{Script=Han}{2,4}) ?(\p{Script=Han})\u6c0f/u.exec(nfc(row.wiki?.quote ?? ""));
    const news = /^([가-힣]{2,4})\((\p{Script=Han}{2,4})\)([가-힣])씨/u.exec(nfc(row.news?.quote ?? ""));
    const seat = /^본관은?\s*([가-힣]{2,4})\s*\((\p{Script=Han}{2,4})(?:\)|$)/u.exec(nfc(row.ency.quote));
    expect([row.wiki, row.news].filter(Boolean)).toHaveLength(1);
    if (row.news) expect(news?.slice(1)).toEqual([row.seat, row.seatHanja, row.surname]);
    else if (row.wiki?.surname) expect([listed[0]?.[1], plain(listed[1]?.[1] ?? ""), listed[0]?.[2], listed[1]?.[2]]).toEqual([row.seat, row.surname, row.seatHanja, row.surnameHanja]);
    else expect(wiki?.slice(1).map((part, at) => (at === 1 ? plain(part) : part))).toEqual([row.seat, row.surname, row.seatHanja, row.surnameHanja]);
    expect(seat?.slice(1)).toEqual([row.seat, row.seatHanja]);
    expect([plain(row.ency.title[0] ?? ""), nfc(row.ency.name)[0]]).toEqual([row.surname, row.surnameHanja]);
    expect([...nfc(row.ency.name)]).toHaveLength([...row.ency.title].length);
    if (row.wiki) expect(row.wiki.rev).toBeGreaterThan(0);
    expect(row.ency.id).toMatch(/^E\d{7}$/);
  });

  it("위키백과 말고 신문으로 견준 줄은 광주 김씨 하나다", () => {
    expect(sources.filter(({ news }) => news).map(key)).toEqual(["광주 김 \u5149\u5dde \u91d1"]);
  });

  it("본관 글자 수가 소리와 같고 호환 한자가 없다", () => {
    for (const { seat, seatHanja, surname, surnameHanja } of CLANS) {
      expect([...seatHanja], seat).toHaveLength(seat.length);
      expect([...surnameHanja], surname).toHaveLength(surname.length);
      expect(HANJA.test(seatHanja + surnameHanja), `${seat} ${surname}`).toBe(true);
    }
  });
});

describe("본관과 성 읽기", () => {
  const found = (seat: string, surname: string) => {
    const reading = readClan(seat, surname);
    return reading.status === "found" ? reading.clans.map((clan) => clan.seatHanja + clan.surnameHanja) : reading.status;
  };

  it("후보가 하나뿐이어도 목록으로 돌려준다", () => {
    expect(found("김해", "김")).toEqual(["\u91d1\u6d77\u91d1"]);
    expect(found(" 김해 ", "김씨")).toEqual(["\u91d1\u6d77\u91d1"]);
  });

  it("한글이 같은 본관이 둘이면 둘 다 돌려준다", () => {
    expect(found("광주", "이")).toEqual(["\u5149\u5dde\u674e", "\u5ee3\u5dde\u674e"]);
    expect(found("광주", "김")).toEqual(["\u5149\u5dde\u91d1", "\u5ee3\u5dde\u91d1"]);
  });

  it("다 넣지 않았거나 잘못 넣은 칸을 가른다", () => {
    expect(readClan("", "김").status).toBe("typing");
    expect(readClan("김ㅎ", "김").status).toBe("typing");
    expect(readClan("\u91d1\u6d77", "김")).toEqual({ status: "not_hangul", field: "seat" });
    expect(readClan("김해", "Kim")).toEqual({ status: "not_hangul", field: "surname" });
    expect(readClan("김해김씨", "").status).toBe("seat_with_surname");
    expect(readClan("없는곳", "김").status).toBe("unknown");
  });
});
