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
    <div>
      <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
        <span className="mr-2">📅</span>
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
                p-3 rounded-xl text-center transition-all duration-200 border-2 relative overflow-hidden
                ${isSelected
                  ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white border-primary-600 shadow-lg scale-105 transform'
                  : 'bg-white border-gray-200 hover:border-primary-300 hover:shadow-md hover:scale-102 transform'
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
              <div className={`text-2xl font-bold mt-1 ${isSelected ? 'text-white' : 'text-gray-800'}`}>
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
    </div>
  );
};