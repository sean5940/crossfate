import { KR_PRIMARY_BUTTON } from "@/components/newyear/kr-ui";
import { newyearCopy } from "@/components/newyear/newyear-copy";
import { NewyearNotice } from "@/components/newyear/NewyearNotice";
import { Link } from "@/components/ui/Link";
import { newyearInputPath } from "@/server/newyear/paths";
import type { NewyearLocale } from "@/server/newyear/texts";

/** 결과를 펼치지 못한 화면이다. 깨진 공유 주소와 저장한 입력이 없는 내 결과가 함께 쓴다. */
export function NewyearResultError({ locale }: { locale: NewyearLocale }) {
  return (
    <NewyearNotice
      locale={locale}
      state="error"
      action={
        <Link
          href={newyearInputPath(locale)}
          replace
          prefetch={false}
          data-ux-key="ux.newyear_screens.02.retry_input"
          className={KR_PRIMARY_BUTTON}
        >
          {newyearCopy(locale).state.errorButton}
        </Link>
      }
    />
  );
}
