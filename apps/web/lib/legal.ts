/**
 * 약관과 정책.
 *
 * 유료 상품을 두면 이용약관과 개인정보처리방침과 환불 정책이 있어야 한다.
 * 사업자 정보는 아직 정해지지 않았으므로 비워 두되, 비어 있다는 것을
 * 화면에 그대로 밝힌다. 없는 것을 있는 것처럼 적지 않는다.
 */

import { PRODUCT_LIST } from "@crossfate/narrate";

/** 사업자 정보. 등록을 마치면 채운다. */
export const BUSINESS = {
  serviceName: "교차운세",
  /** 아직 정해지지 않은 값은 비워 둔다. */
  company: "",
  representative: "",
  registrationNumber: "",
  address: "",
  email: "",
  paymentProvider: "",
} as const;

export function businessReady(): boolean {
  return Boolean(BUSINESS.company && BUSINESS.registrationNumber);
}

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalDocument {
  slug: string;
  title: string;
  description: string;
  updatedAt: string;
  intro: string;
  sections: LegalSection[];
}

const UPDATED = "2026-09-07";

const priceLines = PRODUCT_LIST.map(
  (p) => `${p.name} ${p.priceLabel}`,
).join(", ");

export const LEGAL_DOCS: LegalDocument[] = [
  {
    slug: "terms",
    title: "이용약관",
    description: "교차운세 서비스의 이용 조건과 유료 콘텐츠 이용 방법을 안내합니다.",
    updatedAt: UPDATED,
    intro:
      "이 약관은 교차운세가 제공하는 서비스의 이용 조건과 절차, 이용자와 서비스의 권리와 의무를 정합니다.",
    sections: [
      {
        heading: "서비스의 성격",
        paragraphs: [
          "교차운세는 생년월일을 여러 전통 점술 체계로 계산해 결과를 보여주는 오락 목적 서비스입니다.",
          "제공되는 내용은 재미로 즐기는 콘텐츠이며 의학, 법률, 투자, 그 밖의 전문적인 판단을 대신하지 않습니다. 중요한 결정은 해당 분야의 전문가와 상의하시기 바랍니다.",
        ],
      },
      {
        heading: "회원가입",
        paragraphs: [
          "교차운세는 회원가입 없이 이용할 수 있습니다. 결과를 보기 위해 계정을 만들 필요가 없습니다.",
        ],
      },
      {
        heading: "유료 콘텐츠",
        paragraphs: [
          `유료 상품은 다음과 같습니다. ${priceLines}.`,
          "유료 상품은 디지털 콘텐츠이며 결제가 끝나면 즉시 화면에서 열람할 수 있습니다.",
          "결제 수단이 연결되기 전까지는 값을 받지 않고 리포트를 열어 드립니다. 이 경우 화면에 그 사실을 표시합니다.",
        ],
      },
      {
        heading: "책임의 범위",
        paragraphs: [
          "교차운세는 결과의 정확성이나 적중을 보장하지 않습니다.",
          "이용자가 서비스의 내용을 근거로 내린 결정과 그 결과에 대해 교차운세는 책임지지 않습니다.",
        ],
      },
      {
        heading: "약관의 변경",
        paragraphs: [
          "약관이 바뀌면 이 페이지에 바뀐 내용과 적용일을 올립니다.",
        ],
      },
    ],
  },
  {
    slug: "privacy",
    title: "개인정보처리방침",
    description: "교차운세가 어떤 정보를 받고 어떻게 다루는지 안내합니다.",
    updatedAt: UPDATED,
    intro:
      "교차운세는 결과를 계산하는 데 꼭 필요한 정보만 받습니다. 받은 정보를 어떻게 다루는지 아래에 적습니다.",
    sections: [
      {
        heading: "받는 정보",
        paragraphs: [
          "생년월일을 받습니다. 결과를 계산하는 데 반드시 필요합니다.",
          "태어난 시간과 성별과 닉네임은 선택입니다. 넣지 않아도 결과가 나오며, 넣으면 더 자세한 풀이가 나옵니다.",
          "이름, 연락처, 주소, 주민등록번호는 받지 않습니다.",
        ],
      },
      {
        heading: "쓰는 목적",
        paragraphs: [
          "받은 정보는 결과를 계산하고 그 결과를 다시 열어볼 수 있게 하는 데만 씁니다.",
          "광고를 보내거나 다른 곳에 넘기는 데 쓰지 않습니다.",
        ],
      },
      {
        heading: "결과 주소",
        paragraphs: [
          "결과 주소에는 생년월일이 들어가지 않습니다. 무작위로 만든 짧은 문자열만 담기므로 링크를 받은 사람이 주소만 보고 생일을 알아낼 수 없습니다.",
          "개인 결과 화면은 검색엔진에서 제외됩니다.",
        ],
      },
      {
        heading: "보관과 삭제",
        paragraphs: [
          "결과를 다시 열어볼 수 있도록 계산에 쓴 정보를 보관합니다.",
          "삭제를 원하시면 결과 주소와 함께 문의해 주세요. 확인한 뒤 지워 드립니다.",
        ],
      },
      {
        heading: "제3자 제공",
        paragraphs: [
          "받은 정보를 다른 곳에 넘기지 않습니다. 법령에 따라 요구받는 경우에만 예외입니다.",
        ],
      },
    ],
  },
  {
    slug: "refund",
    title: "취소·환불 정책",
    description: "유료 리포트의 청약철회와 환불 기준을 안내합니다.",
    updatedAt: UPDATED,
    intro:
      "유료 리포트는 디지털 콘텐츠입니다. 전자상거래법에 따른 청약철회 기준과 환불 방법을 안내합니다.",
    sections: [
      {
        heading: "청약철회가 가능한 경우",
        paragraphs: [
          "결제한 뒤 리포트를 아직 열어보지 않았다면 결제일로부터 7일 안에 청약철회를 요청할 수 있습니다.",
          "결제는 되었으나 시스템 문제로 리포트가 열리지 않은 경우에도 전액 환불해 드립니다.",
        ],
      },
      {
        heading: "청약철회가 제한되는 경우",
        paragraphs: [
          "리포트를 한 번이라도 열람하셨다면 청약철회가 제한됩니다. 디지털 콘텐츠는 열람하는 순간 제공이 끝나기 때문입니다. 전자상거래법 제17조 제2항 제5호에 따른 것입니다.",
          "결제 화면에서 이 사실을 미리 안내하고 동의를 받습니다.",
        ],
      },
      {
        heading: "결과에 대한 불만",
        paragraphs: [
          "리포트의 내용이 기대와 달랐다는 이유로는 환불이 어렵습니다. 교차운세는 오락 목적 콘텐츠이며 적중을 보장하지 않는다고 미리 밝히고 있습니다.",
          "다만 상품 설명과 실제로 제공된 내용이 다른 경우에는 환불해 드립니다.",
        ],
      },
      {
        heading: "환불 방법",
        paragraphs: [
          "문의 창구로 결제하신 내역과 결과 주소를 알려주시면 확인 후 처리해 드립니다.",
          "환불은 결제하신 수단으로 돌려드리며, 결제대행사 처리 기간에 따라 영업일 기준 3일에서 7일이 걸릴 수 있습니다.",
        ],
      },
    ],
  },
];

export function findLegal(slug: string): LegalDocument | undefined {
  return LEGAL_DOCS.find((d) => d.slug === slug);
}
