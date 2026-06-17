import { Link } from 'react-router-dom';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=60';

export function formatPrice(price, purpose) {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(price);
  return purpose === 'rent' ? `${formatted} / mo` : formatted;
}

/**
 * Reusable presentational card for a single property listing.
 */
export default function PropertyCard({ property, footer }) {
  const image = property.images?.[0] || FALLBACK_IMAGE;

  return (
    <article className="card">
      <Link to={`/properties/${property.id}`} className="card__media">
        <img
          src={image}
          alt={property.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
        />
        <span className={`badge badge--${property.purpose}`}>
          {property.purpose === 'rent' ? 'For Rent' : 'For Sale'}
        </span>
      </Link>

      <div className="card__body">
        <div className="card__price">{formatPrice(property.price, property.purpose)}</div>
        <h3 className="card__title">
          <Link to={`/properties/${property.id}`}>{property.title}</Link>
        </h3>
        <p className="card__meta">
          {property.propertyType} · {property.city}, {property.country}
        </p>
        {footer && <div className="card__footer">{footer}</div>}
      </div>
    </article>
  );
}
