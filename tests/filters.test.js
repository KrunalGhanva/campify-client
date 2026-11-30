import { test } from 'node:test';
import assert from 'node:assert/strict';
import { averageRating, distanceKm, filterCampgrounds } from '../src/utils/filters.js';

const camp = (title, price, ratings, amenities, coordinates) => ({
    title, price, amenities, location: `${title} town`,
    reviews: ratings.map(rating => ({ rating })),
    geometry: { type: 'Point', coordinates },
});

const camps = [
    camp('Pune',   15, [4, 5], ['water', 'toilets'], [73.86, 18.52]),
    camp('Mumbai', 40, [2],    ['water'],            [72.88, 19.08]),
    camp('Delhi',  25, [],     undefined,            [77.21, 28.61]),
];
const titles = (options) => filterCampgrounds(camps, options).map(c => c.title);

test('average rating, or null without reviews', () => {
    assert.equal(averageRating(camps[0]), 4.5);
    assert.equal(averageRating(camps[2]), null);
});

test('distance between Pune and Mumbai is about 120 km', () => {
    const km = distanceKm([73.86, 18.52], [72.88, 19.08]);
    assert.ok(km > 110 && km < 130, String(km));
});

test('no options keeps everything in the original order', () => {
    assert.deepEqual(titles({}), ['Pune', 'Mumbai', 'Delhi']);
});

test('search matches title or location, ignoring case', () => {
    assert.deepEqual(titles({ search: 'mumbai TOWN' }), ['Mumbai']);
});

test('every selected amenity must be present', () => {
    assert.deepEqual(titles({ amenities: ['water'] }), ['Pune', 'Mumbai']);
    assert.deepEqual(titles({ amenities: ['water', 'toilets'] }), ['Pune']);
});

test('maximum price includes the limit, and blank means no limit', () => {
    assert.deepEqual(titles({ maxPrice: '25' }), ['Pune', 'Delhi']);
    assert.deepEqual(titles({ maxPrice: '' }), ['Pune', 'Mumbai', 'Delhi']);
});

test('minimum rating drops unrated campgrounds', () => {
    assert.deepEqual(titles({ minRating: '4' }), ['Pune']);
});

test('sorting by price and rating', () => {
    assert.deepEqual(titles({ sort: 'price-asc' }), ['Pune', 'Delhi', 'Mumbai']);
    assert.deepEqual(titles({ sort: 'price-desc' }), ['Mumbai', 'Delhi', 'Pune']);
    assert.deepEqual(titles({ sort: 'rating' }), ['Pune', 'Mumbai', 'Delhi']);
});

test('with an origin, results carry a distance and can be sorted by it', () => {
    const result = filterCampgrounds(camps, { origin: [77.2, 28.6], sort: 'distance' });
    assert.deepEqual(result.map(c => c.title), ['Delhi', 'Mumbai', 'Pune'].sort((a, b) => {
        const at = t => camps.find(c => c.title === t).geometry.coordinates;
        return distanceKm([77.2, 28.6], at(a)) - distanceKm([77.2, 28.6], at(b));
    }));
    assert.ok(result[0].distanceKm < 5);
});

test('radius limits results to nearby ones', () => {
    assert.deepEqual(titles({ origin: [73.86, 18.52], radiusKm: '200' }), ['Pune', 'Mumbai']);
});

test('radius is ignored until the location is known', () => {
    assert.deepEqual(titles({ radiusKm: '10' }), ['Pune', 'Mumbai', 'Delhi']);
});
