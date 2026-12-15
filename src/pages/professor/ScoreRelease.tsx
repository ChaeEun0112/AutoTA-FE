import { useEffect, useState } from "react";
import {
  Badge,
  Button,
  Card,
  ConfirmModal,
  DataTable,
  DateTimePicker,
  EmptyState,
  ErrorMessage,
  ListRow,
  Modal,
  PageHeader,
  ProfessorLayout,
  Select,
  useToast,
} from "../../components";
import { getReleaseTasks } from "./mockScoreRelease";
import { readProfessorAssignments } from "./professorAssignments";
import { readProfessorClasses } from "./professorClassData";
import { setScoreRelease, useProfessorMockState } from "./professorMockState";

type ReleaseTask = ReturnType<typeof getReleaseTasks>[number];
const STATUS = {
  inProgress: { label: "진행중", tone: "info" },
  inReview: { label: "검토중", tone: "amber" },
  released: { label: "공개완료", tone: "success" },
} as const;

const dateTime = new Intl.DateTimeFormat("ko-KR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Seoul",
});

function parseTime(value?: string) {
  if (!value) return NaN;
  return Date.parse(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(value) ? value : value + "+09:00");
}

function releaseStatus(task: ReleaseTask, now: number) {
  if (task.released || parseTime(task.scheduledAt) <= now) return "released";
  const deadline = parseTime(task.deadline);
  return Number.isFinite(deadline) && deadline < now ? "inReview" : "inProgress";
}

function ReleaseSettings({ task, onClose }: { task: ReleaseTask; onClose: () => void }) {
  const [mode, setMode] = useState(task.scheduledAt ? "scheduled" : "now");
  const [date, setDate] = useState(task.scheduledAt?.slice(0, 16) ?? "");
  const [pending, setPending] = useState<{ scheduledAt?: string }>();
  const [error, setError] = useState<string>();
  const toast = useToast();

  function prepare() {
    const now = Date.now();
    if (releaseStatus(task, now) !== "inReview") {
      setError("이 과제는 지금 점수를 공개하거나 예약할 수 없어요.");
      return;
    }
    if (mode === "scheduled" && !(parseTime(date) > Math.max(now, parseTime(task.deadline)))) {
      setError("현재 시각과 과제 마감 이후로 공개 시각을 설정해 주세요.");
      return;
    }
    setError(undefined);
    setPending(mode === "scheduled" ? { scheduledAt: date } : {});
  }

  function save() {
    if (!pending) return;
    if (
      releaseStatus(task, Date.now()) !== "inReview" ||
      (pending.scheduledAt && !(parseTime(pending.scheduledAt) > Date.now()))
    ) {
      setPending(undefined);
      setError("공개 상태가 바뀌었거나 예약 시각이 지났어요. 다시 확인해 주세요.");
      return;
    }
    setScoreRelease(task.id, pending.scheduledAt ? pending : { released: true });
    toast("success", pending.scheduledAt ? "점수 공개 시각을 저장했어요." : "점수를 공개했어요.");
    onClose();
  }

  return (
    <>
      {pending === undefined && (
        <Modal
          open
          title="점수 공개 설정"
          description={task.title}
          onClose={onClose}
          footer={<Button onClick={prepare}>{mode === "now" ? "바로 공개" : "공개 예약"}</Button>}
        >
          <div className="grid gap-4">
            <Select
              label="공개 방식"
              value={mode}
              options={[
                { value: "now", label: "바로 공개" },
                { value: "scheduled", label: "예약 공개" },
              ]}
              onChange={(value) => {
                setMode(value);
                setError(undefined);
              }}
            />
            {mode === "scheduled" && (
              <DateTimePicker
                label="공개 시각 (한국 시간)"
                value={date}
                error={error}
                onChange={(value) => {
                  setDate(value);
                  setError(undefined);
                }}
              />
            )}
            {mode === "now" && error && <ErrorMessage>{error}</ErrorMessage>}
          </div>
        </Modal>
      )}
      <ConfirmModal
        open={pending !== undefined}
        title={pending?.scheduledAt ? "점수 공개 시각을 저장할까요?" : "점수를 바로 공개할까요?"}
        description={pending?.scheduledAt
          ? `${task.title} 과제의 점수를 ${dateTime.format(parseTime(pending.scheduledAt))}(한국 시간)에 공개합니다.`
          : `${task.title} 과제의 점수를 학생에게 바로 공개합니다.`}
        confirmLabel={pending?.scheduledAt ? "공개 시각 저장" : "점수 공개"}
        onCancel={() => setPending(undefined)}
        onConfirm={save}
      />
    </>
  );
}

