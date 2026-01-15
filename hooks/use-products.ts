
import useSWR, { mutate } from 'swr';
import api from '@/lib/axios';
import { Product, NewProduct, ApiResponse } from '@/types';

// Fetcher function for SWR
const fetcher = async (url: string) => {
    const response = await api.get<ApiResponse<Product[]>>(url);
    return response.data;
};

export const useProducts = (page: number = 1, limit: number = 10, category?: string, type?: string) => {
    const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
    });

    if (category && category !== 'all') queryParams.append('category', category);
    if (type && type !== 'all') queryParams.append('type', type);

    const { data: response, error, isLoading, mutate: mutateProducts } = useSWR<ApiResponse<Product[]>>(
        `/products?${queryParams.toString()}`,
        fetcher
    );

    const createProduct = async (productData: NewProduct) => {
        try {
            const response = await api.post<ApiResponse<Product>>('/products', productData);
            mutateProducts();
            return response.data.data;
        } catch (err) {
            throw err;
        }
    };

    const updateProduct = async (id: string, productData: Partial<Product>) => {
        try {
            const response = await api.put<ApiResponse<Product>>(`/products/${id}`, productData);
            mutateProducts();
            return response.data.data;
        } catch (err) {
            throw err;
        }
    };

    const deleteProduct = async (id: string) => {
        try {
            await api.delete(`/products/${id}`);
            mutateProducts();
        } catch (err) {
            throw err;
        }
    };

    const fetchAllCountable = async () => {
        try {
            const response = await fetcher(`/products?limit=all&type=countable`);
            return response.data as Product[];
        } catch (error) {
            console.error('Failed to fetch full inventory:', error);
            return [];
        }
    };

    return {
        products: response?.data || [],
        meta: response?.meta,
        isLoading,
        isError: error,
        mutateProducts,
        createProduct,
        updateProduct,
        deleteProduct,
        fetchAllCountable
    };
};
