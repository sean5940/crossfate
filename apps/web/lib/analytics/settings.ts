/**
 * GA4 속성 설정 값. 보존 기간은 ADR 값이고 처리방침 GA4 항목의 개정 시행일은 배포 PR 에서 정한다.
 */
export const GA4_DATA_RETENTION_MONTHS = 14;

/**
 * 처리방침 GA4 항목의 개정 시행일(`YYYY-MM-DD`). 2026-11-04 배포 때 이미 예고한 11-06 판에
 * 이 항목을 합쳐 그 판 시행일과 같게 뒀다(사용자 결정).
 */
export const PRIVACY_GA4_EFFECTIVE_DATE: string = "2026-11-06";
