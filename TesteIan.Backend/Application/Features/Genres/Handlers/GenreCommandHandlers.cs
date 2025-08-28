using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using TesteIan.Application.DTOs;
using TesteIan.Application.Features.Genres.Commands;
using TesteIan.Application.ViewModels;
using TesteIan.Domain.Entities;
using TesteIan.Infrastructure.Data;

namespace TesteIan.Application.Features.Genres.Handlers
{
    public class CreateGenreCommandHandler : IRequestHandler<CreateGenreCommand, ApiResponse<GenreDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public CreateGenreCommandHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ApiResponse<GenreDto>> Handle(CreateGenreCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var existingGenre = await _context.Genres
                    .FirstOrDefaultAsync(g => g.Name.ToLower() == request.Name.ToLower(), cancellationToken);

                if (existingGenre != null)
                {
                    return ApiResponse<GenreDto>.ErrorResult("A genre with this name already exists");
                }

                var genre = new Genre
                {
                    Name = request.Name,
                    Description = request.Description
                };

                _context.Genres.Add(genre);
                await _context.SaveChangesAsync(cancellationToken);

                var genreDto = _mapper.Map<GenreDto>(genre);
                return ApiResponse<GenreDto>.SuccessResult(genreDto, "Genre created successfully");
            }
            catch (Exception ex)
            {
                return ApiResponse<GenreDto>.ErrorResult($"Error creating genre: {ex.Message}");
            }
        }
    }

    public class UpdateGenreCommandHandler : IRequestHandler<UpdateGenreCommand, ApiResponse<GenreDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public UpdateGenreCommandHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ApiResponse<GenreDto>> Handle(UpdateGenreCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var genre = await _context.Genres.FindAsync(request.Id);
                if (genre == null)
                {
                    return ApiResponse<GenreDto>.ErrorResult("Genre not found");
                }

                var existingGenre = await _context.Genres
                    .FirstOrDefaultAsync(g => g.Name.ToLower() == request.Name.ToLower() && g.Id != request.Id, cancellationToken);

                if (existingGenre != null)
                {
                    return ApiResponse<GenreDto>.ErrorResult("A genre with this name already exists");
                }

                genre.Name = request.Name;
                genre.Description = request.Description;

                await _context.SaveChangesAsync(cancellationToken);

                var genreDto = _mapper.Map<GenreDto>(genre);
                return ApiResponse<GenreDto>.SuccessResult(genreDto, "Genre updated successfully");
            }
            catch (Exception ex)
            {
                return ApiResponse<GenreDto>.ErrorResult($"Error updating genre: {ex.Message}");
            }
        }
    }

    public class DeleteGenreCommandHandler : IRequestHandler<DeleteGenreCommand, ApiResponse<bool>>
    {
        private readonly ApplicationDbContext _context;

        public DeleteGenreCommandHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ApiResponse<bool>> Handle(DeleteGenreCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var genre = await _context.Genres.FindAsync(request.Id);
                if (genre == null)
                {
                    return ApiResponse<bool>.ErrorResult("Genre not found");
                }

                var hasBooks = await _context.Books.AnyAsync(b => b.GenreId == request.Id, cancellationToken);
                if (hasBooks)
                {
                    return ApiResponse<bool>.ErrorResult("Cannot delete genre because it has associated books");
                }

                _context.Genres.Remove(genre);
                await _context.SaveChangesAsync(cancellationToken);

                return ApiResponse<bool>.SuccessResult(true, "Genre deleted successfully");
            }
            catch (Exception ex)
            {
                return ApiResponse<bool>.ErrorResult($"Error deleting genre: {ex.Message}");
            }
        }
    }
}