using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Npgsql.Replication;
using System.Runtime.CompilerServices;

namespace AutomationDrone.API.Configuration
{
    public static class AuthConfiguration
    {
        public static IServiceCollection ConfigureAuthorization(
            this IServiceCollection services,
            IConfiguration configuration)
        {
            var cognitoSettings = new CognitoSettings(configuration);

            services.AddAuthentication("Bearer")
                .AddJwtBearer("Bearer", options =>
                {
                    ConfigureJwtBearerOptions(options, cognitoSettings);
                });

            services.AddAuthorization();

            LogCognitoConfig(cognitoSettings);

            return services;
        }

        private static void ConfigureJwtBearerOptions(
            JwtBearerOptions options,
            CognitoSettings settings)
        {
            options.Authority = settings.Authority;
            options.TokenValidationParameters = CreateTokenValidationParameters(settings);
            options.Events = CreateJwtBearerEvents();

            LogAuthDebugInfo(settings);
        }

        private static TokenValidationParameters CreateTokenValidationParameters(CognitoSettings settings)
        {
            return new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidIssuer = settings.Authority,
                ValidateAudience = false,
                ValidAudience = settings.ClientId,
                ValidateLifetime = true,
                NameClaimType = "sub",
            };
        }

        private static JwtBearerEvents CreateJwtBearerEvents()
        {
            return new JwtBearerEvents
            {
                OnAuthenticationFailed = OnAuthenticationFailed,
                OnTokenValidated = OnTokenValidated,
                OnChallenge = OnChallenge
            };
        }

        private static Task OnAuthenticationFailed(AuthenticationFailedContext context)
        {
            Console.WriteLine($"Authentication failed: {context.Exception.Message}");
            return Task.CompletedTask;
        }

        private static Task OnTokenValidated(TokenValidatedContext context)
        {
            Console.WriteLine("Token validated successfully");

            var claims = context.Principal?.Claims.Select(c => $"{c.Type}: {c.Value}");
            Console.WriteLine($"Claims: {string.Join(", ", claims ?? Array.Empty<string>())}");

            // Validate token_use claim
            var tokenUse = context.Principal?.FindFirst("token_use")?.Value;
            if (tokenUse != "id")
            {
                context.Fail("Token is not an ID token");
            }

            return Task.CompletedTask;
        }

        private static Task OnChallenge(JwtBearerChallengeContext context)
        {
            Console.WriteLine($"OnChallenge: {context.Error}, {context.ErrorDescription}");
            return Task.CompletedTask;
        }

        private static void LogAuthDebugInfo(CognitoSettings settings)
        {
            Console.WriteLine("AUTH DEBUG:");
            Console.WriteLine($"Region: {settings.Region}");
            Console.WriteLine($"UserPoolId: {settings.UserPoolId}");
            Console.WriteLine($"ClientId: {settings.ClientId}");
        }

        private static void LogCognitoConfig(CognitoSettings settings)
        {
            Console.WriteLine($"Region: {settings.Region}");
            Console.WriteLine($"UserPoolId: {settings.UserPoolId}");
            Console.WriteLine($"ClientId: {settings.ClientId}");
        }
    }
}
