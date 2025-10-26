// Button.tsx
import { FC } from 'react';
import { FrontPageDataTypes } from './types/FrontPageData.types';
import './css/frontPageData.css'; // Import your CSS file
import useWindowSize from './functions/windowSize.ts'; // Custom hook to get window size

const FrontPageData: FC<FrontPageDataTypes> = ({onClick, children }) => {
    const windowSize = useWindowSize();
    if (windowSize.width === undefined) { 
        //if ur window size is undefined, either I wrote it wrong, or you don't have a window. Either way, something needs to change
        return null;
    }

    const FrontPageDataClasses = `frontPageData`;

    return (
        <button className={FrontPageDataClasses} onClick={onClick}>
            {children}
        </button>
    );
};

export default FrontPageData;