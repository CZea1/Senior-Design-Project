// Button.tsx
import { FC } from 'react';
import { ButtonProps } from './types/buttons.types'; // Assuming button.types.ts is in the same directory
import './css/buttons.css'; // Import your CSS file
import useWindowSize from './functions/windowSize.ts'; // Custom hook to get window size

const Button: FC<ButtonProps> = ({ size, shape, onClick, children }) => {
    const windowSize = useWindowSize();
    if (windowSize.width === undefined) { 
        //if ur window size is undefined, either I wrote it wrong, or you don't have a window. Either way, something needs to change
        return null;
    }

    if (size === undefined) {
        size = "medium"; //default size
        throw new Error ("Button size is undefined");
    }

    const buttonClasses = `button ${size} ${shape}`;

    return (
        <button className={buttonClasses} onClick={onClick} title={typeof children === 'string' ? children : undefined}>
        {children}
        </button>
    );
};

export default Button;