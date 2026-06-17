import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { propertiesApi } from '../api/properties.js';
import { useFetch } from '../hooks/useFetch.js';
import InputField from '../components/InputField.jsx';
import { Loader, ErrorState } from '../components/StateViews.jsx';
import { validateProperty, hasErrors } from '../utils/validators.js';

const PROPERTY_TYPE_OPTIONS = [
  { value: '', label: 'Select type…' },
  { value: 'Apartment', label: 'Apartment' },
  { value: 'House', label: 'House' },
  { value: 'Studio', label: 'Studio' },
];

const PURPOSE_OPTIONS = [
  { value: 'rent', label: 'For Rent' },
  { value: 'sale', label: 'For Sale' },
];

const EMPTY_FORM = {
  title: '',
  description: '',
  price: '',
  purpose: 'rent',
  propertyType: '',
  city: '',
  country: '',
  imagesText: '',
};

export default function PropertyForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // In edit mode, load the existing listing once on mount.
  const fetcher = useCallback(
    (signal) => (isEdit ? propertiesApi.get(id, { signal }) : Promise.resolve(null)),
    [id, isEdit]
  );
  const { data: existing, loading, error } = useFetch(fetcher, [id]);

  useEffect(() => {
    if (existing) {
      setForm({
        title: existing.title || '',
        description: existing.description || '',
        price: String(existing.price ?? ''),
        purpose: existing.purpose || 'rent',
        propertyType: existing.propertyType || '',
        city: existing.city || '',
        country: existing.country || '',
        imagesText: (existing.images || []).join('\n'),
      });
    }
  }, [existing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateProperty(form);
    setErrors(validation);
    if (hasErrors(validation)) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      purpose: form.purpose,
      propertyType: form.propertyType,
      city: form.city.trim(),
      country: form.country.trim(),
      images: form.imagesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    setSubmitting(true);
    setSubmitError('');
    try {
      const saved = isEdit
        ? await propertiesApi.update(id, payload)
        : await propertiesApi.create(payload);
      navigate(`/properties/${saved.id}`, { replace: true });
    } catch (err) {
      setSubmitError(err.message || 'Failed to save listing');
      // Surface server-side field errors if present.
      if (Array.isArray(err.details)) {
        const fieldErrors = {};
        err.details.forEach((d) => {
          fieldErrors[d.field] = d.message;
        });
        setErrors((prev) => ({ ...prev, ...fieldErrors }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (isEdit && loading) return <div className="container"><Loader label="Loading listing…" /></div>;
  if (isEdit && error) return <div className="container"><ErrorState error={error} /></div>;

  return (
    <div className="container form-page">
      <h1>{isEdit ? 'Edit listing' : 'Create a listing'}</h1>

      {submitError && <div className="alert alert--error">{submitError}</div>}

      <form onSubmit={handleSubmit} className="form-card" noValidate>
        <InputField
          label="Title"
          name="title"
          value={form.title}
          onChange={handleChange}
          error={errors.title}
          placeholder="Sunny downtown apartment"
          required
        />
        <InputField
          as="textarea"
          label="Description"
          name="description"
          value={form.description}
          onChange={handleChange}
          error={errors.description}
          placeholder="Describe the property…"
          required
        />

        <div className="form-row">
          <InputField
            label="Price (USD)"
            name="price"
            type="number"
            min="0"
            value={form.price}
            onChange={handleChange}
            error={errors.price}
            placeholder="e.g. 1500"
            required
          />
          <InputField
            as="select"
            label="Purpose"
            name="purpose"
            value={form.purpose}
            onChange={handleChange}
            options={PURPOSE_OPTIONS}
          />
        </div>

        <div className="form-row">
          <InputField
            as="select"
            label="Property type"
            name="propertyType"
            value={form.propertyType}
            onChange={handleChange}
            error={errors.propertyType}
            options={PROPERTY_TYPE_OPTIONS}
            required
          />
          <InputField
            label="City"
            name="city"
            value={form.city}
            onChange={handleChange}
            error={errors.city}
            placeholder="London"
            required
          />
        </div>

        <InputField
          label="Country"
          name="country"
          value={form.country}
          onChange={handleChange}
          error={errors.country}
          placeholder="UK"
          required
        />

        <InputField
          as="textarea"
          label="Image URLs (one per line)"
          name="imagesText"
          value={form.imagesText}
          onChange={handleChange}
          error={errors.imagesText}
          placeholder="https://example.com/photo1.jpg"
        />

        <div className="form-actions">
          <button type="button" className="btn btn--ghost" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create listing'}
          </button>
        </div>
      </form>
    </div>
  );
}
