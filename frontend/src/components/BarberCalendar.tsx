import { format, addDays, startOfWeek, addWeeks } from 'date-fns';
import { it } from 'date-fns/locale';
import { useState } from 'react';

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
    <div>
      <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
        <span className="mr-2">📅</span>
        Seleziona una data
      </h3>

      {/* Date picker per mobile */}
      <div className="md:hidden mb-4">
        <input
          type="date"
          value={format(selectedDate, 'yyyy-MM-dd')}
          min={format(today, 'yyyy-MM-dd')}
          max={maxDate ? format(maxDate, 'yyyy-MM-dd') : undefined}
          onChange={handleDatePickerChange}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-lg"
        />
      </div>

      {/* Calendario settimanale per tablet e desktop */}
      <div className="hidden md:flex items-center gap-2">
        <button
          onClick={goToPrevWeek}
          disabled={!canGoPrev}
          className={`p-3 rounded-lg flex-shrink-0 ${canGoPrev ? 'bg-primary-500 text-white hover:bg-primary-600' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
        >
          ←
        </button>

        <div className="flex-1 grid grid-cols-7 gap-1">
          {days.map((day) => {
            const isSelected = format(day, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
            const isToday = format(day, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');
            const isDisabled = maxDate && day > maxDate;

            return (
              <button
                key={day.toISOString()}
                onClick={() => !isDisabled && onSelectDate(day)}
                disabled={isDisabled}
                className={`
                  p-3 rounded-xl text-center transition-all border-2 relative
                  ${isSelected
                    ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white border-primary-600 shadow-lg scale-105'
                    : isDisabled
                    ? 'bg-gray-100 border-gray-200 text-gray-300 cursor-not-allowed'
                    : 'bg-white border-gray-200 hover:border-primary-300 hover:shadow-md'
                  }
                  ${isToday && !isSelected ? 'border-primary-300 ring-2 ring-primary-100' : ''}
                `}
              >
                {isToday && !isSelected && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-primary-500 rounded-full"></span>
                )}
                <div className={`text-xs font-semibold uppercase ${isSelected ? 'text-primary-100' : 'text-gray-500'}`}>
                  {format(day, 'EEE', { locale: it })}
                </div>
                <div className={`text-2xl font-bold ${isSelected ? 'text-white' : 'text-gray-800'}`}>
                  {format(day, 'd')}
                </div>
                {isToday && (
                  <div className={`text-xs mt-1 font-medium ${isSelected ? 'text-primary-100' : 'text-primary-600'}`}>
                    Oggi
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <button
          onClick={goToNextWeek}
          disabled={!canGoNext}
          className={`p-3 rounded-lg flex-shrink-0 ${canGoNext ? 'bg-primary-500 text-white hover:bg-primary-600' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
        >
          →
        </button>
      </div>
    </div>
  );
};