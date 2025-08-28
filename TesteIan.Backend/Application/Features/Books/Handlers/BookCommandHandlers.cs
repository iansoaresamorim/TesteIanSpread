using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using TesteIan.Application.DTOs;
using TesteIan.Application.Features.Books.Commands;
using TesteIan.Application.ViewModels;
using TesteIan.Domain.Entities;
using TesteIan.Infrastructure.Data;

namespace TesteIan.Application.Features.Books.Handlers
{
    public class CreateBookCommandHandler : IRequestHandler<CreateBookCommand, ApiResponse<BookDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public CreateBookCommandHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ApiResponse<BookDto>> Handle(CreateBookCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var author = await _context.Authors.FindAsync(request.AuthorId);
                if (author == null)
                {
                    return ApiResponse<BookDto>.ErrorResult("Author not found");
                }

                var genre = await _context.Genres.FindAsync(request.GenreId);
                if (genre == null)
                {
                    return ApiResponse<BookDto>.ErrorResult("Genre not found");
                }

                var book = new Book
                {
                    Title = request.Title,
                    Description = request.Description,
                    PublicationDate = request.PublicationDate,
                    Pages = request.Pages,
                    Price = request.Price,
                    AuthorId = request.AuthorId,
                    GenreId = request.GenreId
                };

                _context.Books.Add(book);
                await _context.SaveChangesAsync(cancellationToken);

                var createdBook = await _context.Books
                    .Include(b => b.Author)
                    .Include(b => b.Genre)
                    .FirstAsync(b => b.Id == book.Id, cancellationToken);

                var bookDto = _mapper.Map<BookDto>(createdBook);
                return ApiResponse<BookDto>.SuccessResult(bookDto, "Book created successfully");
            }
            catch (Exception ex)
            {
                return ApiResponse<BookDto>.ErrorResult($"Error creating book: {ex.Message}");
            }
        }
    }

    public class UpdateBookCommandHandler : IRequestHandler<UpdateBookCommand, ApiResponse<BookDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public UpdateBookCommandHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ApiResponse<BookDto>> Handle(UpdateBookCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var book = await _context.Books.FindAsync(request.Id);
                if (book == null)
                {
                    return ApiResponse<BookDto>.ErrorResult("Book not found");
                }

                var author = await _context.Authors.FindAsync(request.AuthorId);
                if (author == null)
                {
                    return ApiResponse<BookDto>.ErrorResult("Author not found");
                }

                var genre = await _context.Genres.FindAsync(request.GenreId);
                if (genre == null)
                {
                    return ApiResponse<BookDto>.ErrorResult("Genre not found");
                }

                book.Title = request.Title;
                book.Description = request.Description;
                book.PublicationDate = request.PublicationDate;
                book.Pages = request.Pages;
                book.Price = request.Price;
                book.AuthorId = request.AuthorId;
                book.GenreId = request.GenreId;

                await _context.SaveChangesAsync(cancellationToken);

                var updatedBook = await _context.Books
                    .Include(b => b.Author)
                    .Include(b => b.Genre)
                    .FirstAsync(b => b.Id == book.Id, cancellationToken);

                var bookDto = _mapper.Map<BookDto>(updatedBook);
                return ApiResponse<BookDto>.SuccessResult(bookDto, "Book updated successfully");
            }
            catch (Exception ex)
            {
                return ApiResponse<BookDto>.ErrorResult($"Error updating book: {ex.Message}");
            }
        }
    }

    public class DeleteBookCommandHandler : IRequestHandler<DeleteBookCommand, ApiResponse<bool>>
    {
        private readonly ApplicationDbContext _context;

        public DeleteBookCommandHandler(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ApiResponse<bool>> Handle(DeleteBookCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var book = await _context.Books.FindAsync(request.Id);
                if (book == null)
                {
                    return ApiResponse<bool>.ErrorResult("Book not found");
                }

                _context.Books.Remove(book);
                await _context.SaveChangesAsync(cancellationToken);

                return ApiResponse<bool>.SuccessResult(true, "Book deleted successfully");
            }
            catch (Exception ex)
            {
                return ApiResponse<bool>.ErrorResult($"Error deleting book: {ex.Message}");
            }
        }
    }
}