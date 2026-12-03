import { Search } from 'lucide-react';

export const SearchInput = ({ value, onChange, placeholder = 'Tìm kiếm...', label = 'Tìm kiếm' }) => (
  <div className="search-wrap">
    <Search size={15} strokeWidth={1.75} className="search-wrap-icon" aria-hidden="true" />
    <input
      type="search"
      className="search-underline"
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  </div>
);
