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
    }
}
