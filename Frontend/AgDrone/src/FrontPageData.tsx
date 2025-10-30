import { FC } from 'react';
import { FrontPageDataTypes } from './types/frontPageData.types';
import './css/frontPageData.css'; // Import CSS file

const FrontPageData: FC<FrontPageDataTypes> = ({ children }) => {
    return (
        <>
            {children}
        </>
    );
};

export default FrontPageData;