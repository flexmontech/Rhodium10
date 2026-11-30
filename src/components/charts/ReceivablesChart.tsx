import { useMemo, useState } from 'react';
import { CurrencyCode, MonthlyReceivablePoint } from '../../types/domain';
import { formatCurrency } from '../../utils/formatters';

interface ReceivablesChartProps {
  data: MonthlyReceivablePoint[];
  currency: CurrencyCode;
}

export function ReceivablesChart({ data, currency }: ReceivablesChartProps) {
  const [range, setRange] = useState<'6m' | '12m'>('12m');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const visibleData = useMemo(() => {
    return range === '6m' ? data.slice(-6) : data;
  }, [data, range]);

  const maxTotal = useMemo(() => {
    const rawMax = Math.max(
      ...visibleData.map((d) => Math.max(d.collected, d.outstanding + d.overdue)),
      10000
    );
    return Math.ceil(rawMax / 10000) * 10000;
  }, [visibleData]);

  const yTicks = useMemo(() => {
    return [0, 0.25, 0.5, 0.75, 1].map((ratio) => Math.round(maxTotal * ratio));
  }, [maxTotal]);

  const activePoint = hoveredIndex !== null ? visibleData[hoveredIndex] : null;

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Monthly Receivables &amp; Collections</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Settled payments vs. open and overdue balances across billing periods
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2.5 w-2.5 rounded-xs bg-blue-600 inline-block" aria-hidden="true" />
              Collected
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2.5 w-2.5 rounded-xs bg-slate-300 inline-block" aria-hidden="true" />
              Pending
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2.5 w-2.5 rounded-xs bg-red-500 inline-block" aria-hidden="true" />
              Overdue
            </span>
          </div>

          <div className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200/80">
            <button
              type="button"
              onClick={() => {
                setRange('6m');
                setHoveredIndex(null);
              }}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                range === '6m'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              6 Months
            </button>
            <button
              type="button"
              onClick={() => {
                setRange('12m');
                setHoveredIndex(null);
              }}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                range === '12m'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              12 Months
            </button>
          </div>
        </div>
      </div>

      {/* Hover summary strip — keeps layout height completely stable */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs border-b border-slate-100">
        {activePoint ? (
          <div className="flex flex-wrap items-center gap-4 text-slate-700">
            <span className="font-semibold text-slate-900">{activePoint.label} 2026</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-mono tabular-nums text-blue-700">
              Collected: {formatCurrency(activePoint.collected, currency, { decimals: 0 })}
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-mono tabular-nums text-slate-600">
              Pending: {formatCurrency(activePoint.outstanding, currency, { decimals: 0 })}
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-mono tabular-nums text-red-600">
              Overdue: {formatCurrency(activePoint.overdue, currency, { decimals: 0 })}
            </span>
          </div>
        ) : (
          <div className="text-slate-500">
            Hover over any monthly column to inspect collected vs. open receivables breakdown.
          </div>
        )}
        <div className="font-mono tabular-nums text-slate-500">
          Peak Scale: {formatCurrency(maxTotal, currency, { compact: true })}
        </div>
      </div>

      {/* Chart Area */}
      <div className="mt-5 relative">
        <div className="flex gap-3">
          {/* Y-Axis Labels */}
          <div className="flex flex-col-reverse justify-between h-60 pb-6 pr-2 text-right font-mono text-[11px] tabular-nums text-slate-400 select-none shrink-0">
            {yTicks.map((tick) => (
              <span key={tick}>{formatCurrency(tick, currency, { compact: true, decimals: 0 })}</span>
            ))}
          </div>

          {/* Grid + Bars */}
          <div className="relative flex-1 h-60">
            {/* Horizontal grid lines */}
            <div className="absolute inset-0 bottom-6 flex flex-col-reverse justify-between pointer-events-none">
              {yTicks.map((tick) => (
                <div key={tick} className="w-full border-t border-slate-100" />
              ))}
            </div>

            {/* Columns */}
            <div className="relative h-full pb-6 flex items-end justify-between gap-2 sm:gap-3">
              {visibleData.map((point, idx) => {
                const collectedPct = Math.min(100, (point.collected / maxTotal) * 100);
                const pendingPct = Math.min(100, (point.outstanding / maxTotal) * 100);
                const overduePct = Math.min(100, (point.overdue / maxTotal) * 100);
                const isHovered = hoveredIndex === idx;

                return (
                  <div
                    key={point.monthKey}
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    className={`group relative flex-1 h-full flex flex-col justify-end items-center rounded-md transition-colors px-0.5 ${
                      isHovered ? 'bg-slate-50/90' : ''
                    }`}
                  >
                    <div className="w-full max-w-[38px] h-full flex items-end justify-center gap-1 pt-2">
                      {/* Collected Bar */}
                      <div
                        className="w-1/2 bg-blue-600 rounded-t-[3px] transition-all duration-200 group-hover:bg-blue-700"
                        style={{ height: `${Math.max(collectedPct, 2)}%` }}
                        title={`${point.label} Collected: ${formatCurrency(point.collected, currency, { decimals: 0 })}`}
                      />
                      {/* Open Receivables Stacked Bar (Pending + Overdue) */}
                      <div className="w-1/2 h-full flex flex-col justify-end">
                        <div
                          className="w-full bg-red-500 rounded-t-[3px] transition-all duration-200 group-hover:bg-red-600"
                          style={{ height: `${overduePct}%` }}
                          title={`${point.label} Overdue: ${formatCurrency(point.overdue, currency, { decimals: 0 })}`}
                        />
                        <div
                          className={`w-full bg-slate-300 transition-all duration-200 group-hover:bg-slate-400 ${
                            overduePct === 0 ? 'rounded-t-[3px]' : ''
                          }`}
                          style={{ height: `${pendingPct}%` }}
                          title={`${point.label} Pending: ${formatCurrency(point.outstanding, currency, { decimals: 0 })}`}
                        />
                      </div>
                    </div>

                    {/* X-Axis Label */}
                    <span
                      className={`absolute -bottom-0.5 text-[11px] font-medium tabular-nums transition-colors ${
                        isHovered ? 'text-slate-900' : 'text-slate-500'
                      }`}
                    >
                      {point.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
