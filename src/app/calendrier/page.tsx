'use client';

import { useState } from 'react';
import { Header } from '@/components/layout';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    addMonths,
    subMonths,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    isToday,
} from 'date-fns';
import { fr } from 'date-fns/locale';

// Mock data for events
const mockEvents: Record<string, { count: number; urgent: boolean }> = {
    '2024-12-15': { count: 2, urgent: false },
    '2024-12-18': { count: 1, urgent: true },
    '2024-12-22': { count: 3, urgent: false },
    '2024-12-25': { count: 1, urgent: false },
};

export default function CalendrierPage() {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
    const weekDays = ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'];

    const getEventForDay = (date: Date) => {
        const key = format(date, 'yyyy-MM-dd');
        return mockEvents[key];
    };

    return (
        <>
            <Header title="📅 Calendrier" />
            <main className="page">
                {/* Month Navigation */}
                <div className="flex items-center justify-between mb-6">
                    <button
                        onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                        className="btn btn-ghost btn-icon"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <h2 className="text-lg font-semibold capitalize">
                        {format(currentMonth, 'MMMM yyyy', { locale: fr })}
                    </h2>
                    <button
                        onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                        className="btn btn-ghost btn-icon"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>

                {/* Calendar Grid */}
                <div className="card-static p-4 mb-6">
                    <div className="calendar-grid mb-2">
                        {weekDays.map((day) => (
                            <div key={day} className="calendar-header">
                                {day}
                            </div>
                        ))}
                    </div>

                    <div className="calendar-grid">
                        {days.map((day) => {
                            const event = getEventForDay(day);
                            const isCurrentMonth = isSameMonth(day, currentMonth);
                            const isSelected = selectedDate && isSameDay(day, selectedDate);

                            return (
                                <button
                                    key={day.toISOString()}
                                    onClick={() => setSelectedDate(day)}
                                    className={`calendar-day ${isToday(day) ? 'today' : ''} ${!isCurrentMonth ? 'other-month' : ''} ${event ? 'has-events' : ''} ${isSelected ? 'ring-2 ring-[var(--color-accent-primary)]' : ''}`}
                                    style={event?.urgent ? { '--event-color': 'var(--color-danger)' } as React.CSSProperties : undefined}
                                >
                                    <span>{format(day, 'd')}</span>
                                    {event && (
                                        <span
                                            className="absolute bottom-1 w-1.5 h-1.5 rounded-full"
                                            style={{ background: event.urgent ? 'var(--color-danger)' : 'var(--color-accent-primary)' }}
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Selected Day Events */}
                {selectedDate && (
                    <div className="animate-fade-in">
                        <h3 className="section-title mb-3">
                            {format(selectedDate, 'EEEE d MMMM', { locale: fr })}
                        </h3>

                        {getEventForDay(selectedDate) ? (
                            <div className="space-y-2">
                                {/* Mock event items */}
                                <div className="card list-item">
                                    <div className="avatar">JD</div>
                                    <div className="list-item-content">
                                        <div className="list-item-title">Jean Dupont</div>
                                        <div className="list-item-subtitle">YouTube Premium • 5€</div>
                                    </div>
                                    <span className="badge badge-warning">Renouvellement</span>
                                </div>
                            </div>
                        ) : (
                            <div className="card-static empty-state py-8">
                                <p>Aucune échéance ce jour</p>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </>
    );
}
