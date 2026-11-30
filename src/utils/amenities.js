// Values must match campify/utills/amenities.js
export const AMENITIES = [
    { value: 'water',        label: 'Drinking water' },
    { value: 'toilets',      label: 'Toilets' },
    { value: 'showers',      label: 'Showers' },
    { value: 'electricity',  label: 'Electricity' },
    { value: 'parking',      label: 'Parking' },
    { value: 'pet-friendly', label: 'Pet friendly' },
    { value: 'campfire',     label: 'Campfire' },
    { value: 'wifi',         label: 'Wi-Fi' },
];

export const amenityLabel = (value) => AMENITIES.find(a => a.value === value)?.label || value;
