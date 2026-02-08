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
          ? 'bg-gray-50 border-gray-200 cursor-not-allowed opacity-60'
          : selected
            ? 'bg-gradient-to-br from-primary-500 to-primary-600 border-primary-600 shadow-lg transform scale-105'
            : 'bg-white border-gray-200 hover:border-primary-400 hover:shadow-md hover:scale-102 transform'
        }
      `}
    >
      <div className="flex items-center justify-between">
        <div className="text-left">
          <p className={`font-bold text-lg ${selected ? 'text-white' : 'text-gray-800'}`}>
            {slot.startTime}
          </p>
          <p className={`text-sm ${selected ? 'text-primary-100' : 'text-gray-500'}`}>
            {slot.endTime}
          </p>
          {!slot.available && (
            <p className="text-xs text-red-600 mt-1 font-medium">
              Occupato
            </p>
          )}
        </div>
        {selected && (
          <div className="flex items-center justify-center w-8 h-8 bg-white rounded-full">
            <span className="text-primary-600 text-xl">✓</span>
          </div>
        )}
        {!selected && slot.available && (
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-primary-500 text-xl">→</span>
          </div>
        )}
      </div>
    </button>
  );
};