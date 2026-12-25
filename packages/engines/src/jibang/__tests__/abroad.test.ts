import { describe, expect, it } from "vitest";

import { CLANS, clansOfSurname, placeMatches, romanize, type AbroadClan } from "../index";

const SURNAMES = [...new Set(CLANS.map(({ surname }) => surname))];
const every = SURNAMES.flatMap((surname) => clansOfSurname(surname));

/** 손으로 적은 정본이다. 「국어의 로마자 표기법」 과 부호를 뺀 매큔-라이샤워 표기이고 둘이 같으면 하나만 적었다. */
const PLACES = `
진주 Jinju Chinju|장흥 Jangheung Changhung|제주 Jeju Cheju|곡부 Gokbu Kokpu|창원 Changwon|현풍 Hyeonpung Hyonpung|능성 Neungseong Nungsong|안동 Andong
강릉 Gangneung Kangnung|개성 Gaeseong Kaesong|경주 Gyeongju Kyongju|광산 Gwangsan Kwangsan|광주 Gwangju Kwangju|김녕 Gimnyeong Kimnyong|김해 Gimhae Kimhae|도강 Dogang Togang
부안 Buan Puan|삼척 Samcheok Samchok|상산 Sangsan|서흥 Seoheung Sohung|선산 Seonsan Sonsan|수안 Suan|수원 Suwon|양근 Yanggeun Yanggun
연안 Yeonan Yonan|예안 Yean|울산 Ulsan|의성 Uiseong Uisong|장연 Jangyeon Changyon|전주 Jeonju Chonju|청도 Cheongdo Chongdo|청풍 Cheongpung Chongpung
풍산 Pungsan|해평 Haepyeong Haepyong|금성 Geumseong Kumsong|나주 Naju|영양 Yeongyang Yongyang|의령 Uiryeong Uiryong|풍천 Pungcheon Pungchon|남평 Nampyeong Nampyong
여흥 Yeoheung Yohung|무안 Muan|밀성 Milseong Milsong|밀양 Miryang|반남 Bannam Pannam|순천 Suncheon Sunchon|영해 Yeonghae Yonghae|죽산 Juksan Chuksan
진원 Jinwon Chinwon|평주 Pyeongju Pyongju|함양 Hamyang|온양 Onyang|분성 Bunseong Punsong|성주 Seongju Songju|흥해 Heunghae Hunghae|남포 Nampo
대흥 Daeheung Taehung|초계 Chogye|원주 Wonju|달성 Dalseong Talsong|대구 Daegu Taegu|이천 Icheon Ichon|창녕 Changnyeong Changnyong|일직 Iljik
야로 Yaro|여산 Yeosan Yosan|은진 Eunjin Unjin|거창 Geochang Kochang|고령 Goryeong Koryong|평산 Pyeongsan Pyongsan|영산 Yeongsan Yongsan|청송 Cheongsong Chongsong
순흥 Sunheung Sunhung|안산 Ansan|청주 Cheongju Chongju|함종 Hamjong|영월 Yeongwol Yongwol|고창 Gochang Kochang|동복 Dongbok Tongbok|해주 Haeju
화순 Hwasun|단양 Danyang Tanyang|기계 Gigye Kigye|고흥 Goheung Kohung|문화 Munhwa|정주 Jeongju Chongju|남원 Namwon|무송 Musong
칠원 Chirwon|파평 Papyeong Papyong|함안 Haman|해남 Haenam|고성 Goseong Kosong|공주 Gongju Kongju|덕수 Deoksu Toksu|벽진 Byeokjin Pyokchin
성산 Seongsan Songsan|양성 Yangseong Yangsong|여주 Yeoju Yoju|영천 Yeongcheon Yongchon|용인 Yongin|인천 Incheon Inchon|재령 Jaeryeong Chaeryong|전의 Jeonui Chonui
진보 Jinbo Chinbo|진성 Jinseong Chinsong|평창 Pyeongchang Pyongchang|한산 Hansan|함평 Hampyeong Hampyong|합천 Hapcheon Hapchon|평택 Pyeongtaek Pyongtaek|결성 Gyeolseong Kyolsong
인동 Indong|정선 Jeongseon Chongson|천안 Cheonan Chonan|담양 Damyang Tamyang|동래 Dongnae Tongnae|연일 Yeonil Yonil|하동 Hadong|영광 Yeonggwang Yonggwang
영성 Yeongseong Yongsong|배천 Baecheon Paechon|양주 Yangju|옥천 Okcheon Okchon|임천 Imcheon Imchon|평양 Pyeongyang Pyongyang|풍양 Pungyang|한양 Hanyang
횡성 Hoengseong Hoengsong|상주 Sangju|신안 Sinan|충주 Chungju|여양 Yeoyang Yoyang|평강 Pyeonggang Pyonggang|강화 Ganghwa Kanghwa|삭녕 Sangnyeong Sangnyong
탐진 Tamjin|진양 Jinyang Chinyang|양천 Yangcheon Yangchon|남양 Namyang|장수 Jangsu Changsu|평해 Pyeonghae Pyonghae|회덕 Hoedeok Hoedok`
  .trim()
  .split(/[|\n]/);

