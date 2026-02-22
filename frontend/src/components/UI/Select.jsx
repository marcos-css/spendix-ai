const Select = ({ label, name, value, onChange, options = [], disabled = false }) => {
    return (
        <div className="w-full">
            {label && (
                <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
                    {label}
                </label>
            )}
            <select
                name={name}
                id={name}
                value={value}
                onChange={onChange}
                disabled={disabled}
                className={`
                    block w-full rounded-md border-gray-300 
                    focus:border-blue-500 focus:ring-blue-500 sm:text-sm border-2 transition-all duration-300 ease-in-out cursor-pointer p-3
                    outline-none
                    ${disabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-white'}
                `}
            >
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
        </div>
    );
};

export default Select;