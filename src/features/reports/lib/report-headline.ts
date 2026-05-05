export interface HeadlineMetric {
  label: string;
  current?: number;
  prior?: number;
  /** When false, an increase is bad (e.g. costs, comeback rate) */
  positiveIsGood?: boolean;
  /** Optional: show this formatted value in the headline (e.g. "$487") */
  formattedCurrent?: string;
  /** Suggestion text when this metric is the headline driver and trending badly */
  actionHint?: string;
}

export interface HeadlineSummary {
  primary: string;
  secondary?: string;
}

function deltaPct(current?: number, prior?: number): number | null {
  if (current == null || prior == null || prior === 0) return null;
  return ((current - prior) / Math.abs(prior)) * 100;
}

function directionWord(delta: number, isGood: boolean): string {
  if (delta >= 0) return isGood ? "up" : "climbed";
  return isGood ? "dropped" : "down";
}

/**
 * Generates a plain-English headline from the most-changed metrics.
 * Per the dashboard-excellence rule (Section 8a), this is the single most
 * important UX element — shop owners read this even if they look at nothing else.
 */
export function generateHeadline(metrics: HeadlineMetric[], fallback: string): HeadlineSummary {
  if (!metrics.length) return { primary: fallback };

  const withDelta = metrics
    .map((metric) => ({ metric, delta: deltaPct(metric.current, metric.prior) }))
    .filter((entry): entry is { metric: HeadlineMetric; delta: number } => entry.delta != null)
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));

  if (!withDelta.length) return { primary: fallback };

  const top = withDelta[0];
  if (!top) return { primary: fallback };

  const topDirectionUp = top.delta >= 0;
  const topIsGood = top.metric.positiveIsGood === false ? !topDirectionUp : topDirectionUp;
  const absDelta = Math.round(Math.abs(top.delta) * 10) / 10;
  const verb = directionWord(top.delta, topIsGood);

  let primary: string;
  if (topIsGood) {
    primary = top.metric.formattedCurrent
      ? `${top.metric.label} is ${verb} ${absDelta}% to ${top.metric.formattedCurrent} vs the prior period — nice work.`
      : `${top.metric.label} is ${verb} ${absDelta}% vs the prior period — things are moving in the right direction.`;
  } else {
    const hint = top.metric.actionHint ? ` ${top.metric.actionHint}` : "";
    primary = top.metric.formattedCurrent
      ? `${top.metric.label} ${verb} ${absDelta}% to ${top.metric.formattedCurrent} and needs attention.${hint}`
      : `${top.metric.label} ${verb} ${absDelta}% vs the prior period.${hint}`;
  }

  const runnerUp = withDelta[1];
  if (!runnerUp) return { primary };

  const ruUp = runnerUp.delta >= 0;
  const ruIsGood = runnerUp.metric.positiveIsGood === false ? !ruUp : ruUp;
  const ruAbs = Math.round(Math.abs(runnerUp.delta) * 10) / 10;
  const ruVerb = directionWord(runnerUp.delta, ruIsGood);
  const secondary = ruIsGood
    ? `Meanwhile, ${runnerUp.metric.label} is ${ruVerb} ${ruAbs}%.`
    : `Also worth noting: ${runnerUp.metric.label} ${ruVerb} ${ruAbs}%.`;

  return { primary, secondary };
}
