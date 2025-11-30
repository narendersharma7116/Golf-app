using GolfApi.Models;

public class Scorecard
{
    public int ScorecardId { get; set; }

    public int UserId { get; set; }
    public User User { get; set; }

    public int CourseId { get; set; }
    public Course Course { get; set; }

    public int TeeBoxId { get; set; }
    public TeeBox TeeBox { get; set; }

    public int HoleId { get; set; }
    public Hole Hole { get; set; }

    public int? Score { get; set; }
    public int? NetScore { get; set; }

    public DateTime DatePlayed { get; set; } = DateTime.UtcNow;
}
