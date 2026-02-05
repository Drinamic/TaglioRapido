import { format, addDays, startOfWeek } from 'date-fns';
import { it } from 'date-fns/locale';

interface BarberCalendarProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

export const BarberCalendar = ({ selectedDate, onSelectDate }: BarberCalendarProps) => {
  // Genera i prossimi 7 giorni
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Seleziona una data
      </h3>

      <div className="grid grid-cols-7 gap-2">
        {days.map((day) => {
          const isSelected = format(day, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
          const isToday = format(day, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');

          return (
            <button
              key={day.toISOString()}
              onClick={() => onSelectDate(day)}
              className={`
                p-3 rounded-lg text-center transition-all border-2
                ${isSelected ? 'bg-primary-600 text-white border-primary-600' : 'bg-white border-gray-200 hover:border-primary-400'}
                ${isToday && !isSelected ? 'border-primary-300' : ''}
              `}
            >
              <div className="text-xs font-medium">
                {format(day, 'EEE', { locale: it }).toUpperCase()}
              </div>
              <div className="text-lg font-bold mt-1">
                {format(day, 'd')}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};