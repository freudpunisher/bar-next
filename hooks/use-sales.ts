import useSWR from 'swr';
import { ApiResponse, Sale } from '@/types';
import axios from '@/lib/axios';

const fetcher = (url: string) => axios.get(url).then(res => res.data);

export const useSales = (page: number = 1, limit: number = 10) => {
    const { data: response, error, isLoading, mutate: mutateSales } = useSWR<ApiResponse<Sale[]>>(
        `/sales?page=${page}&limit=${limit}`,
        fetcher
    );

    return {
        sales: response?.data || [],
        meta: response?.meta,
        isLoading,
        isError: error,
        mutate: mutateSales,
    };
};
