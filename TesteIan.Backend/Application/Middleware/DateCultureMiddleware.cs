using System.Globalization;

namespace TesteIan.Application.Middleware
{
    public class DateCultureMiddleware
    {
        private readonly RequestDelegate _next;

        public DateCultureMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            var currentCulture = CultureInfo.InvariantCulture;
            CultureInfo.CurrentCulture = currentCulture;
            CultureInfo.CurrentUICulture = currentCulture;

            await _next(context);
        }
    }

    public static class DateCultureMiddlewareExtensions
    {
        public static IApplicationBuilder UseDateCulture(this IApplicationBuilder builder)
        {
            return builder.UseMiddleware<DateCultureMiddleware>();
        }
    }
}