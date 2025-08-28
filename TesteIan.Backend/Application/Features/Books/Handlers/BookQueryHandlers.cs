using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using TesteIan.Application.DTOs;
using TesteIan.Application.Features.Books.Queries;
using TesteIan.Application.ViewModels;
using TesteIan.Infrastructure.Data;

namespace TesteIan.Application.Features.Books.Handlers
{
    public class GetAllBooksQueryHandler : IRequestHandler<GetAllBooksQuery, ApiResponse<List<BookDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetAllBooksQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ApiResponse<List<BookDto>>> Handle(GetAllBooksQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var books = await _context.Books
                    .Include(b => b.Author)
                    .Include(b => b.Genre)
                    .OrderBy(b => b.Title)
                    .ToListAsync(cancellationToken);

                var bookDtos = _mapper.Map<List<BookDto>>(books);
                return ApiResponse<List<BookDto>>.SuccessResult(bookDtos);
            }
            catch (Exception ex)
            {
                return ApiResponse<List<BookDto>>.ErrorResult($"Error retrieving books: {ex.Message}");
            }
        }
    }

    public class GetBookByIdQueryHandler : IRequestHandler<GetBookByIdQuery, ApiResponse<BookDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetBookByIdQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ApiResponse<BookDto>> Handle(GetBookByIdQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var book = await _context.Books
                    .Include(b => b.Author)
                    .Include(b => b.Genre)
                    .FirstOrDefaultAsync(b => b.Id == request.Id, cancellationToken);

                if (book == null)
                {
                    return ApiResponse<BookDto>.ErrorResult("Book not found");
                }

                var bookDto = _mapper.Map<BookDto>(book);
                return ApiResponse<BookDto>.SuccessResult(bookDto);
            }
            catch (Exception ex)
            {
                return ApiResponse<BookDto>.ErrorResult($"Error retrieving book: {ex.Message}");
            }
        }
    }

    public class GetBooksPaginatedQueryHandler : IRequestHandler<GetBooksPaginatedQuery, ApiResponse<PaginatedResponse<BookDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetBooksPaginatedQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ApiResponse<PaginatedResponse<BookDto>>> Handle(GetBooksPaginatedQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var query = _context.Books
                    .Include(b => b.Author)
                    .Include(b => b.Genre)
                    .AsQueryable();

                if (!string.IsNullOrEmpty(request.SearchTerm))
                {
                    query = query.Where(b => b.Title.Contains(request.SearchTerm) || 
                                           (b.Description != null && b.Description.Contains(request.SearchTerm)) ||
                                           b.Author.Name.Contains(request.SearchTerm) ||
                                           b.Genre.Name.Contains(request.SearchTerm));
                }

                if (request.AuthorId.HasValue)
                {
                    query = query.Where(b => b.AuthorId == request.AuthorId.Value);
                }

                if (request.GenreId.HasValue)
                {
                    query = query.Where(b => b.GenreId == request.GenreId.Value);
                }

                var totalCount = await query.CountAsync(cancellationToken);
                var totalPages = (int)Math.Ceiling(totalCount / (double)request.PageSize);

                var books = await query
                    .OrderBy(b => b.Title)
                    .Skip((request.Page - 1) * request.PageSize)
                    .Take(request.PageSize)
                    .ToListAsync(cancellationToken);

                var bookDtos = _mapper.Map<List<BookDto>>(books);

                var paginatedResponse = new PaginatedResponse<BookDto>
                {
                    Data = bookDtos,
                    TotalCount = totalCount,
                    Page = request.Page,
                    PageSize = request.PageSize,
                    TotalPages = totalPages,
                    HasPreviousPage = request.Page > 1,
                    HasNextPage = request.Page < totalPages
                };

                return ApiResponse<PaginatedResponse<BookDto>>.SuccessResult(paginatedResponse);
            }
            catch (Exception ex)
            {
                return ApiResponse<PaginatedResponse<BookDto>>.ErrorResult($"Error retrieving books: {ex.Message}");
            }
        }
    }

    public class GetBooksByAuthorQueryHandler : IRequestHandler<GetBooksByAuthorQuery, ApiResponse<List<BookDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetBooksByAuthorQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ApiResponse<List<BookDto>>> Handle(GetBooksByAuthorQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var books = await _context.Books
                    .Include(b => b.Author)
                    .Include(b => b.Genre)
                    .Where(b => b.AuthorId == request.AuthorId)
                    .OrderBy(b => b.Title)
                    .ToListAsync(cancellationToken);

                var bookDtos = _mapper.Map<List<BookDto>>(books);
                return ApiResponse<List<BookDto>>.SuccessResult(bookDtos);
            }
            catch (Exception ex)
            {
                return ApiResponse<List<BookDto>>.ErrorResult($"Error retrieving books by author: {ex.Message}");
            }
        }
    }

    public class GetBooksByGenreQueryHandler : IRequestHandler<GetBooksByGenreQuery, ApiResponse<List<BookDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetBooksByGenreQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ApiResponse<List<BookDto>>> Handle(GetBooksByGenreQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var books = await _context.Books
                    .Include(b => b.Author)
                    .Include(b => b.Genre)
                    .Where(b => b.GenreId == request.GenreId)
                    .OrderBy(b => b.Title)
                    .ToListAsync(cancellationToken);

                var bookDtos = _mapper.Map<List<BookDto>>(books);
                return ApiResponse<List<BookDto>>.SuccessResult(bookDtos);
            }
            catch (Exception ex)
            {
                return ApiResponse<List<BookDto>>.ErrorResult($"Error retrieving books by genre: {ex.Message}");
            }
        }
    }
}