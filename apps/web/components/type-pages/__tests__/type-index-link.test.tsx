// @vitest-environment jsdom
import { TYPE_KEYS } from "@crossfate/axes";
import { SIGNS } from "@crossfate/engines";
import { typeNames, type Locale } from "@crossfate/narrate";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";

import TypePage from "@/app/[locale]/type/[slug]/page";
import { TypeIndexLink } from "@/components/type-pages/TypeIndexLink";
import {
  TYPE_PAGE_UI_COPY_KO,
  type TypePageCopy,
  type TypePageUiCopy,
} from "@/content/type-pages/type-pages.ko";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { toSlug } from "@/lib/typeSlug";
import { publicPageSlugs } from "@/server/seo/public-pages";
import {
  allSystemValueLabelsKo,
  type SystemId,
  type SystemValueId,
} from "@/server/type-pages/system-values";
import {
  otherTypes,
  typeIndexPath,
  typeKeyForSlug,
  typePagePath,
  typePageSlug,
  type TypeSystemRow,
} from "@/server/type-pages/type-page-content";
import type {
  SystemValueStat,
  TypeExample,
  TypeProfile,
  TypeProfilesFile,
} from "@/server/type-pages/type-profiles";
import type { TypeCtaPosition } from "@/server/type-pages/ux-key";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 60_000 });

const HUB_LINK_KEY = "ux.type_intro_pages_32.01.hub_link";

function htmlRoot(html: string): HTMLElement {
  const root = document.createElement("div");
  root.innerHTML = html;
  return root;
}

async function typePageRoot(locale: Locale): Promise<HTMLElement> {
  const slug = toSlug(typeNames(locale)[TYPE_KEYS[0]!]!.name);
  const page = await TypePage({ params: Promise.resolve({ locale, slug }) });
  const messages = pickClientMessages(getMessages(locale).ui);
  return htmlRoot(
    renderToStaticMarkup(
      <I18nProvider locale={locale} messages={messages}>
        {page}
      </I18nProvider>,
    ),
  );
}

describe("공용 값 원문 대조", () => {
  it("고정 문구 열세 칸이 화면 명세 표와 같은 글자다", () => {
    expect(TYPE_PAGE_UI_COPY_KO).toEqual({
      ctaLabel: "내 유형 확인하기",
      systemsHeading: "이 유형을 이루는 네 가지 풀이",
      systemsLead:
        "같은 생년월일을 네 가지 풀이가 어떻게 읽는지 모았어요. 아래 값을 가진 사람에게서 이 유형이 자주 나와요.",
      systemsCtaLead: "내 생년월일로는 네 풀이가 어디서 겹치는지 확인해 보세요.",
      exampleHeading: "이 유형이 나오는 생년월일 예시",
      exampleLead:
        "계산에 넣으면 이 유형이 나오는 지어낸 날짜예요. 같은 날 태어나도 성별에 따라 다른 유형이 나올 수 있어요.",
      faqHeading: "자주 묻는 질문",
      faqFixed: {
        question: "내 유형은 어떻게 확인하나요?",
        answer: "생년월일을 넣으면 내 유형과 네 가지 풀이를 무료로 볼 수 있어요. 성별은 넣지 않아도 돼요.",
      },
      hubLink: "32가지 유형 모두 보기",
      hubTitle: "사주·별자리·수비학·태국 점성술로 본 32가지 유형",
      hubLead:
        "생년월일 하나를 네 가지 풀이로 읽고 32가지 유형 가운데 하나로 묶어요. 유형을 누르면 그 유형이 나오는 일간·별자리·생명수·요일을 볼 수 있어요.",
      genderFemale: "여성",
      genderMale: "남성",
    });
  });

  it("사주 값 이름은 일간 열 개다", () => {
    expect(allSystemValueLabelsKo("saju")).toEqual([
      "일간 갑목",
      "일간 을목",
      "일간 병화",
      "일간 정화",
      "일간 무토",
      "일간 기토",
      "일간 경금",
      "일간 신금",
      "일간 임수",
      "일간 계수",
    ]);
  });

  it("태국 점성술 값 이름은 요일 일곱 개다", () => {
    expect(allSystemValueLabelsKo("thai")).toEqual([
      "일요일",
      "월요일",
      "화요일",
      "수요일",
      "목요일",
      "금요일",
      "토요일",
    ]);
  });

  it("서양 별자리 값 이름은 엔진의 열두 별자리 이름과 같은 순서다", () => {
    expect(allSystemValueLabelsKo("western")).toEqual(SIGNS.map((sign) => sign.ko));
  });

  it("생명수 값 이름은 마스터 수를 포함한 열두 개이고 모두 생명수 뒤에 숫자가 온다", () => {
    const labels = allSystemValueLabelsKo("numerology");
    expect(labels).toHaveLength(12);
    for (const label of labels) expect(label).toMatch(/^생명수 [1-9][0-9]?$/);
  });
});

