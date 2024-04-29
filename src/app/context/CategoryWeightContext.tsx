import React, { createContext, useContext, useEffect, useState } from 'react';
import useApiRequest from '@mbs-dev/api-request'
import { CategoryWeightProps } from '../helpers/Props';
import { apiUrl } from '../helpers/Helpers';

interface CategoryWeightsContextProps {
  categoryWeights: CategoryWeightProps[];
}

const CategoryWeightsContext = createContext<CategoryWeightsContextProps>({
  categoryWeights: [],
});

export const useCategoryWeightsContext = (): CategoryWeightsContextProps => useContext(CategoryWeightsContext);

export const CategoryWeightsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [categoryWeights, setcategoryWeights] = useState<CategoryWeightProps[]>([]);
  const { apiRequest } = useApiRequest()

  const fetchData = async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/category_weights.json`,
        method: 'GET',
      });

      setcategoryWeights(response.data)
    } catch (error) {
      console.error(error);
    }
  };
  useEffect(() => {
    fetchData();
  }, [])

  return (
    <>
      <CategoryWeightsContext.Provider value={{  categoryWeights }}>
        {children}
      </CategoryWeightsContext.Provider>
    </>
  );
};
