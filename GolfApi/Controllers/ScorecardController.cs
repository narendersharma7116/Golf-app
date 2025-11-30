using GolfApi.Data;
using GolfApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using GolfApi.Dtos;

namespace GolfApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ScorecardController : ControllerBase
    {
        private readonly AppDbContext _context;
        public ScorecardController(AppDbContext context) => _context = context;

        // POST api/scorecard/save
        [HttpPost("save")]
        public async Task<IActionResult> SaveScores([FromBody] List<PlayerScoreDto> scores)
        {
            if (scores == null || !scores.Any())
                return BadRequest("No score items received.");

            var first = scores.First();
            var user = await _context.Users.FindAsync(first.UserId);
            if (user == null) return NotFound("User not found.");

            // Validate teebox
            var teeBox = await _context.TeeBoxes
                .Include(t => t.Holes)
                .FirstOrDefaultAsync(t => t.TeeBoxId == first.TeeBoxId);

            if (teeBox == null) return NotFound("TeeBox not found.");

            foreach (var s in scores)
            {
                var hole = await _context.Holes.FindAsync(s.HoleId);
                if (hole == null || hole.TeeBoxId != s.TeeBoxId)
                    continue;

                // compute net
                int net = s.Score.HasValue && s.Score.Value > 0
                    ? s.Score.Value - ((hole.Handicap <= user.Handicap) ? 1 : 0)
                    : 0;

                // check if record exists
                var existing = await _context.Scorecards.FirstOrDefaultAsync(x =>
                    x.UserId == s.UserId &&
                    x.HoleId == s.HoleId &&
                    x.TeeBoxId == s.TeeBoxId &&
                    x.CourseId == s.CourseId);

                if (existing == null)
                {
                    var sc = new Scorecard
                    {
                        UserId = s.UserId,
                        CourseId = s.CourseId,       // ADDED
                        TeeBoxId = s.TeeBoxId,
                        HoleId = s.HoleId,
                        Score = s.Score,
                        NetScore = net,
                        DatePlayed = DateTime.UtcNow
                    };
                    _context.Scorecards.Add(sc);
                }
                else
                {
                    existing.CourseId = s.CourseId;  // ADDED
                    existing.Score = s.Score;
                    existing.NetScore = net;
                    existing.DatePlayed = DateTime.UtcNow;
                }
            }

            await _context.SaveChangesAsync();
            return Ok("Player scores saved successfully.");
        }

        // GET api/scorecard/course/{teeBoxId}
        [HttpGet("course/{teeBoxId}")]
        public async Task<IActionResult> GetCourseSetup(int teeBoxId)
        {
            var teeBox = await _context.TeeBoxes
                .Include(t => t.Holes.OrderBy(h => h.HoleNumber))
                .FirstOrDefaultAsync(t => t.TeeBoxId == teeBoxId);

            if (teeBox == null) return NotFound("TeeBox not found.");

            var holes = teeBox.Holes.Select(h => new {
                h.HoleId,
                h.HoleNumber,
                h.Par,
                h.Handicap,
                h.Yardage
            }).OrderBy(h => h.HoleNumber);

            return Ok(holes);
        }


        // GET api/scorecard/{userId}/{teeBoxId}/{courseId}
        [HttpGet("{userId}/{teeBoxId}/{courseId}")]
        public async Task<IActionResult> GetUserScorecard(int userId, int teeBoxId, int courseId)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return NotFound("User not found.");

            var holes = await _context.Holes
                .Where(h => h.TeeBoxId == teeBoxId)
                .OrderBy(h => h.HoleNumber)
                .ToListAsync();

            var userScores = await _context.Scorecards
                .Where(s => s.UserId == userId && s.TeeBoxId == teeBoxId && s.CourseId == courseId)
                .ToListAsync();

            var result = holes.Select(h =>
            {
                var sc = userScores.FirstOrDefault(x => x.HoleId == h.HoleId);

                int score = sc?.Score ?? 0;
                int net = sc?.NetScore ?? (score > 0 ? score - ((h.Handicap <= user.Handicap) ? 1 : 0) : 0);

                return new
                {
                    HoleId = h.HoleId,
                    h.HoleNumber,
                    h.Par,
                    h.Handicap,
                    h.Yardage,
                    Score = sc?.Score,
                    NetScore = net
                };
            }).ToList();

            return Ok(result);
        }


        // GET api/scorecard/leaderboard/{teeBoxId}/{courseId}
        [HttpGet("leaderboard/{teeBoxId}/{courseId}")]
        public async Task<IActionResult> GetLeaderboard(int teeBoxId, int courseId)
        {
            var users = await _context.Users
                .Where(u => u.Role.ToLower() != "admin")
                .ToListAsync();

            var leaderboard = new List<object>();

            foreach (var user in users)
            {
                var scores = await _context.Scorecards
                    .Where(s => s.UserId == user.Id && s.TeeBoxId == teeBoxId && s.CourseId == courseId)
                    .ToListAsync();

                var totalGross = scores.Sum(s => s.Score ?? 0);
                var totalNet = scores.Sum(s => s.NetScore ?? 0);

                leaderboard.Add(new
                {
                    user.Id,
                    user.Username,
                    user.Handicap,
                    TotalGross = totalGross,
                    TotalNet = totalNet
                });
            }

            var sorted = leaderboard.OrderBy(l => ((dynamic)l).TotalNet).ToList();
            return Ok(sorted);
        }

        [HttpGet("stats/{userId}")]
        public async Task<IActionResult> GetUserStats(int userId)
        {
            var scores = await _context.Scorecards
                .Where(s => s.UserId == userId)
                .ToListAsync();

            if (!scores.Any())
            {
                return Ok(new
                {
                    totalRounds = 0,
                    averageScore = 0,
                    bestScore = 0,
                    coursesPlayed = 0
                });
            }

            var groupByRound = scores
                .GroupBy(s => s.DatePlayed.Date)
                .Select(g => g.Sum(x => x.Score ?? 0))
                .ToList();

            var totalRounds = groupByRound.Count;
            var averageScore = groupByRound.Average();
            var bestScore = groupByRound.Min();

            var coursesPlayed = scores
                .Select(s => s.CourseId)
                .Distinct()
                .Count();

            return Ok(new
            {
                totalRounds,
                averageScore,
                bestScore,
                coursesPlayed
            });
        }

        [HttpGet("history/{userId}")]
        public async Task<IActionResult> GetUserHistory(int userId)
        {
            var rounds = await _context.Scorecards
                .Where(s => s.UserId == userId)
                .GroupBy(s => s.DatePlayed.Date)
                .Select(g => new
                {
                    Date = g.Key,
                    CourseId = g.First().CourseId,
                    Score = g.Sum(x => x.Score ?? 0),
                    NetScore = g.Sum(x => x.NetScore ?? 0)
                })
                .OrderByDescending(x => x.Date)
                .ToListAsync();

            var result = new List<object>();

            foreach (var r in rounds)
            {
                var course = await _context.Courses.FindAsync(r.CourseId);

                result.Add(new
                {
                    scorecardId = 0, // not used
                    date = r.Date.ToString("yyyy-MM-dd"),
                    courseName = course?.Name ?? "Unknown Course",
                    score = r.Score,
                    netScore = r.NetScore,
                    par = 72 // you can later calculate real PAR from holes
                });
            }

            return Ok(result);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteScorecardRound(int id)
        {
            var score = await _context.Scorecards.FindAsync(id);
            if (score == null)
                return NotFound("Scorecard not found");

            var date = score.DatePlayed.Date;

            var allScores = await _context.Scorecards
                .Where(s => s.UserId == score.UserId && s.DatePlayed.Date == date)
                .ToListAsync();

            _context.Scorecards.RemoveRange(allScores);
            await _context.SaveChangesAsync();

            return Ok("Scorecard deleted");
        }

    }
}
