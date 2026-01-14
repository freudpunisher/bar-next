import useSWR from 'swr';
import { ApiResponse, Supplier, NewSupplier } from '@/types';
import axios from '@/lib/axios';

const fetcher = (url: string) => axios.get(url).then(res => res.data);

export const useSuppliers = () => {
    const { data: response, error, isLoading, mutate: mutateSuppliers } = useSWR<ApiResponse<Supplier[]>>('/suppliers', fetcher);

    const createSupplier = async (supplierData: NewSupplier) => {
        try {
            const response = await axios.post<ApiResponse<Supplier>>('/suppliers', supplierData);
            mutateSuppliers();
            return response.data.data;
        } catch (err) {
            throw err;
        }
    };

    const updateSupplier = async (id: string, supplierData: Partial<Supplier>) => {
        try {
            const response = await axios.put<ApiResponse<Supplier>>(`/suppliers/${id}`, supplierData);
            mutateSuppliers();
            return response.data.data;
        } catch (err) {
            throw err;
        }
    };

    const deleteSupplier = async (id: string) => {
        try {
            await axios.delete(`/suppliers/${id}`);
            mutateSuppliers();
        } catch (err) {
            throw err;
        }
    };

    return {
        suppliers: response?.data || [],
        isLoading,
        isError: error,
        createSupplier,
        updateSupplier,
        deleteSupplier,
        mutateSuppliers,
    };
};
