using GolfApi.Data;
using GolfApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GolfApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CourseController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CourseController(AppDbContext context)
        {
            _context = context;
        }

     
        [HttpGet]
        public async Task<IActionResult> GetCourses()
        {
            var list = await _context.Courses
                .Include(c => c.TeeBoxes)
                .ToListAsync();

            return Ok(list);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetCourse(int id)
        {
            var course = await _context.Courses
                .Include(c => c.TeeBoxes)
                .FirstOrDefaultAsync(c => c.CourseId == id);

            if (course == null)
                return NotFound();

            return Ok(course);
        }

        

        // ============================
        // GET TEEBOX HOLES
        // ============================
        [HttpGet("teebox/{teeBoxId}")]
        public async Task<IActionResult> GetTeeBoxDetails(int teeBoxId)
        {
            var teeBox = await _context.TeeBoxes
                .Include(t => t.Holes)
                .FirstOrDefaultAsync(t => t.TeeBoxId == teeBoxId);

            return Ok(teeBox);
        }
    }
}
