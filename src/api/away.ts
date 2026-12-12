import { request } from "./client";

/** 이탈 종류 (PROC-08). 시각은 보내지 않는다. 서버가 받은 시각을 쓴다 */
export type AwayType =
  | "FULLSCREEN_EXIT"
  | "TAB_HIDDEN"
  | "WINDOW_BLUR"
  | "RETURN";

/**
 * 이탈·복귀를 서버에 알린다 (POST /problems/{problemId}/away-events).
 * 탭이 가려지는 순간에는 일반 요청이 취소될 수 있어 keepalive로 보낸다.
 * (sendBeacon은 Authorization 헤더를 실을 수 없어 쓰지 않는다)
 * 서버는 설정이 꺼져 있거나 마감 후면 저장하지 않고 성공으로 응답한다.
 * 기록 전송이 풀이를 방해하면 안 되므로 실패해도 학생에게 알리지 않고 넘긴다.
 */
export const reportAway = (problemId: number, type: AwayType): Promise<void> =>
  request<null>(`/problems/${problemId}/away-events`, {
    method: "POST",
    body: JSON.stringify({ type }),
    keepalive: true,
  }).then(
    () => undefined,
    () => undefined,
  );
