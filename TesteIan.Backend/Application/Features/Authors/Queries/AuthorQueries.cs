using MediatR;
using TesteIan.Application.DTOs;
using TesteIan.Application.ViewModels;

namespace TesteIan.Application.Features.Authors.Queries
{
    public class GetAllAuthorsQuery : IRequest<ApiResponse<List<AuthorDto>>>
    {
    }

    public class GetAuthorByIdQuery : IRequest<ApiResponse<AuthorDto>>
    {
        public int Id { get; set; }
    }

    public class GetAuthorsPaginatedQuery : IRequest<ApiResponse<PaginatedResponse<AuthorDto>>>
    {
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 10;
        public string? SearchTerm { get; set; }
    }
}