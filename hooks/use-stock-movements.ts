import useSWR from 'swr';
import api from '@/lib/axios';
import { StockMovement, ApiResponse } from '@/types';

interface UseStockMovementsParams {
    page?: number;
    limit?: number;
    type?: string;
    startDate?: Date;
    endDate?: Date;
}

const fetcher = async (url: string) => {
    const response = await api.get<ApiResponse<StockMovement[]>>(url);
    return response.data;
};

export const useStockMovements = ({ page = 1, limit = 10, type, startDate, endDate }: UseStockMovementsParams = {}) => {
    // Build query string
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (type && type !== 'all') params.append('type', type);
    if (startDate) params.append('startDate', startDate.toISOString());
    if (endDate) params.append('endDate', endDate.toISOString());

    const { data: response, error, isLoading, mutate } = useSWR<ApiResponse<StockMovement[]>>(
        `/stock-movements?${params.toString()}`,
        fetcher
    );

    return {
        movements: response?.data || [],
        meta: response?.meta,
        isLoading,
        isError: error,
        mutate,
    };
};
