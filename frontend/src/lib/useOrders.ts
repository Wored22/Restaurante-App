import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  orderService,
  type CreateOrderInput,
  type OrderStatus,
} from '@/lib/orderService';

export const ORDERS_QUERY_KEY = ['orders'] as const;

export function useOrdersQuery() {
  const queryClient = useQueryClient();

  useEffect(() => {
    return orderService.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
    });
  }, [queryClient]);

  return useQuery({
    queryKey: ORDERS_QUERY_KEY,
    queryFn: () => orderService.getOrders(),
  });
}

export function useCreateOrderMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateOrderInput) => orderService.createOrder(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
    },
  });
}

export function useUpdateOrderStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, estado }: { id: number; estado: OrderStatus }) =>
      orderService.updateOrderStatus(id, estado),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
    },
  });
}
