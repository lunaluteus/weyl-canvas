export type MathJaxLoadStatus = "loading" | "ready" | "unavailable";

const statusText: Record<MathJaxLoadStatus, string> = {
  loading: "Loading MathJax",
  ready: "MathJax ready",
  unavailable: "MathJax unavailable",
};

export function MathJaxBadge({ status }: { status: MathJaxLoadStatus }) {

  return (
    <div className={`mathJaxBadge ${status}`} role="status" aria-live="polite">
      <span className="statusDot" />
      {statusText[status]}
    </div>
  );
}
