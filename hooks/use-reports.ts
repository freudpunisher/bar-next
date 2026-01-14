import useSWR from 'swr';
import api from '@/lib/axios';
import { ApiResponse } from '@/types';

const fetcher = async (url: string) => {
    const response = await api.get<ApiResponse>(url);
    return response.data;
};

export const useReports = (filters: { startDate?: string; endDate?: string; group?: string }) => {
    const queryParams = new URLSearchParams();
    if (filters.startDate) queryParams.append('startDate', filters.startDate);
    if (filters.endDate) queryParams.append('endDate', filters.endDate);
    if (filters.group) queryParams.append('group', filters.group);

    const { data: response, error, isLoading } = useSWR<ApiResponse>(
        `/reports/sales?${queryParams.toString()}`,
        fetcher
    );

    return {
        report: response?.data || null,
        isLoading,
        isError: error,
    };
};
