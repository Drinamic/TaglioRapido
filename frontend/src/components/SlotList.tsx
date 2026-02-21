import { Slot } from '@/api/slots';
import { SlotItem } from './SlotItem';
import './SlotList.css';

interface SlotListProps {
  slots: Slot[];
  onSelectSlot: (slot: Slot) => void;
  selectedSlot?: Slot;
  isLoading?: boolean;
}

export const SlotList = ({ slots, onSelectSlot, selectedSlot, isLoading }: SlotListProps) => {
  if (isLoading) {
    return (
      <div className="slot-list slot-list--loading">
        <div className="spinner" />
        <p className="slot-list__loading-text">Caricamento orari...</p>
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="slot-list slot-list--empty">
        <span className="slot-list__empty-icon">🗓️</span>
        <p className="slot-list__empty-text">Nessuno slot disponibile per questa data</p>
        <p className="slot-list__empty-hint">Prova a selezionare un altro giorno</p>
      </div>
    );
  }

  return (
    <div className="slot-list__grid">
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