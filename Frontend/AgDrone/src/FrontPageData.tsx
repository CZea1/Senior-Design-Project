import { FC } from 'react';
import { FrontPageDataTypes } from './types/FrontPageData.types';
import './css/frontPageData.css'; // Import your CSS file
import useWindowSize from './functions/displaySizeVars'; // Custom hook to get window size

const FrontPageData: FC<FrontPageDataTypes> = ({onClick, children }) => {
    const windowSize = useWindowSize();
    if (!windowSize || windowSize.width === undefined) { 
        // if your window size is undefined, either the hook couldn't run, or you don't have a window. Either way, something needs fixing.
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