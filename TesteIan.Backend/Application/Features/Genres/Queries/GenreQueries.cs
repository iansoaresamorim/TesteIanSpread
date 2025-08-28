using MediatR;
using TesteIan.Application.DTOs;
using TesteIan.Application.ViewModels;

namespace TesteIan.Application.Features.Genres.Queries
{
    public class GetAllGenresQuery : IRequest<ApiResponse<List<GenreDto>>>
    {
    }

    public class GetGenreByIdQuery : IRequest<ApiResponse<GenreDto>>
    {
        public int Id { get; set; }
    }

    public class GetGenresPaginatedQuery : IRequest<ApiResponse<PaginatedResponse<GenreDto>>>
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;
        public string? SearchTerm { get; set; }
    }
}