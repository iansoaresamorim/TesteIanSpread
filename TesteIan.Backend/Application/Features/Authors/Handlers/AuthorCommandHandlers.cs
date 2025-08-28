using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using TesteIan.Application.DTOs;
using TesteIan.Application.Features.Authors.Commands;
using TesteIan.Application.ViewModels;
using TesteIan.Domain.Entities;
using TesteIan.Infrastructure.Data;

namespace TesteIan.Application.Features.Authors.Handlers
{
    public class CreateAuthorCommandHandler : IRequestHandler<CreateAuthorCommand, ApiResponse<AuthorDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public CreateAuthorCommandHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ApiResponse<AuthorDto>> Handle(CreateAuthorCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var author = new Author
                {
                    Name = request.Name,
                    Biography = request.Biography,
                    BirthDate = request.BirthDate,
                    Nationality = request.Nationality
                };

                _context.Authors.Add(author);
                await _context.SaveChangesAsync(cancellationToken);

                var authorDto = _mapper.Map<AuthorDto>(author);
                return ApiResponse<AuthorDto>.SuccessResult(authorDto, "Author created successfully");
            }
            catch (Exception ex)
            {
                return ApiResponse<AuthorDto>.ErrorResult($"Error creating author: {ex.Message}");
            }
        }
    }

    public class UpdateAuthorCommandHandler : IRequestHandler<UpdateAuthorCommand, ApiResponse<AuthorDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public UpdateAuthorCommandHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ApiResponse<AuthorDto>> Handle(UpdateAuthorCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var author = await _context.Authors.FindAsync(request.Id);
                if (author == null)
                {
                    return ApiResponse<AuthorDto>.ErrorResult("Author not found");
                }

                author.Name = request.Name;
                author.Biography = request.Biography;
                author.BirthDate = request.BirthDate;
                author.Nationality = request.Nationality;

                await _context.SaveChangesAsync(cancellationToken);

                var authorDto = _mapper.Map<AuthorDto>(author);
                return ApiResponse<AuthorDto>.SuccessResult(authorDto, "Author updated successfully");
            }
            catch (Exception ex)
            {
                return ApiResponse<AuthorDto>.ErrorResult($"Error updating author: {ex.Message}");
            }
        }
    }

    public class DeleteAuthorCommandHandler : IRequestHandler<DeleteAuthorCommand, ApiResponse<bool>>
    {
        private readonly ApplicationDbContext _context;

        public DeleteAuthorCommandHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ApiResponse<bool>> Handle(DeleteAuthorCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var author = await _context.Authors.FindAsync(request.Id);
                if (author == null)
                {
                    return ApiResponse<bool>.ErrorResult("Author not found");
                }

                var hasBooks = await _context.Books.AnyAsync(b => b.AuthorId == request.Id, cancellationToken);
                if (hasBooks)
                {
                    return ApiResponse<bool>.ErrorResult("Cannot delete author because they have associated books");
                }

                _context.Authors.Remove(author);
                await _context.SaveChangesAsync(cancellationToken);

                return ApiResponse<bool>.SuccessResult(true, "Author deleted successfully");
            }
            catch (Exception ex)
            {
                return ApiResponse<bool>.ErrorResult($"Error deleting author: {ex.Message}");
            }
        }
    }
}