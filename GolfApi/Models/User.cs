using System.ComponentModel.DataAnnotations;

namespace GolfApi.Models
{
    public class User
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string Username { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string PasswordHash { get; set; } = string.Empty;

        public string Role { get; set; } = "Player";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [Range(0, 18)]
        public int Handicap { get; set; } = 0;

        public ICollection<Scorecard>? Scorecards { get; set; }
    }
}
