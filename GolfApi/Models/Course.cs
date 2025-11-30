using GolfApi.Models;

public class Course
{
    public int CourseId { get; set; }
    public string Name { get; set; }
    public string Location { get; set; }
    public bool IsPremium { get; set; } = false;
    public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedDate { get; set; }
    public ICollection<TeeBox> TeeBoxes { get; set; } = new List<TeeBox>();
}
