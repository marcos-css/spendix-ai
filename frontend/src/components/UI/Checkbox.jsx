const Checkbox = ({
    label,
    name,
    checked,
    onChange,
    disabled = false,
    className = ''
}) => {
    return (
        <div className={`flex items-center ${className}`}>
            <input
                id={name}
                name={name}
                type="checkbox"
                checked={checked}
                onChange={onChange}
                disabled={disabled}
                className={`
                    h-4 w-4 rounded border-gray-300 text-blue-600 
                    focus:ring-blue-500 focus:ring-offset-0
                    transition duration-150 ease-in-out
                    ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
                `}
            />
            {label && (
                <label
                    htmlFor={name}
                    className={`ml-2 block text-sm font-medium text-gray-700 select-none 
                    ${disabled ? 'cursor-not-allowed text-gray-400' : 'cursor-pointer'}`}
                >
                    {label}
                </label>
            )}
        </div>
    );
};

export default Checkbox;