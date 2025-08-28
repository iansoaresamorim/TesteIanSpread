import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { genreService } from '../services/bookstore';
import type { CreateGenreDto, UpdateGenreDto, PaginationParams } from '../types/api';

export const useGenres = () => {
  return useQuery({
    queryKey: ['genres'],
    queryFn: async () => {
      const response = await genreService.getAll();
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

export const useGenresPaginated = (params: PaginationParams) => {
  return useQuery({
    queryKey: ['genres', 'paginated', params],
    queryFn: async () => {
      const response = await genreService.getPaginated(params);
      return response.data.data;
    },
    placeholderData: (previousData) => previousData,
  });
};

export const useGenre = (id: number) => {
  return useQuery({
    queryKey: ['genres', id],
    queryFn: async () => {
      const response = await genreService.getById(id);
      return response.data.data;
    },
    enabled: !!id,
  });
};

export const useCreateGenre = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateGenreDto) => {
      const response = await genreService.create(data);
      
      if ((response.data as any)?.data) {
        return (response.data as any).data;
      } else {
        return response.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['genres'] });
    },
  });
};

export const useUpdateGenre = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateGenreDto }) => {
      const response = await genreService.update(id, data);
      if ((response.data as any)?.data) {
        return (response.data as any).data;
      } else {
        return response.data;
      }
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['genres'] });
      queryClient.invalidateQueries({ queryKey: ['genres', id] });
    },
  });
};

export const useDeleteGenre = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      await genreService.delete(id);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['genres'] });
    },
  });
};
