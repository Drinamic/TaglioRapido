import { Slot } from '@/api/slots';
import { SlotItem } from './SlotItem';

interface SlotListProps {
  slots: Slot[];
  onSelectSlot: (slot: Slot) => void;
  selectedSlot?: Slot;
  isLoading?: boolean;
}

export const SlotList = ({ slots, onSelectSlot, selectedSlot, isLoading }: SlotListProps) => {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">
          Nessuno slot disponibile per questa data
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {slots.map((slot) => (
        <SlotItem
          key={slot.id}
          slot={slot}
          onSelect={onSelectSlot}
          selected={selectedSlot?.id === slot.id}
        />
      ))}
    </div>
  );
};