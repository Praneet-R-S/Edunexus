'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

export default function StudentCalendarPage() {
  const t = useTranslations();
  const [events, setEvents] = useState<Array<Record<string, unknown>>>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const res = await fetch('/api/calendar');
      const data = await res.json();
      if (data.success) setEvents(data.data);
      setLoading(false);
    };
    load();
  }, []);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const eventTypeColors: Record<string, string> = {
    exam: '#E53935', holiday: '#1E88E5', ptm: '#FB8C00',
    sports: '#43A047', cultural: '#AB47BC', function: '#00897B', vacation: '#5C6BC0',
  };

  const getEventsForDate = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(e => {
      const start = e.start_date as string;
      const end = e.end_date as string;
      return dateStr >= start && dateStr <= end;
    });
  };

  const selectedEvents = selectedDate ? events.filter(e => {
    return selectedDate >= (e.start_date as string) && selectedDate <= (e.end_date as string);
  }) : [];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title"><Calendar size={24} style={{ marginRight: '8px' }} />{t('calendar.title')}</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-lg)' }}>
        {/* Calendar */}
        <div className="card">
          <div className="flex-between mb-lg">
            <button className="btn btn-ghost btn-sm" onClick={() => setCurrentMonth(new Date(year, month - 1))}>
              <ChevronLeft size={18} />
            </button>
            <h3>{currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => setCurrentMonth(new Date(year, month + 1))}>
              <ChevronRight size={18} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
            {days.map(d => (
              <div key={d} style={{ textAlign: 'center', padding: '8px', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-tertiary)' }}>{d}</div>
            ))}
            {Array.from({ length: firstDay }).map((_, i) => <div key={`e-${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dayEvents = getEventsForDate(day);
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isToday = new Date().toISOString().split('T')[0] === dateStr;
              const isSelected = selectedDate === dateStr;

              return (
                <div
                  key={day}
                  onClick={() => setSelectedDate(dateStr)}
                  style={{
                    padding: '8px', textAlign: 'center', cursor: 'pointer',
                    borderRadius: 'var(--radius-sm)', minHeight: '60px',
                    background: isSelected ? 'rgba(92, 107, 192, 0.15)' : isToday ? 'rgba(0, 137, 123, 0.08)' : 'transparent',
                    border: isToday ? '2px solid var(--accent-teal)' : '1px solid transparent',
                    transition: 'all var(--transition-fast)',
                  }}
                  onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = 'var(--bg-card-hover)'; }}
                  onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = isToday ? 'rgba(0, 137, 123, 0.08)' : 'transparent'; }}
                >
                  <div style={{ fontSize: '0.875rem', fontWeight: isToday ? 700 : 400 }}>{day}</div>
                  <div className="flex gap-xs" style={{ justifyContent: 'center', marginTop: '4px', flexWrap: 'wrap' }}>
                    {dayEvents.slice(0, 2).map((ev, j) => (
                      <span key={j} style={{
                        width: '6px', height: '6px', borderRadius: '50%',
                        background: eventTypeColors[ev.event_type as string] || '#5C6BC0',
                      }} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex gap-md mt-md" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
            {Object.entries(eventTypeColors).map(([type, color]) => (
              <div key={type} className="flex gap-xs text-xs" style={{ alignItems: 'center' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: color }} />
                {t(`calendar.${type}`)}
              </div>
            ))}
          </div>
        </div>

        {/* Event Details */}
        <div className="card">
          <h3 className="card-title mb-md">{t('calendar.upcoming')}</h3>
          <div className="flex-col gap-sm">
            {(selectedDate ? selectedEvents : events.slice(0, 6)).map(ev => (
              <div key={ev.id as string} style={{
                padding: 'var(--space-md)', borderRadius: 'var(--radius-md)',
                background: 'var(--bg-tertiary)', borderLeft: `3px solid ${eventTypeColors[ev.event_type as string]}`,
              }}>
                <div className="flex-between">
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{ev.title as string}</div>
                  <span className="badge" style={{ background: `${eventTypeColors[ev.event_type as string]}20`, color: eventTypeColors[ev.event_type as string] }}>
                    {t(`calendar.${ev.event_type}`)}
                  </span>
                </div>
                {ev.description ? <p className="text-sm text-muted mt-sm">{String(ev.description)}</p> : null}
                <div className="text-xs text-tertiary mt-sm">
                  {new Date(ev.start_date as string).toLocaleDateString()} {ev.start_date !== ev.end_date ? `— ${new Date(ev.end_date as string).toLocaleDateString()}` : ''}
                  {ev.venue ? ` • ${String(ev.venue)}` : ''}
                </div>
              </div>
            ))}
            {selectedDate && selectedEvents.length === 0 && (
              <p className="text-muted text-center p-md">{t('calendar.noEvents')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
