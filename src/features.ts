/**
 * 서버(API 명세 v1.8, Must 범위)가 아직 주지 않는 기능의 화면 표시 여부.
 * 서버에 해당 API가 생기면 true로 바꾸면 화면이 다시 나타난다.
 */
export const FEATURES = {
  /**
   * 점수·공개 점수 (RES-05). 서버 PR #62가 develop에 머지되어 목록·상세에 score, scoreReleased가 내려온다.
   * 개발 서버에 배포되기 전에는 값이 없어 "공개 전"으로 보인다.
   */
  score: true,
  /** 교수 평가 상태 (S3) */
  review: false,
  /** 공지·알림 (API 없음) */
  notices: false,
} as const;
