import useSWR from 'swr';
import { ApiResponse, Purchase, NewPurchase } from '@/types';
import axios from '@/lib/axios';
import { toast } from 'sonner';

const fetcher = (url: string) => axios.get(url).then(res => res.data);

export const usePurchases = (page: number = 1, limit: number = 10) => {
    const { data: response, error, isLoading, mutate: mutatePurchases } = useSWR<ApiResponse<Purchase[]>>(`/purchases?page=${page}&limit=${limit}`, fetcher);

    const createPurchase = async (purchaseData: NewPurchase) => {
        try {
            const res = await axios.post('/purchases', purchaseData);
            if (res.data.success) {
                mutatePurchases();
                return res.data.data;
            }
            throw new Error(res.data.error || 'Failed to create purchase');
        } catch (error: any) {
            console.error('Error creating purchase:', error);
            throw error;
        }
    };

    return {
        purchases: response?.data || [],
        meta: response?.meta,
        isLoading,
        isError: error,
        createPurchase,
        mutatePurchases,
    };
};
