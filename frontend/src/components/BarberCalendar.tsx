import { format, addDays, startOfWeek, addWeeks } from 'date-fns';
import { it } from 'date-fns/locale';
import { useState } from 'react';
import './BarberCalendar.css';

interface BarberCalendarProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  maxDate?: Date;
}

export const BarberCalendar = ({ selectedDate, onSelectDate, maxDate }: BarberCalendarProps) => {
  const [currentWeekStart, setCurrentWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));

  const days = Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i));
  const today = new Date();

  const canGoNext = !maxDate || addDays(currentWeekStart, 7) < maxDate;
  const canGoPrev = currentWeekStart > startOfWeek(today, { weekStartsOn: 1 });

  const goToPrevWeek = () => {
    if (canGoPrev) {
      const newWeekStart = addWeeks(currentWeekStart, -1);
      setCurrentWeekStart(newWeekStart);
      onSelectDate(newWeekStart);
    }
  };

  const goToNextWeek = () => {
    if (canGoNext) {
      const newWeekStart = addWeeks(currentWeekStart, 1);
      setCurrentWeekStart(newWeekStart);
      onSelectDate(newWeekStart);
    }
  };

  const handleDatePickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = new Date(e.target.value);
    onSelectDate(newDate);
    setCurrentWeekStart(startOfWeek(newDate, { weekStartsOn: 1 }));
  };

  return (
    <div className="calendar">
      {/* Mobile: date input */}
      <div className="calendar__mobile">
        <input
          type="date"
          value={format(selectedDate, 'yyyy-MM-dd')}
          min={format(today, 'yyyy-MM-dd')}
          max={maxDate ? format(maxDate, 'yyyy-MM-dd') : undefined}
          onChange={handleDatePickerChange}
          className="input"
        />
      </div>

      {/* Desktop: weekly calendar */}
      <div className="calendar__desktop">
        <button
          onClick={goToPrevWeek}
          disabled={!canGoPrev}
          className={`calendar__nav-btn ${!canGoPrev ? 'calendar__nav-btn--disabled' : ''}`}
          aria-label="Settimana precedente"
        >
          ←
        </button>

        <div className="calendar__days">
          {days.map((day) => {
            const isSelected = format(day, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
            const isToday = format(day, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');
            const isDisabled = !!(maxDate && day > maxDate);

            return (
              <button
                key={day.toISOString()}
                onClick={() => !isDisabled && onSelectDate(day)}
                disabled={isDisabled}
                className={[
                  'calendar__day',
                  isSelected ? 'calendar__day--selected' : '',
                  isDisabled ? 'calendar__day--disabled' : '',
                  isToday && !isSelected ? 'calendar__day--today' : '',
                ].filter(Boolean).join(' ')}
              >
                {isToday && !isSelected && (
                  <span className="calendar__today-dot" aria-hidden="true" />
                )}
                <span className="calendar__day-name">
                  {format(day, 'EEE', { locale: it })}
                </span>
                <span className="calendar__day-number">
                  {format(day, 'd')}
                </span>
                {isToday && (
                  <span className="calendar__today-label">
                    oggi
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          onClick={goToNextWeek}
          disabled={!canGoNext}
          className={`calendar__nav-btn ${!canGoNext ? 'calendar__nav-btn--disabled' : ''}`}
          aria-label="Settimana successiva"
        >
          →
        </button>
      </div>
    </div>
  );
};