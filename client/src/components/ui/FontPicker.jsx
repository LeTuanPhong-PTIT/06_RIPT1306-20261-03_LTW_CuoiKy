import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { ACCENT_COLORS, HOLLOW_ZERO_FONTS, useTheme } from '../../context/ThemeContext';
import { Button } from './Button';

export const FontPicker = () => {
  const { fontFamily, setFontFamily, accentColor, setAccentColor } = useTheme();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div className="dropdown" ref={wrapRef}>
      <Button size="sm" variant="ghost" onClick={() => setOpen((prev) => !prev)} title="Giao diện & Phông chữ">
        <span>Aa</span>
        <ChevronDown size={13} strokeWidth={1.75} />
      </Button>
      {open && (
        <div className="dropdown-menu">
          <div className="dropdown-section-label">Phông chữ</div>
          {HOLLOW_ZERO_FONTS.map((font) => (
            <button
              key={font.id}
              type="button"
              className="dropdown-item"
              style={{ fontFamily: `'${font.id}', sans-serif` }}
              onClick={() => {
                setFontFamily(font.id);
                setOpen(false);
              }}
            >
              <span>{font.label}</span>
              {fontFamily === font.id && <Check size={14} strokeWidth={2} color="var(--accent)" />}
            </button>
          ))}

          <hr className="dropdown-divider" />
          <div className="dropdown-section-label">Màu nhấn</div>
          <div className="accent-swatches">
            {ACCENT_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`accent-swatch ${accentColor === c.id ? 'accent-swatch--active' : ''}`}
                style={{ backgroundColor: c.swatch }}
                title={c.label}
                aria-label={c.label}
                onClick={() => setAccentColor(c.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};