using MediatR;
using TesteIan.Application.DTOs;
using TesteIan.Application.ViewModels;

namespace TesteIan.Application.Features.Genres.Commands
{
    public class CreateGenreCommand : IRequest<ApiResponse<GenreDto>>
    {
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
    }

    public class UpdateGenreCommand : IRequest<ApiResponse<GenreDto>>
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
    }

    public class DeleteGenreCommand : IRequest<ApiResponse<bool>>
    {
        public int Id { get; set; }
    }
}