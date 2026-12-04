export const ToggleSwitch = ({ label, checked, onChange }) => (
  <div className="toggle-row">
    <span className="form-label" style={{ color: 'var(--text-primary)' }}>{label}</span>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={`toggle-switch ${checked ? 'toggle-switch--on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="toggle-thumb" />
    </button>
  </div>
);
