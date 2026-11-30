import { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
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

  const periodTotals = useMemo(() => {
    const collected = visibleData.reduce((sum, d) => sum + d.collected, 0);
    const pending = visibleData[visibleData.length - 1]?.outstanding ?? 0;
    const overdue = visibleData[visibleData.length - 1]?.overdue ?? 0;
    return { collected, pending, overdue };
  }, [visibleData]);

  const yTicks = useMemo(() => {
    return [0, 0.25, 0.5, 0.75, 1].map((ratio) => Math.round(maxTotal * ratio));
  }, [maxTotal]);

  const activePoint = hoveredIndex !== null ? visibleData[hoveredIndex] : null;

  return (
    <section className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-start gap-3.5">
          <div className="h-10 w-10 rounded-xl bg-[#1C2942]/5 border border-slate-200 flex items-center justify-center text-[#1C2942] shrink-0">
            <BarChart3 className="h-5 w-5 text-teal-600" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#1C2942] tracking-tight">
              Monthly Receivables &amp; Collections
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Collected settlements compared against pending and overdue balances
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Legend */}
          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500 inline-block" aria-hidden="true" />
              Collected
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2.5 w-2.5 rounded-xs bg-amber-400 inline-block" aria-hidden="true" />
              Pending
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="h-2.5 w-2.5 rounded-xs bg-rose-400 inline-block" aria-hidden="true" />
              Overdue
            </span>
          </div>

          {/* Range Switch */}
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/70">
            <button
              type="button"
              onClick={() => {
                setRange('6m');
                setHoveredIndex(null);
              }}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 ${
                range === '6m'
                  ? 'bg-[#1C2942] text-white shadow-xs'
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
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 ${
                range === '12m'
                  ? 'bg-[#1C2942] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              12 Months
            </button>
          </div>
        </div>
      </div>

      {/* Period Summary / Hover Readout Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-3.5 px-4 mt-4 rounded-xl bg-slate-50/90 border border-slate-200/70 text-xs">
        {activePoint ? (
          <div className="flex flex-wrap items-center gap-4 text-slate-700">
            <span className="font-semibold text-[#1C2942]">{activePoint.label} 2026 Breakdown</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-mono tabular-nums font-medium text-emerald-700">
              Collected: {formatCurrency(activePoint.collected, currency, { decimals: 0 })}
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-mono tabular-nums font-medium text-amber-700">
              Pending: {formatCurrency(activePoint.outstanding, currency, { decimals: 0 })}
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-mono tabular-nums font-medium text-rose-600">
              Overdue: {formatCurrency(activePoint.overdue, currency, { decimals: 0 })}
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-4 text-slate-600">
            <span className="font-medium text-[#1C2942]">
              {range === '6m' ? '6-Month' : '12-Month'} Collected:{' '}
              <span className="font-mono font-semibold tabular-nums text-emerald-700">
                {formatCurrency(periodTotals.collected, currency, { decimals: 0 })}
              </span>
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>
              Current Pending:{' '}
              <span className="font-mono font-semibold tabular-nums text-amber-700">
                {formatCurrency(periodTotals.pending, currency, { decimals: 0 })}
              </span>
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>
              Current Overdue:{' '}
              <span className="font-mono font-semibold tabular-nums text-rose-600">
                {formatCurrency(periodTotals.overdue, currency, { decimals: 0 })}
              </span>
            </span>
          </div>
        )}

        <div className="font-mono tabular-nums text-[11px] text-slate-500">
          Ceiling: {formatCurrency(maxTotal, currency, { compact: true, decimals: 0 })}
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="mt-6 relative">
        <div className="flex gap-3">
          {/* Y-Axis Labels */}
          <div className="flex flex-col-reverse justify-between h-72 pb-7 pr-2 text-right font-mono text-[11px] tabular-nums text-slate-400 select-none shrink-0">
            {yTicks.map((tick) => (
              <span key={tick}>{formatCurrency(tick, currency, { compact: true, decimals: 0 })}</span>
            ))}
          </div>

          {/* Grid + Bars */}
          <div className="relative flex-1 h-72">
            {/* Horizontal dashed grid lines */}
            <div className="absolute inset-0 bottom-7 flex flex-col-reverse justify-between pointer-events-none">
              {yTicks.map((tick, i) => (
                <div
                  key={tick}
                  className={`w-full ${
                    i === 0 ? 'border-t border-slate-200' : 'border-t border-dashed border-slate-200/80'
                  }`}
                />
              ))}
            </div>

            {/* Columns */}
            <div className="relative h-full pb-7 flex items-end justify-between gap-2 sm:gap-3.5">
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
                    className={`group relative flex-1 h-full flex flex-col justify-end items-center rounded-xl transition-colors duration-150 px-1 ${
                      isHovered ? 'bg-slate-100/80 ring-1 ring-slate-200/80' : ''
                    }`}
                  >
                    <div className="w-full max-w-[44px] h-full flex items-end justify-center gap-1.5 pt-3">
                      {/* Collected Bar (Emerald) */}
                      <div
                        className="w-1/2 bg-emerald-500 rounded-t-md transition-all duration-200 group-hover:bg-emerald-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
                        style={{ height: `${Math.max(collectedPct, 2)}%` }}
                        title={`${point.label} Collected: ${formatCurrency(point.collected, currency, { decimals: 0 })}`}
                      />

                      {/* Open Receivables Stacked Bar (Amber Pending + Pastel Red Overdue) */}
                      <div className="w-1/2 h-full flex flex-col justify-end">
                        <div
                          className="w-full bg-rose-400 rounded-t-md transition-all duration-200 group-hover:bg-rose-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
                          style={{ height: `${overduePct}%` }}
                          title={`${point.label} Overdue: ${formatCurrency(point.overdue, currency, { decimals: 0 })}`}
                        />
                        <div
                          className={`w-full bg-amber-400 transition-all duration-200 group-hover:bg-amber-500 ${
                            overduePct === 0 ? 'rounded-t-md' : 'border-t border-white/60'
                          }`}
                          style={{ height: `${pendingPct}%` }}
                          title={`${point.label} Pending: ${formatCurrency(point.outstanding, currency, { decimals: 0 })}`}
                        />
                      </div>
                    </div>

                    {/* X-Axis Label */}
                    <span
                      className={`absolute bottom-0.5 text-[11px] font-medium tabular-nums transition-colors ${
                        isHovered ? 'text-[#1C2942] font-semibold' : 'text-slate-500'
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
