import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authorService } from '../services/bookstore';
import type { CreateAuthorDto, UpdateAuthorDto, PaginationParams } from '../types/api';

export const useAuthors = () => {
  return useQuery({
    queryKey: ['authors'],
    queryFn: async () => {
      const response = await authorService.getAll();
      const data = response.data;
      
      if (data?.Data && Array.isArray(data.Data)) {
        return data.Data;
      } else if (Array.isArray(data)) {
        return data;
      } else if (data?.data && Array.isArray(data.data)) {
        return data.data;
      } else {
        return [];
      }
    },
  });
};

export const useAuthorsPaginated = (params: PaginationParams) => {
  return useQuery({
    queryKey: ['authors', 'paginated', params],
    queryFn: async () => {
      const response = await authorService.getPaginated(params);
      return response.data.data;
    },
    placeholderData: (previousData) => previousData,
  });
};

export const useAuthor = (id: number) => {
  return useQuery({
    queryKey: ['authors', id],
    queryFn: async () => {
      const response = await authorService.getById(id);
      return response.data.data;
    },
    enabled: !!id,
  });
};

export const useCreateAuthor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateAuthorDto) => {
      const response = await authorService.create(data);
      
      if ((response.data as any)?.data) {
        return (response.data as any).data;
      } else {
        return response.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authors'] });
    },
  });
};

export const useUpdateAuthor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateAuthorDto }) => {
      const response = await authorService.update(id, data);
      return response.data.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['authors'] });
      queryClient.invalidateQueries({ queryKey: ['authors', id] });
    },
  });
};

export const useDeleteAuthor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      await authorService.delete(id);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authors'] });
    },
  });
};
