/**
 * GA4 속성 설정 값. 보존 기간은 ADR 값이고 처리방침 GA4 항목의 개정 시행일은 배포 PR 에서 정한다.
 */
export const GA4_DATA_RETENTION_MONTHS = 14;

/**
 * 처리방침 GA4 항목이 운영에 나가는 날(`YYYY-MM-DD`). 지금 값은 화면 명세 시안의 예시 날짜를 둔 임시값이고
 * 배포 PR 에서 실제 운영 반영 날짜로 바꾼다(배포 체크리스트의 배포 전 항목).
 */
export const PRIVACY_GA4_EFFECTIVE_DATE: string = "2026-11-16";
