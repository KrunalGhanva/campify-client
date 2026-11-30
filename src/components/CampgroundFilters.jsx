import { useState } from 'react';
import AmenityPicker from './AmenityPicker';
import { AMENITIES } from '../utils/amenities';
import { Button, Input, Select, Icon } from './ui';

export const NO_FILTERS = { search: '', amenities: [], maxPrice: '', minRating: '', sort: '', origin: null, radiusKm: '' };

/** Search, price, rating, amenity and "near me" controls for the campground list. */
const CampgroundFilters = ({ filters, onChange, isFiltered, count }) => {
    const [locating, setLocating] = useState(false);
    const [locationError, setLocationError] = useState('');
    const set = (changes) => onChange(prev => ({ ...prev, ...changes }));
    const field = (name) => (e) => set({ [name]: e.target.value });

    const findNearMe = () => {
        setLocationError('');
        if (!navigator.geolocation) {
            setLocationError('This browser cannot share your location.');
            return;
        }
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                setLocating(false);
                set({ origin: [coords.longitude, coords.latitude], sort: 'distance' });
            },
            (err) => {
                setLocating(false);
                setLocationError(err.code === 1
                    ? 'Location permission was blocked. Allow it in your browser settings and try again.'
                    : 'Could not find your location. Please try again.');
            },
            { timeout: 10000, maximumAge: 300000 },
        );
    };

    const stopNearMe = () => onChange(prev => ({
        ...prev, origin: null, radiusKm: '', sort: prev.sort === 'distance' ? '' : prev.sort,
    }));

    return (
        <form className="filters" role="search" onSubmit={e => e.preventDefault()}>
            <div className="toolbar">
                <div className="input-icon toolbar__search">
                    <Icon name="search" size={16} />
                    <input type="search" className="input" aria-label="Search campgrounds by name or location"
                        placeholder="Search by name or location" value={filters.search} onChange={field('search')} />
                </div>
                <Input label="Max price ($)" id="filter-price" type="number" min="0" fieldClassName="toolbar__select"
                    placeholder="Any" value={filters.maxPrice} onChange={field('maxPrice')} />
                <Select label="Rating" id="filter-rating" fieldClassName="toolbar__select"
                    value={filters.minRating} onChange={field('minRating')}>
                    <option value="">Any rating</option>
                    <option value="4.5">4.5 and up</option>
                    <option value="4">4 and up</option>
                    <option value="3">3 and up</option>
                </Select>
                <Select label="Sort by" id="filter-sort" fieldClassName="toolbar__select"
                    value={filters.sort} onChange={field('sort')}>
                    <option value="">Default</option>
                    <option value="price-asc">Price: low to high</option>
                    <option value="price-desc">Price: high to low</option>
                    <option value="rating">Highest rated</option>
                    {filters.origin && <option value="distance">Nearest first</option>}
                </Select>
                {filters.origin ? (
                    <>
                        <Select label="Distance" id="filter-radius" fieldClassName="toolbar__select"
                            value={filters.radiusKm} onChange={field('radiusKm')}>
                            <option value="">Any distance</option>
                            <option value="100">Within 100 km</option>
                            <option value="500">Within 500 km</option>
                            <option value="1000">Within 1,000 km</option>
                        </Select>
                        <Button icon="x" onClick={stopNearMe}>Stop using my location</Button>
                    </>
                ) : (
                    <Button icon="pin" loading={locating} onClick={findNearMe}>Near me</Button>
                )}
            </div>

            {locationError && <p className="field__error" role="alert">{locationError}</p>}

            <AmenityPicker legend="Amenities" options={AMENITIES} selected={filters.amenities}
                onChange={amenities => set({ amenities })} />

            {isFiltered && (
                <div className="row-gap">
                    <span className="muted" role="status">{count} result{count !== 1 ? 's' : ''}</span>
                    <Button size="sm" variant="ghost" onClick={() => onChange(NO_FILTERS)}>Clear filters</Button>
                </div>
            )}
        </form>
    );
};

export default CampgroundFilters;
