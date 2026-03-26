namespace AutomationDrone.Infrastructure
{
    public static class Utils
    {
        /* Helper method to get file extension from content type
         * Used in Services/FlightService.cs when receiving images
         * from client
         */
        public static string GetFileExtension(string contentType)
        {
            return contentType switch
            {
                "image/jpeg" => ".jpg",
                "image/png" => ".png",
                _ => ".bin"
            };
        }

        /* Helper method to get content type from file extension
         * Used in Services/ImageService.cs when returning images
         * to client
         */
        public static string GetContentTypeFromExtension(string extension)
        {
            return extension.ToLower() switch
            {
                ".jpg" or ".jpeg" => "image/jpeg",
                ".png" => "image/png",
                _ => "application/octet-stream"
            };
        }
    }
}
