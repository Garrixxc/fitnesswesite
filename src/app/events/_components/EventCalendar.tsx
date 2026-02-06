'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SPORT_LABELS } from '@/lib/events-constants';
import type { Sport } from '@prisma/client';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export type CalendarEvent = {
  id: string;
  slug: string;
  title: string;
  sport: Sport;
  startDate: string;
  city: string | null;
  coverImage: string | null;
  featured: boolean;
  registrationTypes: { id: string; name: string; price: number }[];
};

interface EventCalendarProps {
  selectedDate: Date | null;
  onSelectDate: (date: Date) => void;
  onMonthChange?: (month: Date) => void;
  eventsByDate: Record<string, CalendarEvent[]>;
  loading?: boolean;
}

function toDateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function isToday(d: Date) {
  const t = new Date();
  return d.getDate() === t.getDate() && d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear();
}

export function EventCalendar({
  selectedDate,
  onSelectDate,
  onMonthChange,
  eventsByDate,
  loading,
}: EventCalendarProps) {
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d;
  });

  const { monthLabel, weeks } = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const startPad = first.getDay();
    const daysInMonth = last.getDate();
    const days: (Date | null)[] = [];
    for (let i = 0; i < startPad; i++) days.push(null);
    for (let d = 1; d <= daysInMonth; d++) days.push(new Date(year, month, d));
    const rows: (Date | null)[][] = [];
    for (let i = 0; i < days.length; i += 7) rows.push(days.slice(i, i + 7));
    if (rows.length && rows[rows.length - 1].length < 7) {
      const lastRow = rows[rows.length - 1];
      while (lastRow.length < 7) lastRow.push(null);
    }
    return {
      monthLabel: viewDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
      weeks: rows,
    };
  }, [viewDate]);

  const prevMonth = () => {
    setViewDate((d) => {
      const next = new Date(d.getFullYear(), d.getMonth() - 1, 1);
      onMonthChange?.(next);
      return next;
    });
  };
  const nextMonth = () => {
    setViewDate((d) => {
      const next = new Date(d.getFullYear(), d.getMonth() + 1, 1);
      onMonthChange?.(next);
      return next;
    });
  };

  return (
    <div className="rounded-3xl border border-charcoal/10 bg-[#F5F5F5] p-4 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.06)] sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-charcoal">{monthLabel}</h3>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={prevMonth}
            className="rounded-full p-2 text-charcoal/70 transition-colors hover:bg-white hover:text-charcoal"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={nextMonth}
            className="rounded-full p-2 text-charcoal/70 transition-colors hover:bg-white hover:text-charcoal"
            aria-label="Next month"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="overflow-hidden">
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-charcoal/60">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-2">
              {day}
            </div>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={`${viewDate.getFullYear()}-${viewDate.getMonth()}`}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-7 gap-1"
          >
            {weeks.flat().map((cell, i) => {
              if (!cell) return <div key={`e-${i}`} className="aspect-square" />;
              const key = toDateKey(cell);
              const hasEvents = (eventsByDate[key]?.length ?? 0) > 0;
              const selected =
                selectedDate &&
                cell.getDate() === selectedDate.getDate() &&
                cell.getMonth() === selectedDate.getMonth() &&
                cell.getFullYear() === selectedDate.getFullYear();
              const today = isToday(cell);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSelectDate(cell)}
                  className={`
                    relative flex flex-col items-center justify-center aspect-square rounded-xl text-sm font-medium transition-all duration-200
                    ${selected ? 'bg-charcoal text-white shadow-md' : ''}
                    ${today && !selected ? 'ring-2 ring-charcoal/40 ring-offset-2 ring-offset-[#F5F5F5]' : ''}
                    ${!selected ? 'hover:bg-white hover:shadow-sm text-charcoal' : ''}
                    ${hasEvents && !selected ? 'font-semibold' : ''}
                  `}
                >
                  {cell.getDate()}
                  {hasEvents && !selected && (
                    <span className="mt-0.5 h-1 w-1 rounded-full bg-charcoal/50" />
                  )}
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
      {loading && (
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-charcoal/10">
          <motion.div
            className="h-full bg-charcoal/30"
            initial={{ width: '0%' }}
            animate={{ width: '40%' }}
            transition={{ repeat: Infinity, duration: 0.8 }}
            style={{ width: '40%' }}
          />
        </div>
      )}
    </div>
  );
}
