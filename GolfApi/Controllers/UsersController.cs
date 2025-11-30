using GolfApi.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GolfApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UserController : ControllerBase
    {
        private readonly AppDbContext _context;

        public UserController(AppDbContext context)
        {
            _context = context;
        }

        // ✅ Fetch only Players (exclude Admins)
        [HttpGet("list")]
        public async Task<IActionResult> GetAllPlayers()
        {
            var users = await _context.Users
                .Where(u => u.Role == "Player")
                .Select(u => new
                {
                    u.Id,
                    u.Username,
                    u.Email,
                    u.Role
                })
                .ToListAsync();

            return Ok(users);
        }

        // ✅ Optionally fetch a single player by ID
        [HttpGet("{id}")]
        public async Task<IActionResult> GetUserById(int id)
        {
            var user = await _context.Users
                .Where(u => u.Id == id && u.Role == "Player")
                .Select(u => new
                {
                    u.Id,
                    u.Username,
                    u.Email,
                    u.Role
                })
                .FirstOrDefaultAsync();

            if (user == null)
                return NotFound("Player not found");

            return Ok(user);
        }

        // ✅ Total players count
        [HttpGet("count")]
        public async Task<IActionResult> GetPlayerCount()
        {
            int count = await _context.Users.CountAsync(u => u.Role == "Player");
            return Ok(new { totalPlayers = count });
        }

        [HttpGet("leaderboard")]
        public async Task<IActionResult> GetLeaderboard()
        {
            var leaderboard = await _context.Users
                .Where(u => u.Role == "Player")
                .OrderBy(u => u.Handicap)
                .Take(10) // Top 10 players
                .Select(u => new
                {
                    u.Id,
                    u.Username,
                    u.Handicap
                })
                .ToListAsync();

            return Ok(leaderboard);
        }

    }
}