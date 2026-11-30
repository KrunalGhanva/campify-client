/** Checkbox group used by both the campground form and the list filters. */
const AmenityPicker = ({ legend, options, selected, onChange }) => {
    const toggle = (value) =>
        onChange(selected.includes(value) ? selected.filter(v => v !== value) : [...selected, value]);

    return (
        <fieldset className="picker">
            <legend>{legend}</legend>
            <div className="picker__list">
                {options.map(o => (
                    <label key={o.value} className="picker__item">
                        <input type="checkbox" value={o.value} checked={selected.includes(o.value)} onChange={() => toggle(o.value)} />
                        {o.label}
                    </label>
                ))}
            </div>
        </fieldset>
    );
};

export default AmenityPicker;