describe("땅 이름의 로마자", () => {
  it("본관 땅 143곳의 두 표기가 손으로 적은 것과 같다", () => {
    const made = new Map(every.map(({ seat, place, oldPlace }) => [seat, [seat, place, oldPlace].filter(Boolean).join(" ")]));
    expect([...made.values()].sort()).toEqual([...PLACES].sort());
    expect(PLACES).toHaveLength(143);
  });

  it("글귀의 낱말도 표기법대로 적는다", () => {
    expect(["현고", "학생", "부군", "유인", "신위", "할아버지", "어머니", "외할머니", "씨"].map(romanize)).toEqual(["hyeongo", "haksaeng", "bugun", "yuin", "sinwi", "harabeoji", "eomeoni", "oehalmeoni", "ssi"]);
  });
});

describe("성으로 본관 찾기", () => {
  const seatsOf = (input: string) => clansOfSurname(input).map(({ seat, surnameHanja }) => seat + surnameHanja);

  it("모든 성에 화면에 적을 철자가 있고 어느 철자로 넣어도 자기 본관이 다 나온다", () => {
    for (const surname of SURNAMES) {
      const own = clansOfSurname(surname);
      expect(own, surname).toHaveLength(CLANS.filter((clan) => clan.surname === surname).length);
      expect(own[0]?.family, surname).toMatch(/^[A-Z][a-z]*$/);
      expect(seatsOf(own[0]!.family), surname).toEqual(expect.arrayContaining(own.map(({ seat, surnameHanja }) => seat + surnameHanja)));
    }
  });

  it("흔한 다른 철자와 앞뒤에 붙인 말을 읽는다", () => {
    for (const input of ["Lee", "yi", "RHEE", "Jeonju Lee", "이", "이씨", "\u674e", "\u674e\u6c0f", " Lee "]) expect(seatsOf(input), input).toHaveLength(25);
    for (const input of ["Kim", "Gim", "\uff2b\uff49\uff4d", "Gimhae Kim"]) expect(seatsOf(input), input).toHaveLength(28);
    expect(seatsOf("Shin")).toEqual(["거창\u613c", "고령\u7533", "평산\u7533", "영산\u8f9b"]);
  });

  it("로마자로 넣은 철자를 그대로 돌려준다", () => {
    for (const [input, family] of [["rhee", "Rhee"], ["Jeonju YI", "Yi"], ["Ryu", "Ryu"], ["\u674e", "Lee"]] as const) expect(new Set(clansOfSurname(input).map((clan) => clan.family)), input).toEqual(new Set([family]));
  });

  it("성과 땅의 글자마다 로마자가 있다", () => {
    for (const { seat, surname } of CLANS) expect([...seat, ...surname].map(romanize).join("-")).toMatch(/^[a-z]+(-[a-z]+)+$/);
  });

  it("일본 글자체로 넣은 성을 한국 글자로 찾는다", () => {
    const pairs = [["\u6a29", "\u6b0a"], ["\u5449", "\u5433"], ["\u9ec4", "\u9ec3"], ["\u88f4", "\u88f5"], ["\u8fba", "\u908a"], ["\u53b3", "\u56b4"], ["\u66f9", "\u66fa"], ["\u614e", "\u613c"]] as const;
    for (const [japanese, korean] of pairs) {
      expect(seatsOf(japanese).length, japanese).toBeGreaterThan(0);
      expect(seatsOf(japanese), japanese).toEqual(seatsOf(korean));
    }
  });

  it("모르는 글은 빈 목록이다", () => {
    for (const input of ["", " ", "Smith", "\u30ad\u30e0", "\u7530\u4e2d", "123"]) expect(clansOfSurname(input), input).toEqual([]);
  });
});

