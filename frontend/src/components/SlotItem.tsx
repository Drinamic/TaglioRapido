import { Slot } from '@/api/slots';

interface SlotItemProps {
  slot: Slot;
  onSelect: (slot: Slot) => void;
  selected?: boolean;
}

export const SlotItem = ({ slot, onSelect, selected }: SlotItemProps) => {
  return (
    <button
      onClick={() => onSelect(slot)}
      disabled={!slot.available}
      className={`
        group relative w-full p-4 rounded-xl border-2 transition-all duration-200
        ${!slot.available
          ? 'bg-gradient-to-br from-orange-400 to-red-500 border-red-500 cursor-not-allowed'
          : selected
            ? 'bg-gradient-to-br from-primary-500 to-primary-600 border-primary-600 shadow-lg transform scale-105'
            : 'bg-white border-gray-200 hover:border-primary-400 hover:shadow-md hover:scale-102 transform'
        }
      `}
    >
      <div className="flex items-center justify-between">
        <div className="text-left flex-1">
          <p className={`font-bold text-lg ${!slot.available || selected ? 'text-white' : 'text-gray-800'}`}>
            {slot.startTime}
          </p>
          <p className={`text-sm ${!slot.available || selected ? 'text-white opacity-90' : 'text-gray-500'}`}>
            {slot.endTime}
          </p>
          <p className={`text-xs mt-1 font-medium ${!slot.available ? 'text-white' : selected ? 'text-primary-100' : 'text-green-600'}`}>
            {!slot.available ? 'Occupato' : 'Libero'}
          </p>
        </div>
        {selected && (
          <div className="flex items-center justify-center w-8 h-8 bg-white rounded-full flex-shrink-0">
            <span className="text-primary-600 text-xl">✓</span>
          </div>
        )}
        {!selected && slot.available && (
          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
            <span className="text-primary-500 text-xl">→</span>
          </div>
        )}
      </div>
    </button>
  );
};