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
  /**
   * 이탈 기록 전송 (POST /problems/{id}/away-events, PROC-08). 서버 PR #68이 develop에 머지되었다.
   * 개발 서버에 배포되기 전에는 요청이 실패해도 풀이를 방해하지 않고 무시된다(api/away.ts).
   */
  awayReport: true,
  /**
   * 제출 전 코드 실행 (POST /problems/{id}/runs, GET /runs/me/{id}, SUB-08).
   * 서버 PR #66이 develop에 머지되었다. 개발 서버에 배포되기 전에는 false로 두면 실행 버튼이 보이지 않는다.
   */
  run: true,
} as const;

/**
 * 과제의 응시 제한 설정(전체화면 필수, 붙여넣기 차단, 과정 기록 수집)을 서버가 아직 내려주지 않을 때
 * (서버 #52 배포 전) 쓰는 값. 서버가 값을 내려주면(true·false 모두) 항상 서버 값을 쓰고 이 값은 쓰지 않는다.
 * 서버가 배포되면 이 객체와 사용하는 곳을 지워도 된다.
 */
export const EXAM_RULES_WHEN_UNSET = {
  fullscreenRequired: true,
  pasteBlocked: true,
  activityLogged: false,
} as const;
