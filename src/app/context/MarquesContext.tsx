import React, { createContext, useContext, useEffect, useState } from 'react';
import useApiRequest from '@mbs-dev/api-request'
import { MarqueProps } from '../helpers/Props';
import { apiUrl } from '../helpers/Helpers';

interface MarquesContextProps {
  marques: MarqueProps[];
}

const MarquesContext = createContext<MarquesContextProps>({
  marques: [],
});

export const useMarquesContext = (): MarquesContextProps => useContext(MarquesContext);

export const MarquesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [marques, setMarques] = useState<MarqueProps[]>([]);
  const { apiRequest } = useApiRequest()

  const fetchData = async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/marques.json`,
        method: 'GET',
      });

      setMarques(response.data)
    } catch (error) {
      console.error(error);
    }
  };
  useEffect(() => {
    fetchData();
  }, [])

  return (
    <>
      <MarquesContext.Provider value={{ marques }}>
        {children}
      </MarquesContext.Provider>
    </>
  );
};
