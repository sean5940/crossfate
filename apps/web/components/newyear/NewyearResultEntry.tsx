import { KR_BODY, KR_CAPTION, KrWeave } from "@/components/newyear/kr-ui";
import { NewyearEntryLink } from "@/components/newyear/NewyearEntryLink";
import { newyearCopy } from "@/components/newyear/newyear-copy";
import { patchClass } from "@/components/ui/Patch";
import type { NewyearLocale } from "@/i18n/newyear-locales";
// 이 모듈이 서버 쪽 `newyear-copy` 에 한국어·영어 밖 언어의 문구를 채운다.
import "@/server/newyear/locale-packs";

const UX_KEY = "ux.result_expectation_gap_2.01.next_newyear";

/** 개인 결과 끝에서 신년 운세로 가는 조각이다. 결과의 생년월일은 넘기지 않아 신년 입력 화면에서 새로 넣는다. */
export function NewyearResultEntry({ locale }: { locale: NewyearLocale }) {
  const { entry } = newyearCopy(locale);
  return (
    // 바로 아래 날짜 화면 목록과 솔기를 겹쳐 한 묶음으로 보이게 한다.
    <div className="-mb-[2px] grid bg-(--kr-seam-line) p-[2px]">
      <NewyearEntryLink locale={locale} place="result" uxKey={UX_KEY} className={`${patchClass("kr-yeonchija")} min-h-14`}>
        <KrWeave />
        <span className={`${KR_BODY} block font-bold`}>{entry.name}</span>
        <span className={`${KR_CAPTION} block`}>{entry.desc}</span>
      </NewyearEntryLink>
    </div>
  );
}
