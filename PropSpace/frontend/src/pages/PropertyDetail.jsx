import { useCallback, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { propertiesApi } from '../api/properties.js';
import { useFetch } from '../hooks/useFetch.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Loader, ErrorState } from '../components/StateViews.jsx';
import { formatPrice } from '../components/PropertyCard.jsx';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&q=60';

export default function PropertyDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);

  const fetcher = useCallback((signal) => propertiesApi.get(id, { signal }), [id]);
  const { data: property, loading, error, refetch } = useFetch(fetcher, [id]);

  if (loading) return <div className="container"><Loader label="Loading property…" /></div>;
  if (error) return <div className="container"><ErrorState error={error} onRetry={refetch} /></div>;
  if (!property) return null;

  const isOwner = user && property.owner && user.id === property.owner.id;

  const handleDelete = async () => {
    if (!window.confirm('Delete this listing permanently?')) return;
    setDeleting(true);
    try {
      await propertiesApi.remove(property.id);
      navigate('/my-listings', { replace: true });
    } catch (err) {
      alert(err.message || 'Failed to delete listing');
      setDeleting(false);
    }
  };

  return (
    <div className="container detail">
      <Link to="/" className="detail__back">
        ← Back to listings
      </Link>

      <div className="detail__gallery">
        <img
          src={property.images?.[0] || FALLBACK_IMAGE}
          alt={property.title}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
        />
        {property.images?.length > 1 && (
          <div className="detail__thumbs">
            {property.images.slice(1, 5).map((src, i) => (
              <img key={i} src={src} alt={`${property.title} ${i + 2}`} />
            ))}
          </div>
        )}
      </div>

      <div className="detail__header">
        <div>
          <span className={`badge badge--${property.purpose}`}>
            {property.purpose === 'rent' ? 'For Rent' : 'For Sale'}
          </span>
          <h1>{property.title}</h1>
          <p className="detail__meta">
            {property.propertyType} · {property.city}, {property.country}
          </p>
        </div>
        <div className="detail__price">{formatPrice(property.price, property.purpose)}</div>
      </div>

      {isOwner && (
        <div className="detail__owner-actions">
          <Link to={`/properties/${property.id}/edit`} className="btn btn--secondary">
            Edit
          </Link>
          <button className="btn btn--danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      )}

      <section className="detail__section">
        <h2>Description</h2>
        <p>{property.description}</p>
      </section>

      <section className="detail__section">
        <h2>Listed by</h2>
        <div className="detail__agent">
          {property.owner?.avatarUrl && (
            <img src={property.owner.avatarUrl} alt={property.owner.username} />
          )}
          <div>
            <strong>{property.owner?.name || property.owner?.username}</strong>
            {property.owner?.email && <p>{property.owner.email}</p>}
            {property.owner?.phone && <p>{property.owner.phone}</p>}
          </div>
        </div>
      </section>
    </div>
  );
}
