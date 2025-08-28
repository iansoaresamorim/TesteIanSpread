import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookService } from '../services/bookstore';
import type { CreateBookDto, UpdateBookDto, BookPaginationParams } from '../types/api';

export const useBooks = () => {
  return useQuery({
    queryKey: ['books'],
    queryFn: async () => {
      const response = await bookService.getAll();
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

export const useBooksPaginated = (params: BookPaginationParams) => {
  return useQuery({
    queryKey: ['books', 'paginated', params],
    queryFn: async () => {
      const response = await bookService.getPaginated(params);
      return response.data.data;
    },
    placeholderData: (previousData) => previousData,
  });
};

export const useBook = (id: number) => {
  return useQuery({
    queryKey: ['books', id],
    queryFn: async () => {
      const response = await bookService.getById(id);
      return response.data.data;
    },
    enabled: !!id,
  });
};

export const useBooksByAuthor = (authorId: number) => {
  return useQuery({
    queryKey: ['books', 'author', authorId],
    queryFn: async () => {
      const response = await bookService.getByAuthor(authorId);
      return response.data.data;
    },
    enabled: !!authorId,
  });
};

export const useBooksByGenre = (genreId: number) => {
  return useQuery({
    queryKey: ['books', 'genre', genreId],
    queryFn: async () => {
      const response = await bookService.getByGenre(genreId);
      return response.data.data;
    },
    enabled: !!genreId,
  });
};

export const useCreateBook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateBookDto) => {
      const response = await bookService.create(data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });
};

export const useUpdateBook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateBookDto }) => {
      const response = await bookService.update(id, data);
      return response.data.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['books', id] });
    },
  });
};

export const useDeleteBook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      await bookService.delete(id);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });
};
