using System.Text.Json.Serialization;

namespace GolfApi.Models
{
    public class TeeBox
    {
        public int TeeBoxId { get; set; }
        public int CourseId { get; set; }

        public string Name { get; set; }
        public decimal Rating { get; set; }
        public int Slope { get; set; }
        public string Color { get; set; }

        // ⛔ Prevent circular JSON: Course → TeeBoxes → Course → ...
        [JsonIgnore]
        public Course Course { get; set; }

        // Keep Holes visible (these do NOT cause loops)
        public ICollection<Hole> Holes { get; set; } = new List<Hole>();
    }
}
