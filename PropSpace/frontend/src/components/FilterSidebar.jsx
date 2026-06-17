import { useState } from 'react';
import InputField from './InputField.jsx';

const PROPERTY_TYPE_OPTIONS = [
  { value: '', label: 'Any type' },
  { value: 'Apartment', label: 'Apartment' },
  { value: 'House', label: 'House' },
  { value: 'Studio', label: 'Studio' },
];

const PURPOSE_OPTIONS = [
  { value: '', label: 'Rent or Sale' },
  { value: 'rent', label: 'For Rent' },
  { value: 'sale', label: 'For Sale' },
];

const EMPTY = { city: '', minPrice: '', maxPrice: '', propertyType: '', purpose: '' };

/**
 * Search/filter panel. Lifts applied filters up via onApply.
 */
export default function FilterSidebar({ initial = EMPTY, onApply }) {
  const [filters, setFilters] = useState({ ...EMPTY, ...initial });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const submit = (e) => {
    e.preventDefault();
    onApply(filters);
  };

  const reset = () => {
    setFilters(EMPTY);
    onApply(EMPTY);
  };

  return (
    <form className="filters" onSubmit={submit}>
      <h2 className="filters__title">Filters</h2>

      <InputField
        label="City"
        name="city"
        value={filters.city}
        onChange={handleChange}
        placeholder="e.g. London"
      />

      <div className="filters__row">
        <InputField
          label="Min price"
          name="minPrice"
          type="number"
          min="0"
          value={filters.minPrice}
          onChange={handleChange}
          placeholder="0"
        />
        <InputField
          label="Max price"
          name="maxPrice"
          type="number"
          min="0"
          value={filters.maxPrice}
          onChange={handleChange}
          placeholder="Any"
        />
      </div>

      <InputField
        as="select"
        label="Property type"
        name="propertyType"
        value={filters.propertyType}
        onChange={handleChange}
        options={PROPERTY_TYPE_OPTIONS}
      />

      <InputField
        as="select"
        label="Purpose"
        name="purpose"
        value={filters.purpose}
        onChange={handleChange}
        options={PURPOSE_OPTIONS}
      />

      <div className="filters__actions">
        <button type="submit" className="btn btn--primary btn--block">
          Apply filters
        </button>
        <button type="button" className="btn btn--ghost btn--block" onClick={reset}>
          Reset
        </button>
      </div>
    </form>
  );
}
