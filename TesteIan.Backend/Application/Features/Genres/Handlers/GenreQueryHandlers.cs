using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using TesteIan.Application.DTOs;
using TesteIan.Application.Features.Genres.Queries;
using TesteIan.Application.ViewModels;
using TesteIan.Infrastructure.Data;

namespace TesteIan.Application.Features.Genres.Handlers
{
    public class GetAllGenresQueryHandler : IRequestHandler<GetAllGenresQuery, ApiResponse<List<GenreDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetAllGenresQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ApiResponse<List<GenreDto>>> Handle(GetAllGenresQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var genres = await _context.Genres
                    .OrderBy(g => g.Name)
                    .ToListAsync(cancellationToken);

                var genreDtos = _mapper.Map<List<GenreDto>>(genres);
                return ApiResponse<List<GenreDto>>.SuccessResult(genreDtos);
            }
            catch (Exception ex)
            {
                return ApiResponse<List<GenreDto>>.ErrorResult($"Error retrieving genres: {ex.Message}");
            }
        }
    }

    public class GetGenreByIdQueryHandler : IRequestHandler<GetGenreByIdQuery, ApiResponse<GenreDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetGenreByIdQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ApiResponse<GenreDto>> Handle(GetGenreByIdQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var genre = await _context.Genres.FindAsync(request.Id);
                if (genre == null)
                {
                    return ApiResponse<GenreDto>.ErrorResult("Genre not found");
                }

                var genreDto = _mapper.Map<GenreDto>(genre);
                return ApiResponse<GenreDto>.SuccessResult(genreDto);
            }
            catch (Exception ex)
            {
                return ApiResponse<GenreDto>.ErrorResult($"Error retrieving genre: {ex.Message}");
            }
        }
    }

    public class GetGenresPaginatedQueryHandler : IRequestHandler<GetGenresPaginatedQuery, ApiResponse<PaginatedResponse<GenreDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetGenresPaginatedQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ApiResponse<PaginatedResponse<GenreDto>>> Handle(GetGenresPaginatedQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var query = _context.Genres.AsQueryable();

                if (!string.IsNullOrEmpty(request.SearchTerm))
                {
                    query = query.Where(g => g.Name.Contains(request.SearchTerm) || 
                                           (g.Description != null && g.Description.Contains(request.SearchTerm)));
                }

                var totalCount = await query.CountAsync(cancellationToken);
                var totalPages = (int)Math.Ceiling(totalCount / (double)request.PageSize);

                var genres = await query
                    .OrderBy(g => g.Name)
                    .Skip((request.Page - 1) * request.PageSize)
                    .Take(request.PageSize)
                    .ToListAsync(cancellationToken);

                var genreDtos = _mapper.Map<List<GenreDto>>(genres);

                var paginatedResponse = new PaginatedResponse<GenreDto>
                {
                    Data = genreDtos,
                    TotalCount = totalCount,
                    Page = request.Page,
                    PageSize = request.PageSize,
                    TotalPages = totalPages,
                    HasPreviousPage = request.Page > 1,
                    HasNextPage = request.Page < totalPages
                };

                return ApiResponse<PaginatedResponse<GenreDto>>.SuccessResult(paginatedResponse);
            }
            catch (Exception ex)
            {
                return ApiResponse<PaginatedResponse<GenreDto>>.ErrorResult($"Error retrieving genres: {ex.Message}");
            }
        }
    }
}