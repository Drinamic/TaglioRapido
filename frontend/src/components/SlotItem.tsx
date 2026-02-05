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
        w-full p-4 rounded-lg border-2 transition-all
        ${!slot.available ? 'bg-gray-100 border-gray-300 cursor-not-allowed opacity-50' : ''}
        ${selected ? 'bg-primary-100 border-primary-600' : 'bg-white border-gray-200 hover:border-primary-400'}
      `}
    >
      <div className="flex items-center justify-between">
        <div className="text-left">
          <p className="font-semibold text-gray-800">
            {slot.startTime} - {slot.endTime}
          </p>
          {!slot.available && (
            <p className="text-xs text-red-600 mt-1">Non disponibile</p>
          )}
        </div>
        {selected && (
          <span className="text-primary-600 text-xl">✓</span>
        )}
      </div>
    </button>
  );
};