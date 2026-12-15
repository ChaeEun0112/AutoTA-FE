import type { Assignment } from "./professorAssignments";
import { isScoreReleased, type useProfessorMockState } from "./professorMockState";

export function getReleaseTasks(
  assignments: Assignment[],
  state: ReturnType<typeof useProfessorMockState>,
) {
  return assignments.map((assignment) => ({
    ...assignment,
    released: isScoreReleased(assignment.id, state),
    scheduledAt: state.releases[assignment.id]?.scheduledAt,
  }));
}
