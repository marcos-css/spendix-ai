const TextArea = ({
    label,
    name,
    value,
    onChange,
    placeholder,
    disabled = false,
}) => {
    return (
        <div className="w-full">
            {label && (
                <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
                    {label}
                </label>
            )}

            <textarea
                name={name}
                id={name}
                value={value}
                onChange={onChange}
                disabled={disabled}
                placeholder={placeholder}
                className={`
                        block w-full rounded-md border-gray-300
                        focus:border-blue-500 focus:ring-blue-500 sm:text-sm border-2 p-3
                        outline-none transition-all duration-300 ease-in-out 
                        ${disabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-white'}
                    `}
            />
        </div>
    );
};

export default TextArea;