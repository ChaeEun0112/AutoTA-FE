import type { AssignmentItem } from "../../api/types";
import { EXAM_RULES_WHEN_UNSET } from "../../features";

/** 과제의 응시 제한 설정. 교수가 과제마다 정한다 */
export interface ExamRules {
  fullscreenRequired: boolean;
  pasteBlocked: boolean;
  activityLogged: boolean;
}

/**
 * 서버가 준 값이 있으면 그대로 쓰고(false 포함), 아직 내려주지 않으면(서버 배포 전)
 * `EXAM_RULES_WHEN_UNSET`을 쓴다. 과제를 찾지 못한 경우도 마찬가지다.
 */
export function resolveExamRules(a: AssignmentItem | undefined): ExamRules {
  return {
    fullscreenRequired:
      a?.fullscreenRequired ?? EXAM_RULES_WHEN_UNSET.fullscreenRequired,
    pasteBlocked: a?.pasteBlocked ?? EXAM_RULES_WHEN_UNSET.pasteBlocked,
    activityLogged: a?.activityLogged ?? EXAM_RULES_WHEN_UNSET.activityLogged,
  };
}
