import React, { createContext, useContext, useEffect, useState } from 'react';
import useApiRequest from '@mbs-dev/api-request'
import { CategoryWeightProps } from '../helpers/Props';
import { apiUrl } from '../helpers/Helpers';

interface CategoryWeightContextProps {
  CategoryWeight: CategoryWeightProps[];
}

const CategoryWeightContext = createContext<CategoryWeightContextProps>({
  CategoryWeight: [],
});

export const useCategoryWeightContext = (): CategoryWeightContextProps => useContext(CategoryWeightContext);

export const MarquesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [CategoryWeight, setCategoryWeight] = useState<CategoryWeightProps[]>([]);
  const { apiRequest } = useApiRequest()

  const fetchData = async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/category_weights.json`,
        method: 'GET',
      });

      setCategoryWeight(response.data)
    } catch (error) {
      console.error(error);
    }
  };
  useEffect(() => {
    fetchData();
  }, [])

  return (
    <>
      <CategoryWeightContext.Provider value={{ CategoryWeight }}>
        {children}
      </CategoryWeightContext.Provider>
    </>
  );
};
