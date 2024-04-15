import React from 'react';
import { Loading } from '../Loading/Loading';
import { SubmitButtonProps } from '../../helpers/Props';



const SubmitButton: React.FC<SubmitButtonProps> = ({ isLoading, buttonLabel }) => {
  return (
    <>
      {isLoading ? (
        <Loading />
      ) : (
        <button type='submit' className='btn btn-primary' >
          {buttonLabel}
        </button>
      )}
    </>
  );
};

export default SubmitButton;