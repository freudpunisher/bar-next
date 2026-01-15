import useSWR from 'swr';
import api from '@/lib/axios';
import { ApiResponse, User, NewUser } from '@/types';

const fetcher = (url: string) => api.get(url).then((res) => res.data);

export const useUsers = (isActive?: boolean) => {
    const query = isActive !== undefined ? `?isActive=${isActive}` : '';
    const { data: response, error, isLoading, mutate: mutateUsers } = useSWR<ApiResponse<User[]>>(
        `/users${query}`,
        fetcher
    );

    const createUser = async (userData: NewUser) => {
        try {
            const response = await api.post('/users', userData);
            mutateUsers();
            return response.data;
        } catch (error) {
            console.error('Error creating user:', error);
            throw error;
        }
    };

    const updateUser = async (id: string, userData: Partial<User>) => {
        try {
            const response = await api.patch(`/users/${id}`, userData);
            mutateUsers();
            return response.data;
        } catch (error) {
            console.error('Error updating user:', error);
            throw error;
        }
    };

    const disableUser = async (id: string) => {
        try {
            const response = await api.delete(`/users/${id}`);
            mutateUsers();
            return response.data;
        } catch (error) {
            console.error('Error disabling user:', error);
            throw error;
        }
    };

    return {
        users: response?.data || [],
        isLoading,
        isError: error,
        mutateUsers,
        createUser,
        updateUser,
        disableUser
    };
};
