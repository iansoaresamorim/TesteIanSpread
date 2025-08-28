using FluentValidation;
using TesteIan.Application.DTOs;

namespace TesteIan.Application.Validators
{
    public class CreateBookValidator : AbstractValidator<CreateBookDto>
    {
        public CreateBookValidator()
        {
            RuleFor(x => x.Title)
                .NotEmpty().WithMessage("Book title is required")
                .MaximumLength(200).WithMessage("Title must not exceed 200 characters");

            RuleFor(x => x.Description)
                .MaximumLength(2000).WithMessage("Description must not exceed 2000 characters");

            RuleFor(x => x.Pages)
                .GreaterThan(0).WithMessage("Pages must be greater than 0")
                .LessThanOrEqualTo(10000).WithMessage("Pages must not exceed 10000")
                .When(x => x.Pages.HasValue);

            RuleFor(x => x.Price)
                .GreaterThanOrEqualTo(0).WithMessage("Price must be greater than or equal to 0")
                .When(x => x.Price.HasValue);

            RuleFor(x => x.AuthorId)
                .GreaterThan(0).WithMessage("Author ID must be greater than 0");

            RuleFor(x => x.GenreId)
                .GreaterThan(0).WithMessage("Genre ID must be greater than 0");

            RuleFor(x => x.PublicationDate)
                .LessThanOrEqualTo(DateOnly.FromDateTime(DateTime.Today)).WithMessage("Publication date cannot be in the future")
                .When(x => x.PublicationDate.HasValue);
        }
    }

    public class UpdateBookValidator : AbstractValidator<UpdateBookDto>
    {
        public UpdateBookValidator()
        {
            RuleFor(x => x.Title)
                .NotEmpty().WithMessage("Book title is required")
                .MaximumLength(200).WithMessage("Title must not exceed 200 characters");

            RuleFor(x => x.Description)
                .MaximumLength(2000).WithMessage("Description must not exceed 2000 characters");

            RuleFor(x => x.Pages)
                .GreaterThan(0).WithMessage("Pages must be greater than 0")
                .LessThanOrEqualTo(10000).WithMessage("Pages must not exceed 10000")
                .When(x => x.Pages.HasValue);

            RuleFor(x => x.Price)
                .GreaterThanOrEqualTo(0).WithMessage("Price must be greater than or equal to 0")
                .When(x => x.Price.HasValue);

            RuleFor(x => x.AuthorId)
                .GreaterThan(0).WithMessage("Author ID must be greater than 0");

            RuleFor(x => x.GenreId)
                .GreaterThan(0).WithMessage("Genre ID must be greater than 0");

            RuleFor(x => x.PublicationDate)
                .LessThanOrEqualTo(DateOnly.FromDateTime(DateTime.Today)).WithMessage("Publication date cannot be in the future")
                .When(x => x.PublicationDate.HasValue);
        }
    }
}