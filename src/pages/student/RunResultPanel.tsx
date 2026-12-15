import { Loader2, Terminal } from "lucide-react";
import { Badge, Banner, Card } from "../../components";
import type { ApiVerdict, RunDetailData, RunTestcase } from "../../api/types";
import type { RunPhase } from "./useCodeRun";

/** 케이스 판정을 학생에게 보여 주는 말과 색 */
const VERDICT: Record<
  ApiVerdict,
  { label: string; tone: "success" | "danger" | "neutral" }
> = {
  AC: { label: "정답", tone: "success" },
  WA: { label: "오답", tone: "danger" },
  TLE: { label: "시간 초과", tone: "danger" },
  MLE: { label: "메모리 초과", tone: "danger" },
  RE: { label: "실행 오류", tone: "danger" },
  SKIPPED: { label: "실행 안 함", tone: "neutral" },
};

/** 입력·출력·에러처럼 줄바꿈을 그대로 보여 줘야 하는 글. 길면 안에서 스크롤한다 */
function Pre({
  children,
  danger,
}: {
  children: string;
  danger?: boolean;
}) {
  return (
    <pre
      className={`m-0 max-h-[180px] overflow-auto rounded-lg px-3.5 py-2.5 font-mono text-[13px] leading-5 whitespace-pre-wrap break-words ${
        danger ? "bg-danger-bg text-danger-fg" : "bg-[#F6F7FA] text-fg"
      }`}
    >
      {children === "" ? " " : children}
    </pre>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <div className="text-xs leading-4 font-bold text-fg-secondary">
        {label}
      </div>
      {children}
    </div>
  );
}

/**
 * 같은 에러 메시지가 여러 케이스에 반복되면(문법 오류는 모든 케이스가 같은 메시지가 된다) 한 번만 보여 준다.
 * 반복되는 메시지가 하나뿐일 때만 위로 올리고, 케이스마다 다르면 케이스 안에 그대로 둔다.
 */
function sharedError(cases: RunTestcase[]): string | null {
  const msgs = cases
    .map((c) => c.errorMessage)
    .filter((m): m is string => !!m);
  if (msgs.length < 2) return null;
  const first = msgs[0];
  return msgs.every((m) => m === first) ? first : null;
}

function CaseCard({
  c,
  hideError,
}: {
  c: RunTestcase;
  hideError: boolean;
}) {
  const v = VERDICT[c.verdict];
  return (
    <div className="grid gap-3 rounded-xl border border-border p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <strong className="text-[15px]">케이스 {c.no}</strong>
          <Badge tone={v.tone}>{v.label}</Badge>
        </div>
        {c.timeMs != null && (
          <span className="text-xs text-fg-secondary">{c.timeMs} ms</span>
        )}
      </div>
      {c.verdict === "SKIPPED" ? (
        <p className="m-0 text-sm leading-6 text-fg-secondary">
          앞 케이스에서 실행이 중단되어 이 케이스는 실행하지 못했어요.
        </p>
      ) : (
        <>
          <Field label="입력">
            <Pre>{c.input}</Pre>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="기대 출력">
              <Pre>{c.expectedOutput}</Pre>
            </Field>
            <Field label="내 출력">
              <Pre>{c.actualOutput ?? ""}</Pre>
            </Field>
          </div>
        </>
      )}
      {!hideError && c.errorMessage && (
        <Field label="에러 메시지">
          <Pre danger>{c.errorMessage}</Pre>
        </Field>
      )}
    </div>
  );
}

/**
 * 제출 전 코드 실행 결과 (SUB-08). 공개 테스트케이스의 케이스별 결과만 있고, 문제 전체의 판정이나 점수는 없다.
 * 실행은 제출 이력과 성적에 남지 않는다.
 */
export function RunResultPanel({
  phase,
  result,
  error,
}: {
  phase: RunPhase;
  result: RunDetailData | null;
  error: string | null;
}) {
  const cases = result?.testcases ?? [];
  const shared = sharedError(cases);
  const passed = cases.filter((c) => c.verdict === "AC").length;

  return (
    <Card
      title="실행 결과"
      icon={<Terminal size={20} strokeWidth={1.75} aria-hidden />}
    >
      <div className="grid gap-4">
        <p className="m-0 text-[13px] leading-5 text-fg-secondary">
          공개 테스트케이스로만 실행하고, 제출 이력과 성적에는 남지 않아요.
        </p>

        {phase === "idle" && (
          <p className="m-0 text-[15px] leading-6 text-fg-secondary">
            “코드 실행”을 누르면 공개 테스트케이스로 코드를 돌려 볼 수 있어요.
          </p>
        )}

        {(phase === "requesting" || phase === "polling") && (
          <div
            className="flex items-center gap-3 text-[15px] text-fg-secondary"
            role="status"
          >
            <Loader2 size={20} className="animate-spin" aria-hidden />
            {phase === "requesting"
              ? "실행을 요청하고 있어요…"
              : result?.status === "RUNNING"
                ? "코드를 실행하고 있어요…"
                : "실행 순서를 기다리고 있어요…"}
          </div>
        )}

        {phase === "failed" && (
          <Banner type="warning" title="실행에 실패했어요">
            실행 시스템 문제로 실행하지 못했어요. 코드 문제가 아니니 다시 실행해
            주세요.
          </Banner>
        )}

        {phase === "timeout" && (
          <Banner type="warning" title="실행이 오래 걸리고 있어요">
            결과를 받지 못했어요. 잠시 후 다시 실행해 주세요.
          </Banner>
        )}

        {phase === "error" && error && (
          <Banner type="warning" title="실행하지 못했어요">
            {error}
          </Banner>
        )}

        {phase === "done" &&
          (cases.length === 0 ? (
            <p className="m-0 text-[15px] leading-6 text-fg-secondary">
              실행할 공개 테스트케이스가 없어요.
            </p>
          ) : (
            <>
              <div className="text-[15px] font-medium">
                공개 테스트케이스 {cases.length}개 중{" "}
                <strong className="font-bold">{passed}개</strong> 정답
              </div>
              {shared && (
                <Field label="에러 메시지 (모든 케이스 공통)">
                  <Pre danger>{shared}</Pre>
                </Field>
              )}
              <div className="grid gap-3">
                {cases.map((c) => (
                  <CaseCard key={c.no} c={c} hideError={shared !== null} />
                ))}
              </div>
              <p className="m-0 text-xs leading-5 text-fg-secondary">
                내 출력은 1KB, 에러 메시지는 마지막 4KB까지만 보여요.
              </p>
            </>
          ))}
      </div>
    </Card>
  );
}
