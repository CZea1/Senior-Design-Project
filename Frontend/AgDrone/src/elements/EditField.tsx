import React, { useEffect, useState } from "react";

import "../css/elements/EditField.css";

interface EditFieldProps {
    label: string;
    value: string;
    changeCallback: (newValue: string) => void;
};

export const EditField: React.FC<EditFieldProps> = ({ label, value, changeCallback }) => {
    const [editMode, setEditMode] = useState<boolean>(false);
    const [inValue, setInValue] = useState<string>(value);

    useEffect(() => {
        setInValue(value);
    }, [value]);

    return (
        <div className="editField">
            <p>{label}</p>
            {editMode ? (
                <>
                <input
                    type="text"
                    value={inValue}
                    onChange={e => setInValue(e.target.value)}
                    onBlur={() => {
                        setEditMode(false);
                        if (inValue !== value) {
                            changeCallback(inValue);
                        }
                    }}
                    onKeyDown={e => {
                        if (e.key === 'Enter') {
                            setEditMode(false);
                            if (inValue !== value) {
                                changeCallback(inValue);
                            }
                        }
                        if (e.key === 'Escape') {
                            setEditMode(false);
                            setInValue(value);
                        }
                    }}
                    autoFocus
                />
                </>
            ) : (
                <>
                <code
                onClick={() => setEditMode(true)} style={{cursor: "pointer"}}>{value}</code>
                </>
            )}
        </div>
    )
}

interface ToggleFieldProps {
    label: string;
    options: string[];
    value: string;
    changeCallback: (newValue: string) => void;
};

export const ToggleField: React.FC<ToggleFieldProps> = ({ label, options, value, changeCallback }) => {
    const [inValue, setInValue] = useState<string>(value);

    useEffect(() => {
        setInValue(value);
    }, [value]);

    if (!options.includes(value)) {
        throw new Error(`ToggleField value isn't an option`);
    }

    return (
        <div className="editField">
            <p>{label}</p>
            <button
                onClick={_ => {
                    const currentI = options.indexOf(inValue);
                    const nextI = (currentI + 1) % options.length;
                    setInValue(options[nextI]);
                    changeCallback(options[nextI]);
                }}
            >{inValue}</button>
        </div>
    )
}