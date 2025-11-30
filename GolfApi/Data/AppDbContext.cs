
using GolfApi.Models;
using Microsoft.EntityFrameworkCore;


namespace GolfApi.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<Scorecard> Scorecards { get; set; }
        public DbSet<Course> Courses { get; set; }
        public DbSet<TeeBox> TeeBoxes { get; set; }
        public DbSet<Hole> Holes { get; set; }
    }
}
