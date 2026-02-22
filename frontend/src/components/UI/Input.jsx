const Input = ({
    label,
    name,
    type = 'text',
    value,
    onChange,
    placeholder,
    disabled = false,
    prefix = null,
    className = ''
}) => {
    return (
        <div className="w-full">
            {label && (
                <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
                    {label}
                </label>
            )}

            <div className="relative">
                {prefix && (
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                        <span className="text-gray-500 sm:text-sm">{prefix}</span>
                    </div>
                )}

                <input
                    type={type}
                    name={name}
                    id={name}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    placeholder={placeholder}
                    className={`
                        block w-full rounded-md border-gray-300 
                        focus:border-blue-500 focus:ring-blue-500 sm:text-sm border-2 p-3
                        outline-none transition-all duration-300 ease-in-out ${prefix ? 'pl-7' : ''} 
                        ${disabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-white'}
                        ${className}
                    `}
                />
            </div>
        </div>
    );
};

export default Input;