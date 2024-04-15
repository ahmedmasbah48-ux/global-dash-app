import React, { createContext, useContext, useEffect, useState } from 'react';
import { ProductProps } from '../helpers/Props';
import useApiRequest from '@mbs-dev/api-request'
import { apiUrl } from '../helpers/Helpers';

const ProductsContext = createContext<{
    products: ProductProps[];
}>({
    products: [],
});

export const useProductsContext = () => useContext(ProductsContext);

export const ProductsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [products, setProducts] = useState<ProductProps[]>([]);
    const { apiRequest } = useApiRequest()

    const fetchData = async () => {
        try {
            const response = await apiRequest({
                route: `${apiUrl}/products.json`,
                method: 'GET',
            });

            setProducts(response.data)
        } catch (error) {
            console.error(error);
        }
    };
    useEffect(() => {
        fetchData();
    }, [])


    return (
        <>
            <ProductsContext.Provider value={{ products }}>
                {children}
            </ProductsContext.Provider>
        </>


    );
};
