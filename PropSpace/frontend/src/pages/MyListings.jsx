import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { propertiesApi } from '../api/properties.js';
import { useFetch } from '../hooks/useFetch.js';
import PropertyCard from '../components/PropertyCard.jsx';
import { Loader, EmptyState, ErrorState } from '../components/StateViews.jsx';

export default function MyListings() {
  const fetcher = useCallback((signal) => propertiesApi.listMine({ signal }), []);
  const { data, loading, error, refetch, setData } = useFetch(fetcher, []);
  const [busyId, setBusyId] = useState(null);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing permanently?')) return;
    setBusyId(id);
    try {
      await propertiesApi.remove(id);
      setData((prev) => (prev || []).filter((p) => p.id !== id));
    } catch (err) {
      alert(err.message || 'Failed to delete listing');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container">
      <div className="page-head">
        <h1>My Listings</h1>
        <Link to="/properties/new" className="btn btn--primary">
          + Add Listing
        </Link>
      </div>

      {loading && <Loader label="Loading your listings…" />}
      {!loading && error && <ErrorState error={error} onRetry={refetch} />}

      {!loading && !error && (data?.length ?? 0) === 0 && (
        <EmptyState
          title="You have no listings yet"
          message="Create your first property listing to see it here."
          action={
            <Link to="/properties/new" className="btn btn--primary">
              Create a listing
            </Link>
          }
        />
      )}

      {!loading && !error && (data?.length ?? 0) > 0 && (
        <div className="grid">
          {data.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              footer={
                <div className="card__actions">
                  <Link to={`/properties/${property.id}/edit`} className="btn btn--secondary btn--sm">
                    Edit
                  </Link>
                  <button
                    className="btn btn--danger btn--sm"
                    onClick={() => handleDelete(property.id)}
                    disabled={busyId === property.id}
                  >
                    {busyId === property.id ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
