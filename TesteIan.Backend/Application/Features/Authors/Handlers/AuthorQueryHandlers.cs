using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using TesteIan.Application.DTOs;
using TesteIan.Application.Features.Authors.Queries;
using TesteIan.Application.ViewModels;
using TesteIan.Infrastructure.Data;

namespace TesteIan.Application.Features.Authors.Handlers
{
    public class GetAllAuthorsQueryHandler : IRequestHandler<GetAllAuthorsQuery, ApiResponse<List<AuthorDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetAllAuthorsQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ApiResponse<List<AuthorDto>>> Handle(GetAllAuthorsQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var authors = await _context.Authors
                    .OrderBy(a => a.Name)
                    .ToListAsync(cancellationToken);

                var authorDtos = _mapper.Map<List<AuthorDto>>(authors);
                return ApiResponse<List<AuthorDto>>.SuccessResult(authorDtos);
            }
            catch (Exception ex)
            {
                return ApiResponse<List<AuthorDto>>.ErrorResult($"Error retrieving authors: {ex.Message}");
            }
        }
    }

    public class GetAuthorByIdQueryHandler : IRequestHandler<GetAuthorByIdQuery, ApiResponse<AuthorDto>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetAuthorByIdQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ApiResponse<AuthorDto>> Handle(GetAuthorByIdQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var author = await _context.Authors.FindAsync(request.Id);
                if (author == null)
                {
                    return ApiResponse<AuthorDto>.ErrorResult("Author not found");
                }

                var authorDto = _mapper.Map<AuthorDto>(author);
                return ApiResponse<AuthorDto>.SuccessResult(authorDto);
            }
            catch (Exception ex)
            {
                return ApiResponse<AuthorDto>.ErrorResult($"Error retrieving author: {ex.Message}");
            }
        }
    }

    public class GetAuthorsPaginatedQueryHandler : IRequestHandler<GetAuthorsPaginatedQuery, ApiResponse<PaginatedResponse<AuthorDto>>>
    {
        private readonly ApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetAuthorsPaginatedQueryHandler(ApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ApiResponse<PaginatedResponse<AuthorDto>>> Handle(GetAuthorsPaginatedQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var query = _context.Authors.AsQueryable();

                if (!string.IsNullOrEmpty(request.SearchTerm))
                {
                    query = query.Where(a => a.Name.Contains(request.SearchTerm) || 
                                           (a.Biography != null && a.Biography.Contains(request.SearchTerm)) ||
                                           (a.Nationality != null && a.Nationality.Contains(request.SearchTerm)));
                }

                var totalCount = await query.CountAsync(cancellationToken);
                var totalPages = (int)Math.Ceiling(totalCount / (double)request.PageSize);

                var authors = await query
                    .OrderBy(a => a.Name)
                    .Skip((request.Page - 1) * request.PageSize)
                    .Take(request.PageSize)
                    .ToListAsync(cancellationToken);

                var authorDtos = _mapper.Map<List<AuthorDto>>(authors);

                var paginatedResponse = new PaginatedResponse<AuthorDto>
                {
                    Data = authorDtos,
                    TotalCount = totalCount,
                    Page = request.Page,
                    PageSize = request.PageSize,
                    TotalPages = totalPages,
                    HasPreviousPage = request.Page > 1,
                    HasNextPage = request.Page < totalPages
                };

                return ApiResponse<PaginatedResponse<AuthorDto>>.SuccessResult(paginatedResponse);
            }
            catch (Exception ex)
            {
                return ApiResponse<PaginatedResponse<AuthorDto>>.ErrorResult($"Error retrieving authors: {ex.Message}");
            }
        }
    }
}