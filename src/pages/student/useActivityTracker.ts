import { useRef } from "react";
import type { SubmitActivity } from "../../api/types";

/** 이 시간(ms)보다 오래 쉬었다가 입력하면 쉰 시간은 "입력이 있었던 시간"에 넣지 않는다 */
const IDLE_CAP_MS = 5000;
/** 붙여넣기 이벤트 뒤 이 시간(ms) 안에 들어온 변경만 그 붙여넣기로 본다 */
const PASTE_WINDOW_MS = 200;

/**
 * 과정 기록 수집(PROC-04): 편집기 입력을 지표로만 요약한다. 키 입력 원문은 저장하지 않는다.
 * 서버 `activity` 필드(제출 요청)의 여덟 값과 같은 이름으로 만든다.
 * 화면을 다시 그릴 필요가 없는 값이라 모두 ref에 둔다.
 */
export function useActivityTracker() {
  const s = useRef({
    openedAt: new Date(),
    activeMs: 0,
    insertedChars: 0,
    deletedChars: 0,
    maxInsertChars: 0,
    pasteAttempts: 0,
    pastedChars: 0,
    lastEditAt: null as number | null,
    pending: null as { chars: number; at: number } | null,
  });

  /** 붙여넣기·끌어다 놓기 시도. 막힌 경우는 시도 횟수만 늘고 글자는 들어가지 않는다 */
  const onPasteAttempt = (info: { chars: number; blocked: boolean }) => {
    const t = s.current;
    t.pasteAttempts += 1;
    if (!info.blocked) t.pending = { chars: info.chars, at: Date.now() };
  };

  /** 편집기 값이 바뀔 때 호출한다. 앞뒤 공통 부분을 빼고 넣은·지운 글자 수를 센다 */
  const onEdit = (prev: string, next: string) => {
    if (prev === next) return;
    const t = s.current;
    const now = Date.now();
    let p = 0;
    const max = Math.min(prev.length, next.length);
    while (p < max && prev[p] === next[p]) p++;
    let q = 0;
    while (
      q < max - p &&
      prev[prev.length - 1 - q] === next[next.length - 1 - q]
    )
      q++;
    const removed = prev.length - p - q;
    const added = next.length - p - q;

    // 직전에 붙여넣기·끌어놓기가 있었다면 이번에 들어온 글자는 타이핑이 아니다
    let pasted = 0;
    if (t.pending && now - t.pending.at <= PASTE_WINDOW_MS && added > 0)
      pasted = Math.min(added, t.pending.chars);
    t.pending = null;

    if (t.lastEditAt !== null)
      t.activeMs += Math.min(now - t.lastEditAt, IDLE_CAP_MS);
    t.lastEditAt = now;
    t.deletedChars += removed;
    t.insertedChars += added - pasted;
    t.pastedChars += pasted;
    t.maxInsertChars = Math.max(t.maxInsertChars, added);
  };

  /** 제출 직전에 호출한다. 제출하는 코드의 길이도 브라우저가 세어 함께 보낸다 */
  const snapshot = (code: string): SubmitActivity => {
    const t = s.current;
    return {
      openedAt: t.openedAt.toISOString(),
      activeMs: t.activeMs,
      insertedChars: t.insertedChars,
      deletedChars: t.deletedChars,
      maxInsertChars: t.maxInsertChars,
      pasteAttempts: t.pasteAttempts,
      pastedChars: t.pastedChars,
      finalCodeLength: code.length,
    };
  };

  return { onEdit, onPasteAttempt, snapshot };
}