describe("본관 자리를 위로 올리기", () => {
  const seatsFor = (surname: string, input: string) => clansOfSurname(surname).filter((clan: AbroadClan) => placeMatches(clan, input)).map(({ seat, seatHanja }) => seat + seatHanja);

  it("해외에서 흔한 철자로 제 본관만 찾는다", () => {
    const typed: Readonly<Record<string, string>> = {
      Kim: "Kimhae=김해 Gimhae=김해 Kyungju=경주 Kyongju=경주 Gyeongju=경주 Kwangsan=광산 Kangnung=강릉 Gangreung=강릉 Kimnyung=김녕 Euisung=의성 Sunsan=선산 Chungdo=청도",
      Lee: "Jeonju=전주 Chonju=전주 Chunju=전주 Junju=전주 Yunan=연안 Sungju=성주 Duksoo=덕수 Hansan=한산",
      Park: "Miryang=밀양 Milyang=밀양 Bannam=반남 Pannam=반남",
      Jung: "Dongnae=동래 Dongrae=동래 Tongnae=동래 Yonil=연일 Hadong=하동",
      Yoon: "Papyung=파평 Papyong=파평",
      Yoo: "Moonhwa=문화",
    };
    for (const [surname, pairs] of Object.entries(typed)) {
      for (const [input, seat] of pairs.split(" ").map((pair) => pair.split("=")) as [string, string][]) expect(new Set(seatsFor(surname, input).map((one) => one.slice(0, 2))), `${surname} ${input}`).toEqual(new Set([seat]));
    }
  });

  it("앞 글자만 넣거나 한글과 일본 글자체로 넣어도 찾는다", () => {
    expect(seatsFor("Kim", "Gimh")).toEqual(["김해\u91d1\u6d77"]);
    expect(seatsFor("Kim", "김")).toEqual(["김녕\u91d1\u5be7", "김해\u91d1\u6d77"]);
    expect(seatsFor("\u674e", "\u5e83\u5dde")).toEqual(["광주\u5ee3\u5dde"]);
    expect(seatsFor("\u674e", "\u5fb3\u6c34")).toEqual(["덕수\u5fb7\u6c34"]);
    expect(seatsFor("Kim", "")).toEqual([]);
  });

  it("같은 성 안에서 표기가 겹치는 본관은 한자가 다른 광주뿐이다", () => {
    for (const surname of SURNAMES) {
      const names = new Map<string, Set<string>>();
      for (const clan of clansOfSurname(surname)) for (const place of [clan.place, clan.oldPlace ?? clan.place]) names.set(place, (names.get(place) ?? new Set()).add(clan.seat));
      for (const [place, seats] of names) expect(seats.size, `${place} ${surname}`).toBe(1);
    }
  });
});
