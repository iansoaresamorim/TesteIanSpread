using MediatR;
using TesteIan.Application.DTOs;
using TesteIan.Application.ViewModels;

namespace TesteIan.Application.Features.Books.Queries
{
    public class GetAllBooksQuery : IRequest<ApiResponse<List<BookDto>>>
    {
    }

    public class GetBookByIdQuery : IRequest<ApiResponse<BookDto>>
    {
        public int Id { get; set; }
    }

    public class GetBooksPaginatedQuery : IRequest<ApiResponse<PaginatedResponse<BookDto>>>
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;
        public string? SearchTerm { get; set; }
        public int? AuthorId { get; set; }
        public int? GenreId { get; set; }
    }

    public class GetBooksByAuthorQuery : IRequest<ApiResponse<List<BookDto>>>
    {
        public int AuthorId { get; set; }
    }

    public class GetBooksByGenreQuery : IRequest<ApiResponse<List<BookDto>>>
    {
        public int GenreId { get; set; }
    }
}