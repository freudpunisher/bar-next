import useSWR from 'swr';
import api from '@/lib/axios';
import { Client, NewClient, ApiResponse } from '@/types';

const fetcher = async (url: string) => {
    const response = await api.get<ApiResponse<Client[]>>(url);
    return response.data;
};

export const useClients = () => {
    const { data: response, error, isLoading, mutate: mutateClients } = useSWR<ApiResponse<Client[]>>('/clients', fetcher);

    const createClient = async (clientData: NewClient) => {
        try {
            const response = await api.post<ApiResponse<Client>>('/clients', clientData);
            mutateClients();
            return response.data.data;
        } catch (err) {
            throw err;
        }
    };

    const updateClient = async (id: string, clientData: Partial<Client>) => {
        try {
            const response = await api.put<ApiResponse<Client>>(`/clients/${id}`, clientData);
            mutateClients();
            return response.data.data;
        } catch (err) {
            throw err;
        }
    };

    const deleteClient = async (id: string) => {
        try {
            await api.delete(`/clients/${id}`);
            mutateClients();
        } catch (err) {
            throw err;
        }
    };

    return {
        clients: response?.data || [],
        isLoading,
        isError: error,
        createClient,
        updateClient,
        deleteClient,
        mutateClients,
    };
};