export function ScoreRelease() {
  const [assignments] = useState(readProfessorAssignments);
  const [classes] = useState(readProfessorClasses);
  const [courseId, setCourseId] = useState(classes[0]?.id);
  const [settingsId, setSettingsId] = useState<number>();
  const [now, setNow] = useState(Date.now);
  const tasks = getReleaseTasks(assignments, useProfessorMockState())
    .filter((task) => task.classId === courseId);
  const selected = tasks.find((task) => task.id === settingsId);
  const nextUpdate = tasks.reduce((next, task) => {
    const deadline = parseTime(task.deadline);
    const releaseAt = parseTime(task.scheduledAt);
    return Math.min(
      next,
      deadline >= now ? deadline + 1 : Infinity,
      releaseAt > now ? releaseAt : Infinity,
    );
  }, Infinity);

  useEffect(() => {
    if (!Number.isFinite(nextUpdate)) return;
    const timer = window.setTimeout(
      () => setNow(Date.now()),
      Math.min(Math.max(nextUpdate - Date.now(), 1), 2_147_483_647),
    );
    return () => window.clearTimeout(timer);
  }, [nextUpdate, now]);

  return (
    <ProfessorLayout>
      <PageHeader eyebrow="PROFESSOR · SCORE RELEASE" title="점수 공개" />
      <div className="grid items-start gap-6 min-[1000px]:grid-cols-[280px_minmax(0,1fr)]">
        <Card title="수업 선택" padding="table">
          {classes.length ? classes.map((course) => (
            <ListRow
              key={course.id}
              title={course.title}
              subtitle={course.term}
              selected={course.id === courseId}
              onClick={() => {
                setCourseId(course.id);
                setSettingsId(undefined);
                setNow(Date.now());
              }}
            />
          )) : <EmptyState title="선택할 수업이 없어요" />}
        </Card>
        <Card title="과제 목록" padding="table">
          <DataTable
            rows={tasks}
            rowKey={(task) => task.id}
            selectedKey={settingsId}
            empty={<EmptyState title={courseId ? "등록된 과제가 없어요" : "수업을 선택해 주세요"} />}
            columns={[
              {
                key: "title",
                header: "과제명",
                render: (task) => {
                  const status = releaseStatus(task, now);
                  return (
                    <div className="grid gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="break-words text-fg">{task.title}</strong>
                        <Badge tone={STATUS[status].tone}>{STATUS[status].label}</Badge>
                      </div>
                      {task.scheduledAt && (
                        <span className="text-sm text-fg-secondary">
                          {status === "released" ? "공개" : "공개 예약"}{" "}
                          {dateTime.format(parseTime(task.scheduledAt))}
                        </span>
                      )}
                    </div>
                  );
                },
              },
              {
                key: "release",
                header: "점수 공개",
                width: 150,
                render: (task) => (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={releaseStatus(task, now) !== "inReview"}
                    aria-label={`${task.title} 점수 공개 또는 예약`}
                    onClick={() => setSettingsId(task.id)}
                  >
                    공개/예약
                  </Button>
                ),
              },
            ]}
          />
        </Card>
      </div>
      {selected && (
        <ReleaseSettings
          key={selected.id}
          task={selected}
          onClose={() => {
            setSettingsId(undefined);
            setNow(Date.now());
          }}
        />
      )}
    </ProfessorLayout>
  );
}
