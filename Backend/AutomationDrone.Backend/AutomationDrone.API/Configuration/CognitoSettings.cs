namespace AutomationDrone.API.Configuration
{
    public class CognitoSettings
    {
        public string Region { get; }
        public string UserPoolId { get; }
        public string ClientId { get; }
        public string Authority { get; }

        public CognitoSettings(IConfiguration configuration)
        {
            var cognitoSection = configuration.GetSection("Authentication:Cognito");

            Region = cognitoSection["Region"] ?? throw new InvalidOperationException("Cognito Region not configured");
            UserPoolId = cognitoSection["UserPoolId"] ?? throw new InvalidOperationException("Cognito UserPoolId not configured");
            ClientId = cognitoSection["ClientId"] ?? throw new InvalidOperationException("Cognito ClientId not configured");

            Authority = $"https://cognito-idp.{Region}.amazonaws.com/{UserPoolId}";
        }
    }
}
