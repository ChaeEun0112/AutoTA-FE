import { request } from "./client";
import type { RunData, RunDetailData } from "./types";

/**
 * 코드 실행 (SUB-08). 제출하기 전에 코드를 그 문제의 공개 테스트케이스로 돌려 본다.
 * 접수되면 202로 바로 돌아오고, 결과는 getMyRun으로 2초마다 조회한다.
 * 성적·제출 이력에 남지 않으며, 한 학생이 5초에 한 번만 요청할 수 있다(넘으면 429, RUN-004).
 */
export const runCode = (problemId: number, code: string) =>
  request<RunData>(`/problems/${problemId}/runs`, {
    method: "POST",
    body: JSON.stringify({ code }),
  });

/** 내 코드 실행 결과. status가 PENDING·RUNNING이면 2초 뒤 다시 조회하고, DONE·FAILED에서 멈춘다 */
export const getMyRun = (runId: number) =>
  request<RunDetailData>(`/runs/me/${runId}`);
