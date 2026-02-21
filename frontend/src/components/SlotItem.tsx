import { Slot } from '@/api/slots';
import './SlotItem.css';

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
      className={[
        'slot-item',
        !slot.available ? 'slot-item--booked' : '',
        selected ? 'slot-item--selected' : '',
        slot.available && !selected ? 'slot-item--available' : '',
      ].filter(Boolean).join(' ')}
    >
      <div className="slot-item__content">
        <div className="slot-item__times">
          <span className="slot-item__start">{slot.startTime}</span>
          <span className="slot-item__end">{slot.endTime}</span>
          <span className="slot-item__status">
            {!slot.available ? 'Occupato' : 'Libero'}
          </span>
        </div>

        <div className="slot-item__indicator">
          {selected && (
            <span className="slot-item__check">✓</span>
          )}
          {!selected && slot.available && (
            <span className="slot-item__arrow">→</span>
          )}
        </div>
      </div>
    </button>
  );
};