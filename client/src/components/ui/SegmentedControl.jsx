export const SegmentedControl = ({ options, value, onChange }) => (
  <div className="segmented" role="tablist">
    {options.map((opt) => (
      <button
        key={opt.value}
        type="button"
        role="tab"
        aria-selected={value === opt.value}
        className={`segmented-item ${value === opt.value ? 'segmented-item--active' : ''}`}
        onClick={() => onChange(opt.value)}
      >
        {opt.label}
      </button>
    ))}
  </div>
);
