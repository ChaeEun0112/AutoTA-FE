/** 과제의 응시 제한 설정. 교수가 과제마다 정한다 */
export interface ExamRules {
  fullscreenRequired: boolean;
  pasteBlocked: boolean;
  activityLogged: boolean;
}

/** 문제 상세를 우선하고, 누락된 값은 과제 목록 응답에서 가져온다. */
export function resolveExamRules(
  problem: Partial<ExamRules>,
  assignment?: Partial<ExamRules>,
): ExamRules | undefined {
  const fullscreenRequired = problem.fullscreenRequired ?? assignment?.fullscreenRequired;
  const pasteBlocked = problem.pasteBlocked ?? assignment?.pasteBlocked;
  const activityLogged = problem.activityLogged ?? assignment?.activityLogged;
  if (
    typeof fullscreenRequired !== "boolean" ||
    typeof pasteBlocked !== "boolean" ||
    typeof activityLogged !== "boolean"
  ) {
    return undefined;
  }
  return { fullscreenRequired, pasteBlocked, activityLogged };
}
