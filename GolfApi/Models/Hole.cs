using System.Text.Json.Serialization;

namespace GolfApi.Models
{
    public class Hole
    {
        public int HoleId { get; set; }
        public int TeeBoxId { get; set; }

        public int HoleNumber { get; set; } // 1–18
        public int Par { get; set; }
        public int Handicap { get; set; }
        public int Yardage { get; set; }

        // ⛔ Prevent Circular JSON (TeeBox -> Holes -> TeeBox ...)
        [JsonIgnore]
        public TeeBox TeeBox { get; set; }
    }
}
