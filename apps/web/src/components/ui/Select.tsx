import { useRef, useState, useEffect, type CSSProperties } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import '../styles/select.css';
import { SelectIcon } from '../../assets/Icons';

interface SelectProps {
    value: string;
    onChange: (value: string) => void;
    options: { label: string; value: string }[];
    placeholder?: string;
    customStyles?: CSSProperties;
}

export function Select({
    value,
    onChange,
    options,
    placeholder = 'Select...',
    customStyles = {},
}: SelectProps) {
    const [open, setOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const containerRef = useRef<HTMLDivElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const selectedOption = options.find((opt) => opt.value === value);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
                setHighlightedIndex(-1);
            }
        }

        if (open) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [open]);

    // Keyboard navigation
    useEffect(() => {
        function handleKeyDown(e: KeyboardEvent) {
            if (!open && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown')) {
                e.preventDefault();
                setOpen(true);
                setHighlightedIndex(0);
                return;
            }

            if (!open) return;

            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    setHighlightedIndex((prev) =>
                        prev < options.length - 1 ? prev + 1 : prev
                    );
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : -1));
                    break;
                case 'Enter':
                    e.preventDefault();
                    if (highlightedIndex >= 0) {
                        onChange(options[highlightedIndex].value);
                        setOpen(false);
                        setHighlightedIndex(-1);
                    }
                    break;
                case 'Escape':
                    e.preventDefault();
                    setOpen(false);
                    setHighlightedIndex(-1);
                    break;
                case 'Tab':
                    setOpen(false);
                    setHighlightedIndex(-1);
                    break;
            }
        }

        if (containerRef.current && open) {
            containerRef.current.addEventListener('keydown', handleKeyDown);
            return () => containerRef.current?.removeEventListener('keydown', handleKeyDown);
        }
    }, [open, highlightedIndex, options, onChange]);

    const handleSelectOption = (optionValue: string) => {
        onChange(optionValue);
        setOpen(false);
        setHighlightedIndex(-1);
    };

    return (
        <div
            ref={containerRef}
            className="select-container"
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            tabIndex={0}
        >
            <button
                className="select-trigger"
                onClick={() => {
                    setOpen(!open);
                    if (!open) setHighlightedIndex(0);
                }}
                style={customStyles}
                type="button"
                aria-label={selectedOption?.label || placeholder}
            >
                <span className="select-value">
                    {selectedOption ? selectedOption.label : placeholder}
                </span>
                <SelectIcon className={`select-chevron ${open ? 'open' : ''}`} />
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        ref={dropdownRef}
                        className="select-portal"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.15, ease: 'easeOut' }}
                    >
                        <div
                            className="select-content"
                            role="listbox"
                            aria-label="Options"
                        >
                            {options.map((option, index) => (
                                <motion.button
                                    key={option.value}
                                    className={`select-option ${highlightedIndex === index ? 'highlighted' : ''
                                        } ${value === option.value ? 'selected' : ''}`}
                                    onClick={() => handleSelectOption(option.value)}
                                    onMouseEnter={() => setHighlightedIndex(index)}
                                    role="option"
                                    aria-selected={value === option.value}
                                    type="button"
                                    whileHover={{ paddingLeft: 'calc(var(--padding-2) * 2)' }}
                                    whileTap={{ scale: 0.97 }}
                                >
                                    {option.label}
                                </motion.button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}