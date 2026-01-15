import useSWR from 'swr';
import api from '@/lib/axios';
import { useRouter } from 'next/navigation';
import { ApiResponse, User } from '@/types';

const fetcher = (url: string) => api.get(url).then((res) => res.data);

export const useAuth = () => {
    const router = useRouter();
    const { data: response, error, isLoading, mutate } = useSWR<ApiResponse<{ user: User }>>(
        '/auth/me',
        fetcher,
        {
            shouldRetryOnError: false,
            revalidateOnFocus: false,
        }
    );

    const logout = async () => {
        try {
            await api.post('/auth/logout');
            mutate(undefined, false);
            router.push('/login');
            router.refresh();
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    return {
        user: response?.data?.user,
        isLoading,
        isError: error,
        logout,
        mutate
    };
};
