import useSWR from 'swr';
import { ApiResponse, Supplier } from '@/types';
import axios from '@/lib/axios';

const fetcher = (url: string) => axios.get(url).then(res => res.data);

export const useSuppliers = () => {
    const { data: response, error, isLoading, mutate: mutateSuppliers } = useSWR<ApiResponse<Supplier[]>>('/suppliers', fetcher);

    return {
        suppliers: response?.data || [],
        isLoading,
        isError: error,
        mutateSuppliers,
    };
};
