import { useState, type CSSProperties } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { DayPicker } from 'react-day-picker';
import { format } from 'date-fns';
import 'react-day-picker/dist/style.css';
import '../styles/date-picker.css'
import { DatePickerIcon } from '../../assets/Icons';

interface DatePickerProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  customStyles?: CSSProperties;
  minDate?: Date;
}

export function DatePicker({ value, onChange, placeholder = 'Select date', customStyles = {}, minDate }: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <AnimatePresence mode='wait'>
    <div className="date-picker-container" style={customStyles}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="date-picker-trigger"
      >
        <span className={value ? 'chosen' : ''}>
          {value ? format(value, 'MMM dd, yyyy') : placeholder}
        </span>
        <DatePickerIcon style={{ width: 24, height: 24 }} />
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="date-picker-backdrop"
            onClick={() => setIsOpen(false)}
          />

          {/* Popover */}
          <motion.div
            className="date-picker"
            key={`picker-${value?.toString()}`}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.25 }}
          >
            <DayPicker
              mode="single"
              selected={value || undefined}
              onSelect={(date) => {
                onChange(date || null);
                setIsOpen(false);
              }}
              className="text-sm"
              showOutsideDays
              disabled={{ before: minDate! }}
            />
            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange(null);
                  setIsOpen(false);
                }}
                className="date-picker-clear"
              >
                Clear date
              </button>
            )}
          </motion.div>
        </>
      )}
    </div>
    </AnimatePresence>
  );
}