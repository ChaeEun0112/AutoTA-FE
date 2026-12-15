import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../../api/client";
import { getMyRun, runCode } from "../../api/runs";
import type { RunDetailData } from "../../api/types";

/** 서버가 결과를 다시 조회하라고 정한 간격 (SUB-08) */
const POLL_MS = 2000;
/**
 * 이 시간이 지나도 끝나지 않으면 그만 기다리고 안내한다.
 * 서버는 요청 후 65초 안에 시작하지 못한 실행을 FAILED로 바꾸지만, 화면에서도 끝없이 조회하지 않게 상한을 둔다.
 */
const MAX_WAIT_MS = 150_000;
/** 서버가 한 학생의 실행 요청을 받는 간격. 이 동안은 버튼을 막아 429를 미리 피한다 */
const COOLDOWN_MS = 5000;
/** 조회가 연달아 이만큼 실패하면 멈춘다 (한두 번은 네트워크 흔들림으로 보고 넘긴다) */
const MAX_POLL_FAILURES = 3;

export type RunPhase =
  /** 아직 실행하지 않았다 */
  | "idle"
  /** 실행 요청을 보내는 중 */
  | "requesting"
  /** 접수되어 결과를 기다리는 중 (서버 status: PENDING·RUNNING) */
  | "polling"
  /** 실행이 끝났다 (서버 status: DONE) */
  | "done"
  /** 실행 시스템이 실패했다 (서버 status: FAILED). 학생 코드의 에러가 아니다 */
  | "failed"
  /** 최대 대기 시간이 지나도 끝나지 않았다 */
  | "timeout"
  /** 요청·조회가 오류로 끝났다 (error에 안내 문구) */
  | "error";

/** 실행 API가 주는 오류 코드별 안내. 없는 코드는 서버가 준 message를 쓴다 */
function runErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    switch (err.code) {
      case "RUN-004":
        return "잠시 후 다시 실행해 주세요. 실행은 5초에 한 번만 할 수 있어요.";
      case "RUN-003":
        return "이 문제는 코드 실행을 지원하지 않아요.";
      case "RUN-001":
        return "실행 기록을 찾을 수 없어요. 다시 실행해 주세요.";
      case "RUN-002":
        return "이 실행 결과를 볼 수 있는 권한이 없어요.";
      case "COMMON-400":
        return "실행할 코드를 입력해 주세요.";
      case "SUBMISSION-004":
        return "코드가 너무 커서 실행할 수 없어요. (64KB 이하)";
      case "COURSE-004":
        return "참여하지 않은 수업의 문제예요.";
      case "PROBLEM-001":
        return "문제를 찾을 수 없어요.";
      case "NETWORK":
        return "서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.";
      case "COMMON-500":
        return "서버 오류가 발생했어요. 잠시 후 다시 시도해 주세요.";
      default:
        return err.message;
    }
  }
  return "잠시 후 다시 시도해 주세요.";
}

/**
 * 제출 전 코드 실행 (SUB-08).
 * run(code)로 실행을 요청하면 결과를 2초마다 조회하고, DONE·FAILED가 되면 멈춘다.
 * 다시 실행하거나 화면을 떠나면 이전 조회는 멈춘다. 실행은 제출 이력·성적에 남지 않는다.
 */
export function useCodeRun(problemId: number) {
  const [phase, setPhase] = useState<RunPhase>("idle");
  const [result, setResult] = useState<RunDetailData | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** 요청 직후 5초 동안 true. 서버의 호출 제한(429)을 미리 피한다 */
  const [cooling, setCooling] = useState(false);

  /** 이 값이 바뀌면(다시 실행·화면 이탈) 진행 중이던 조회는 결과를 버리고 멈춘다 */
  const generation = useRef(0);
  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const coolTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** 실행을 요청한 때부터 재는 마감 타이머. 조회 요청이 응답하지 않고 멈춰 있어도 때가 되면 안내한다 */
  const deadlineTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = useCallback(() => {
    generation.current += 1;
    if (pollTimer.current) clearTimeout(pollTimer.current);
    pollTimer.current = null;
    if (deadlineTimer.current) clearTimeout(deadlineTimer.current);
    deadlineTimer.current = null;
  }, []);

  // 화면을 떠나면 조회와 타이머를 모두 멈춘다
  useEffect(
    () => () => {
      stop();
      if (coolTimer.current) clearTimeout(coolTimer.current);
    },
    [stop],
  );

  const run = useCallback(
    async (code: string) => {
      stop();
      const mine = generation.current;
      setPhase("requesting");
      setResult(null);
      setError(null);
      setCooling(true);
      if (coolTimer.current) clearTimeout(coolTimer.current);
      coolTimer.current = setTimeout(() => setCooling(false), COOLDOWN_MS);

      // 요청이나 조회가 응답하지 않고 멈춰도 마감 시간이 되면 멈추고 안내한다.
      // generation을 올려 멈춰 있던 요청이 나중에 응답해도 결과를 버린다.
      deadlineTimer.current = setTimeout(() => {
        if (mine !== generation.current) return;
        generation.current += 1;
        if (pollTimer.current) clearTimeout(pollTimer.current);
        pollTimer.current = null;
        setPhase("timeout");
      }, MAX_WAIT_MS);

      let runId: number;
      try {
        runId = (await runCode(problemId, code)).id;
      } catch (err) {
        if (mine !== generation.current) return;
        if (deadlineTimer.current) clearTimeout(deadlineTimer.current);
        setError(runErrorMessage(err));
        setPhase("error");
        return;
      }
      if (mine !== generation.current) return;
      setPhase("polling");

      const startedAt = Date.now();
      let failures = 0;
      const poll = async () => {
        try {
          const data = await getMyRun(runId);
          if (mine !== generation.current) return;
          failures = 0;
          if (data.status === "DONE") {
            if (deadlineTimer.current) clearTimeout(deadlineTimer.current);
            setResult(data);
            setPhase("done");
            return;
          }
          if (data.status === "FAILED") {
            if (deadlineTimer.current) clearTimeout(deadlineTimer.current);
            setResult(data);
            setPhase("failed");
            return;
          }
          // PENDING·RUNNING: 아직 끝나지 않았다
          setResult(data);
        } catch (err) {
          if (mine !== generation.current) return;
          failures += 1;
          const fatal =
            !(err instanceof ApiError) ||
            err.code !== "NETWORK" ||
            failures >= MAX_POLL_FAILURES;
          if (fatal) {
            if (deadlineTimer.current) clearTimeout(deadlineTimer.current);
            setError(runErrorMessage(err));
            setPhase("error");
            return;
          }
        }
        if (Date.now() - startedAt >= MAX_WAIT_MS) {
          if (deadlineTimer.current) clearTimeout(deadlineTimer.current);
          setPhase("timeout");
          return;
        }
        pollTimer.current = setTimeout(poll, POLL_MS);
      };
      await poll();
    },
    [problemId, stop],
  );

  /** 결과를 지우고 처음 상태로 돌린다 */
  const reset = useCallback(() => {
    stop();
    setPhase("idle");
    setResult(null);
    setError(null);
  }, [stop]);

  /** 요청을 보내는 중이거나 결과를 기다리는 중이다 */
  const busy = phase === "requesting" || phase === "polling";

  return { phase, result, error, busy, cooling, run, reset };
}
