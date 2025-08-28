using MediatR;
using TesteIan.Application.DTOs;
using TesteIan.Application.ViewModels;

namespace TesteIan.Application.Features.Authors.Commands
{
    public class CreateAuthorCommand : IRequest<ApiResponse<AuthorDto>>
    {
        public string Name { get; set; } = string.Empty;
        public string? Biography { get; set; }
        public DateOnly? BirthDate { get; set; }
        public string? Nationality { get; set; }
    }

    public class UpdateAuthorCommand : IRequest<ApiResponse<AuthorDto>>
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Biography { get; set; }
        public DateOnly? BirthDate { get; set; }
        public string? Nationality { get; set; }
    }

    public class DeleteAuthorCommand : IRequest<ApiResponse<bool>>
    {
        public int Id { get; set; }
    }
}