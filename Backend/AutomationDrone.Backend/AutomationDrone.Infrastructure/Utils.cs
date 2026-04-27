using AutomationDrone.Core.Models;

namespace AutomationDrone.Infrastructure
{
    public static class Utils
    {
        /* Helper method to save image to disk
         * based on specified base path. It can handle either 
         * Field Image or Intersection Image provided Id and appropriate base path
         */
        public static async Task<string> SaveImageAsync(string directory, string name, Stream imageStream, string fileName)
        {
            Directory.CreateDirectory(directory);
    
            var extension = Path.GetExtension(fileName);
            var filePath = Path.Combine(directory, $"{name}{extension}");
    
            await using var fileStream = new FileStream(filePath, FileMode.Create);
            await imageStream.CopyToAsync(fileStream);
    
            return filePath;
        }

        public static Stream GetIntersectionImage(string imagePath)
        {
            if (!File.Exists(imagePath))
                throw new FileNotFoundException($"Image not found at {imagePath}");

            return new FileStream(imagePath, FileMode.Open, FileAccess.Read);
        }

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