describe("유형 slug 와 유형 키 짝", () => {
  it("유형 키 서른두 개가 모두 slug 를 거쳐 같은 키로 돌아온다", () => {
    expect(TYPE_KEYS).toHaveLength(32);
    const slugs = TYPE_KEYS.map((key) => typePageSlug(key));
    expect(new Set(slugs).size).toBe(32);
    TYPE_KEYS.forEach((key, index) => expect(typeKeyForSlug(slugs[index]!)).toBe(key));
    // 공개 페이지 등록표의 유형 slug 와 같은 집합이어야 유형 페이지 주소와 어긋나지 않는다.
    expect([...slugs].sort()).toEqual([...publicPageSlugs("type")].sort());
  });

  it("깨진 퍼센트 인코딩 slug 는 던지지 않고 유형 키가 없다", () => {
    expect(typeKeyForSlug("%E0%A4%A")).toBeNull();
  });

  it("주소를 디코딩한 형태의 slug 도 같은 유형 키로 풀린다", () => {
    for (const key of TYPE_KEYS) {
      expect(typeKeyForSlug(decodeURIComponent(typePageSlug(key)))).toBe(key);
    }
  });

  it("모르는 slug 와 빈 문자열은 유형 키가 없다", () => {
    expect(typeKeyForSlug("없는-유형")).toBeNull();
    expect(typeKeyForSlug("")).toBeNull();
  });

  it("유형 경로는 한국어 접두어 없이 /type/<slug> 이고 허브 경로는 /type 이다", () => {
    expect(typeIndexPath()).toBe("/type");
    const key = TYPE_KEYS[0]!;
    expect(typePagePath(key)).toBe(`/type/${typePageSlug(key)}`);
  });
});

describe("유형 목록 허브 링크", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("허브 링크를 그리면 /type 으로 가는 링크 하나가 허브 링크 키를 달고 나온다", () => {
    const root = htmlRoot(renderToStaticMarkup(<TypeIndexLink uxKey={HUB_LINK_KEY} locale="ko" />));
    const links = root.querySelectorAll("a");
    expect(links).toHaveLength(1);
    expect(links[0]!.getAttribute("href")).toBe("/type");
    expect(links[0]!.textContent).toBe("32가지 유형 모두 보기");
    expect(links[0]!.getAttribute("data-ux-key")).toBe(HUB_LINK_KEY);
  });

  it("한국어 유형 페이지를 그리면 허브 링크가 하나 나온다", async () => {
    const root = await typePageRoot("ko");
    expect(root.querySelectorAll(`[data-ux-key="${HUB_LINK_KEY}"]`)).toHaveLength(1);
  });

  it("한국어 유형 페이지 아래에 그 쪽이 고른 다른 유형 여덟이 차례대로 걸린다", async () => {
    const root = await typePageRoot("ko");
    const links = [...root.querySelectorAll("section:last-of-type ul a")].map((link) => link.getAttribute("href"));
    expect(links).toEqual(otherTypes(TYPE_KEYS[0]!, "ko").map((type) => `/type/${toSlug(type.name)}`));
  });

  it("영어 유형 페이지를 그리면 영어 목록으로 가는 허브 링크가 하나 나온다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    const root = await typePageRoot("en");
    // 페이지가 실제로 그려졌는지 유형 이름 제목으로 먼저 확인한다.
    expect(root.querySelector("h1")?.textContent).toBe(typeNames("en")[TYPE_KEYS[0]!]!.name);
    const links = root.querySelectorAll(`[data-ux-key="${HUB_LINK_KEY}"]`);
    expect([...links].map((link) => link.getAttribute("href"))).toEqual(["/en/type"]);
  });
});

