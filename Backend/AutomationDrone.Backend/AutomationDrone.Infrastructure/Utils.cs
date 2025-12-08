using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AutomationDrone.Infrastructure
{
    public class Utils
    {
        /* Helper method to get file extension from content type
         * Used in Services/FlightServuce.cs when receiveing images
         * from client
         */
        public static string GetFileExtension(string contentType)
        {
            return contentType switch
            {
                "image/jpeg" => ".jpg",
                "image/png" => ".png",
                "image/webp" => ".webp",
                _ => ".bin"
            };
        }
    }
}
