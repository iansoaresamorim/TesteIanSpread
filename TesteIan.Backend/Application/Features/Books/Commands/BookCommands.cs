using MediatR;
using TesteIan.Application.DTOs;
using TesteIan.Application.ViewModels;

namespace TesteIan.Application.Features.Books.Commands
{
    public class CreateBookCommand : IRequest<ApiResponse<BookDto>>
    {
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public DateOnly? PublicationDate { get; set; }
        public int? Pages { get; set; }
        public decimal? Price { get; set; }
        public int AuthorId { get; set; }
        public int GenreId { get; set; }
    }

    public class UpdateBookCommand : IRequest<ApiResponse<BookDto>>
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public DateOnly? PublicationDate { get; set; }
        public int? Pages { get; set; }
        public decimal? Price { get; set; }
        public int AuthorId { get; set; }
        public int GenreId { get; set; }
    }

    public class DeleteBookCommand : IRequest<ApiResponse<bool>>
    {
        public int Id { get; set; }
    }
}