// ADR-0032 6절이 적은 경로와 런타임 이름. 타입 이름은 런타임에 남지 않아 위 import type 을 typecheck 가 확인한다.
const SIXTH_SECTION_EXPORTS: Readonly<Record<string, readonly string[]>> = {
  "@/server/type-pages/system-values": [
    "SYSTEM_ORDER",
    "SYSTEM_NAMES_KO",
    "SYSTEM_VALUE_IDS",
    "SYSTEM_VALUE_LABELS_KO",
    "SYSTEM_VALUE_SHORT_KO",
    "allSystemValueLabelsKo",
    "systemValuesOf",
  ],
  "@/server/type-pages/type-profiles": [
    "TYPE_PROFILE_SCAN",
    "TYPE_EXAMPLE_SCAN_FIRST",
    "LEADING_LIFT_MIN",
    "LEADING_VALUE_MAX",
    "TYPE_EXAMPLE_MAX",
    "TYPE_PROFILES_PATH",
    "scanBirthInputs",
    "chooseLeading",
    "buildTypeProfiles",
    "serializeTypeProfiles",
    "getTypeProfiles",
    "typeProfile",
    "exampleBirthInput",
    "formatTypeExampleLine",
    "parseTypeExampleLine",
  ],
  "@/content/type-pages/type-pages.ko": ["TYPE_PAGE_COPY_KO", "TYPE_PAGE_UI_COPY_KO"],
  "@/server/type-pages/type-page-content": [
    "typeKeyForSlug",
    "typePageSlug",
    "typePagePath",
    "typeIndexPath",
    "typePageHeading",
    "typeTagline",
    "typeSystemRows",
    "typeSystemValueLine",
    "typeFaqItems",
    "typePageTitle",
    "typePageDescription",
    "validateTypePageCopy",
    "typePageCopyViolations",
  ],
  "@/server/type-pages/ux-key": ["TYPE_INTRO_UX_KEYS", "TYPE_CTA_UX_KEY"],
  "@/components/type-pages/TypeSystemsSection": ["TypeSystemsSection"],
  "@/components/type-pages/TypeCtaLink": ["TypeCtaLink"],
  "@/components/type-pages/TypeSystemsCta": ["TypeSystemsCta"],
  "@/components/type-pages/TypeExamplesSection": ["TypeExamplesSection"],
  "@/components/type-pages/TypeFaqSection": ["TypeFaqSection"],
  "@/components/type-pages/TypeIndexLink": ["TypeIndexLink"],
  "@/components/type-pages/TypeIndexList": ["TypeIndexList"],
  "@/app/[locale]/type/page": ["default", "generateMetadata"],
};

describe("ADR-0032 6절 새 심볼", () => {
  it("6절 런타임 심볼이 모두 그 경로에서 export 된다", async () => {
    expect(Object.keys(SIXTH_SECTION_EXPORTS)).toHaveLength(13);
    const missing: string[] = [];
    for (const [path, names] of Object.entries(SIXTH_SECTION_EXPORTS)) {
      const mod = (await import(/* @vite-ignore */ path)) as Record<string, unknown>;
      for (const name of names) {
        if (mod[name] === undefined) missing.push(`${path} ${name}`);
      }
    }
    expect(missing).toEqual([]);

    expectTypeOf<
      [
        SystemId,
        SystemValueId,
        SystemValueStat,
        TypeExample,
        TypeProfile,
        TypeProfilesFile,
        TypePageCopy,
        TypePageUiCopy,
        TypeSystemRow,
        TypeCtaPosition,
      ]
    >().not.toBeAny();
  });
});
