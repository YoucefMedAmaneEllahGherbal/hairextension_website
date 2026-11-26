import { formatPrice } from "@/lib/utils";

export type SeriesPoint = { label: string; value: number };

const AXIS = "#a89c90";
const GRID = "#eee5da";

function compactEuro(cents: number): string {
  const euros = cents / 100;
  if (euros >= 1000) {
    const k = euros / 1000;
    return `${k.toFixed(k >= 10 ? 0 : 1).replace(".", ",")} k€`;
  }
  return `${Math.round(euros)} €`;
}

type XY = { x: number; y: number };

/* Smooth cubic path (Catmull-Rom → Bézier) */
function smoothPath(points: XY[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M${points[0].x},${points[0].y}`;

  let d = `M${points[0].x},${points[0].y}`;
  const tension = 0.16;

  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;

    const c1x = p1.x + (p2.x - p0.x) * tension;
    const c1y = p1.y + (p2.y - p0.y) * tension;
    const c2x = p2.x - (p3.x - p1.x) * tension;
    const c2y = p2.y - (p3.y - p1.y) * tension;

    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }

  return d;
}

/* ─────────────────────────────────────────────────────────────────
   Revenue area chart
   ───────────────────────────────────────────────────────────────── */
export function RevenueAreaChart({
  points,
  height = 260,
}: {
  points: SeriesPoint[];
  height?: number;
}) {
  const W = 760;
  const H = height;
  const pad = { top: 22, right: 18, bottom: 38, left: 68 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  const max = Math.max(...points.map((p) => p.value), 1);
  const stepX = points.length > 1 ? innerW / (points.length - 1) : 0;
  const px = (i: number) => pad.left + i * stepX;
  const py = (v: number) => pad.top + innerH - (v / max) * innerH;

  const coords = points.map((point, index) => ({ x: px(index), y: py(point.value) }));
  const line = smoothPath(coords);
  const baseline = pad.top + innerH;
  const areaPath = `${line} L${px(points.length - 1).toFixed(1)},${baseline.toFixed(1)} L${px(0).toFixed(1)},${baseline.toFixed(1)} Z`;

  const labelEvery = Math.max(1, Math.ceil(points.length / 6));
  const last = coords[coords.length - 1];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label="Évolution du chiffre d'affaires"
    >
      <defs>
        <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c9a96e" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#c9a96e" stopOpacity="0" />
        </linearGradient>
      </defs>

      {[1, 0.5, 0].map((ratio) => {
        const y = pad.top + innerH * (1 - ratio);
        return (
          <g key={ratio}>
            <line
              x1={pad.left}
              x2={W - pad.right}
              y1={y}
              y2={y}
              stroke={GRID}
              strokeWidth="1"
              strokeDasharray={ratio === 0 ? "0" : "4 6"}
            />
            <text x={pad.left - 12} y={y + 4} textAnchor="end" fontSize="11" fill={AXIS}>
              {compactEuro(max * ratio)}
            </text>
          </g>
        );
      })}

      <path d={areaPath} fill="url(#revenueFill)" />
      <path
        d={line}
        fill="none"
        stroke="#a07840"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {coords.map((point, index) => (
        <g key={`dot-${points[index].label}-${index}`}>
          <circle
            cx={point.x}
            cy={point.y}
            r={index === coords.length - 1 ? 5 : 10}
            fill="transparent"
          >
            <title>{`${points[index].label} — ${formatPrice(points[index].value)}`}</title>
          </circle>
          {(index === coords.length - 1 || points.length <= 10) && (
            <circle
              cx={point.x}
              cy={point.y}
              r="3.4"
              fill="#5c3d2e"
              stroke="#fefcf9"
              strokeWidth="1.6"
            />
          )}
        </g>
      ))}

      {last && points.length > 0 && (
        <text
          x={Math.min(Math.max(last.x, pad.left + 24), W - pad.right - 24)}
          y={Math.max(last.y - 12, pad.top + 8)}
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="#5c3d2e"
        >
          {compactEuro(points[points.length - 1].value)}
        </text>
      )}

      {points.map((point, index) =>
        index % labelEvery === 0 || index === points.length - 1 ? (
          <text
            key={`label-${point.label}-${index}`}
            x={px(index)}
            y={H - 12}
            textAnchor="middle"
            fontSize="11"
            fill={AXIS}
          >
            {point.label}
          </text>
        ) : null
      )}
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Orders per day bars
   ───────────────────────────────────────────────────────────────── */
export function OrdersBarChart({
  points,
  height = 210,
}: {
  points: SeriesPoint[];
  height?: number;
}) {
  const W = 420;
  const H = height;
  const pad = { top: 18, right: 12, bottom: 32, left: 12 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  const max = Math.max(...points.map((p) => p.value), 1);
  const slot = innerW / Math.max(points.length, 1);
  const barW = Math.max(4, Math.min(16, slot * 0.55));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label="Nombre de commandes par jour"
    >
      <defs>
        <linearGradient id="ordersBar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c9a96e" />
          <stop offset="100%" stopColor="#eadfc8" />
        </linearGradient>
      </defs>

      <line
        x1={pad.left}
        x2={W - pad.right}
        y1={pad.top + innerH}
        y2={pad.top + innerH}
        stroke={GRID}
      />

      {points.map((point, index) => {
        const h = (point.value / max) * innerH;
        const x = pad.left + index * slot + (slot - barW) / 2;
        return (
          <g key={`${point.label}-${index}`}>
            <rect
              x={x}
              y={pad.top + innerH - h}
              width={barW}
              height={Math.max(h, point.value > 0 ? 3 : 0)}
              rx={barW / 2}
              fill="url(#ordersBar)"
            >
              <title>{`${point.label} — ${point.value} commande${point.value > 1 ? "s" : ""}`}</title>
            </rect>
          </g>
        );
      })}

      {points.map((point, index) =>
        index % Math.max(1, Math.ceil(points.length / 7)) === 0 ? (
          <text
            key={`label-${point.label}-${index}`}
            x={pad.left + index * slot + slot / 2}
            y={H - 10}
            textAnchor="middle"
            fontSize="10.5"
            fill={AXIS}
          >
            {point.label}
          </text>
        ) : null
      )}
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Monthly revenue bars
   ───────────────────────────────────────────────────────────────── */
export function MonthlyBarChart({
  points,
  height = 250,
}: {
  points: SeriesPoint[];
  height?: number;
}) {
  const W = 700;
  const H = height;
  const pad = { top: 26, right: 16, bottom: 36, left: 62 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  const max = Math.max(...points.map((p) => p.value), 1);
  const slot = innerW / Math.max(points.length, 1);
  const barW = Math.min(38, slot * 0.55);
  const peak = points.reduce((best, point) => (point.value > best.value ? point : best), points[0]);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label="Chiffre d'affaires par mois"
    >
      {[1, 0.5, 0].map((ratio) => {
        const y = pad.top + innerH * (1 - ratio);
        return (
          <g key={ratio}>
            <line
              x1={pad.left}
              x2={W - pad.right}
              y1={y}
              y2={y}
              stroke={GRID}
              strokeDasharray={ratio === 0 ? "0" : "4 6"}
            />
            <text x={pad.left - 12} y={y + 4} textAnchor="end" fontSize="11" fill={AXIS}>
              {compactEuro(max * ratio)}
            </text>
          </g>
        );
      })}

      {points.map((point, index) => {
        const h = (point.value / max) * innerH;
        const x = pad.left + index * slot + (slot - barW) / 2;
        const isPeak = point === peak && point.value > 0;
        return (
          <g key={`${point.label}-${index}`}>
            <rect
              x={x}
              y={pad.top + innerH - h}
              width={barW}
              height={Math.max(h, point.value > 0 ? 4 : 0)}
              rx={6}
              fill={isPeak ? "#a07840" : "#dfcba4"}
            >
              <title>{`${point.label} — ${formatPrice(point.value)}`}</title>
            </rect>
            <text
              x={x + barW / 2}
              y={H - 12}
              textAnchor="middle"
              fontSize="11"
              fill={isPeak ? "#5c3d2e" : AXIS}
              fontWeight={isPeak ? 600 : 400}
            >
              {point.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────
   Order status donut
   ───────────────────────────────────────────────────────────────── */
export function StatusDonut({
  segments,
}: {
  segments: { label: string; value: number; color: string }[];
}) {
  const total = segments.reduce((acc, segment) => acc + segment.value, 0);
  const size = 150;
  const center = size / 2;
  const r = 58;
  const stroke = 18;
  const circumference = 2 * Math.PI * r;

  let offset = 0;
  const arcs = segments
    .filter((segment) => segment.value > 0)
    .map((segment) => {
      const length = (segment.value / Math.max(total, 1)) * circumference;
      const visible = Math.max(length - 3, 0.6);
      const arc = {
        ...segment,
        dashArray: `${visible} ${circumference - visible}`,
        dashOffset: -offset,
      };
      offset += length;
      return arc;
    });

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative shrink-0">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="h-36 w-36"
          role="img"
          aria-label="Répartition des commandes par statut"
        >
          <circle cx={center} cy={center} r={r} fill="none" stroke="#f3ece3" strokeWidth={stroke} />
          {arcs.map((arc) => (
            <circle
              key={arc.label}
              cx={center}
              cy={center}
              r={r}
              fill="none"
              stroke={arc.color}
              strokeWidth={stroke}
              strokeDasharray={arc.dashArray}
              strokeDashoffset={arc.dashOffset}
              strokeLinecap="round"
              transform={`rotate(-90 ${center} ${center})`}
            >
              <title>{`${arc.label} — ${arc.value}`}</title>
            </circle>
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-heading text-2xl font-bold text-brown">{total}</span>
          <span className="text-[0.66rem] text-muted">commandes</span>
        </div>
      </div>

      <ul className="w-full space-y-2.5">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-2.5 text-sm">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: segment.color }}
            />
            <span className="flex-1 truncate text-brown-light">{segment.label}</span>
            <span className="font-semibold text-brown">{segment.value}</span>
            <span className="w-11 text-right text-xs text-muted">
              {total > 0 ? `${Math.round((segment.value / total) * 100)} %` : "0 %"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
