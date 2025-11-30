using GolfApi.Data;
using GolfApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using GolfApi.Dtos;

namespace GolfApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CourseAdminController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CourseAdminController(AppDbContext context)
        {
            _context = context;
        }

        // CREATE COURSE
        [HttpPost]
        public async Task<IActionResult> CreateCourse(Course course)
        {
            _context.Courses.Add(course);
            await _context.SaveChangesAsync();
            return Ok(course);
        }

        // UPDATE COURSE
        [HttpPut("{courseId}")]
        public async Task<IActionResult> UpdateCourse(int courseId, Course updated)
        {
            var course = await _context.Courses.FindAsync(courseId);
            if (course == null) return NotFound();

            course.Name = updated.Name;
            course.Location = updated.Location;
            course.IsPremium = updated.IsPremium;

            await _context.SaveChangesAsync();
            return Ok(course);
        }

        // DELETE COURSE
        [HttpDelete("{courseId}")]
        public async Task<IActionResult> DeleteCourse(int courseId)
        {
            var course = await _context.Courses
                .Include(c => c.TeeBoxes)
                .ThenInclude(t => t.Holes)
                .FirstOrDefaultAsync(c => c.CourseId == courseId);

            if (course == null) return NotFound();

            foreach (var t in course.TeeBoxes)
                _context.Holes.RemoveRange(t.Holes);

            _context.TeeBoxes.RemoveRange(course.TeeBoxes);
            _context.Courses.Remove(course);

            await _context.SaveChangesAsync();
            return Ok(new { message = "Course deleted" });
        }

        // CREATE TEE BOX + auto create 18 holes
        [HttpPost("{courseId}/teebox")]
        public async Task<IActionResult> CreateTeeBox(int courseId, TeeBoxDto dto)
        {
            var course = await _context.Courses.FindAsync(courseId);
            if (course == null)
                return NotFound("Course not found");

            var teeBox = new TeeBox
            {
                CourseId = courseId,
                Name = dto.Name,
                Color = dto.Color,
                Rating = dto.Rating,
                Slope = dto.Slope
            };

            _context.TeeBoxes.Add(teeBox);
            await _context.SaveChangesAsync();

            // Auto-create 18 holes
            for (int i = 1; i <= 18; i++)
            {
                _context.Holes.Add(new Hole
                {
                    TeeBoxId = teeBox.TeeBoxId,
                    HoleNumber = i,
                    Par = 4,
                    Handicap = i,
                    Yardage = 0
                });
            }

            await _context.SaveChangesAsync();
            return Ok(teeBox);
        }

        // UPDATE TEE BOX
        [HttpPut("teebox/{teeBoxId}")]
        public async Task<IActionResult> UpdateTeeBox(int teeBoxId, TeeBox updated)
        {
            var teeBox = await _context.TeeBoxes.FindAsync(teeBoxId);
            if (teeBox == null) return NotFound();

            teeBox.Name = updated.Name;
            teeBox.Color = updated.Color;
            teeBox.Rating = updated.Rating;
            teeBox.Slope = updated.Slope;

            await _context.SaveChangesAsync();
            return Ok(teeBox);
        }

        // DELETE TEE BOX
        [HttpDelete("teebox/{teeBoxId}")]
        public async Task<IActionResult> DeleteTeeBox(int teeBoxId)
        {
            var teeBox = await _context.TeeBoxes
                .Include(t => t.Holes)
                .FirstOrDefaultAsync(t => t.TeeBoxId == teeBoxId);

            if (teeBox == null) return NotFound();

            _context.Holes.RemoveRange(teeBox.Holes);
            _context.TeeBoxes.Remove(teeBox);

            await _context.SaveChangesAsync();
            return Ok(new { message = "Tee box deleted" });
        }

        [HttpPut("hole/{holeId}")]
        public async Task<IActionResult> UpdateHole(int holeId, [FromBody] UpdateHoleDto updated)
        {
            var hole = await _context.Holes.FindAsync(holeId);
            if (hole == null) return NotFound();

            hole.Par = updated.Par;
            hole.Handicap = updated.Handicap;
            hole.Yardage = updated.Yardage;

            await _context.SaveChangesAsync();
            return Ok(hole);
        }

        // DELETE HOLE
        [HttpDelete("hole/{holeId}")]
        public async Task<IActionResult> DeleteHole(int holeId)
        {
            var hole = await _context.Holes.FindAsync(holeId);
            if (hole == null) return NotFound();

            _context.Holes.Remove(hole);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Hole deleted" });
        }

        [HttpGet("/api/holes/teebox/{teeBoxId}")]
        public async Task<IActionResult> GetHolesByTeeBox(int teeBoxId)
        {
            var holes = await _context.Holes
                .Where(h => h.TeeBoxId == teeBoxId)
                .OrderBy(h => h.HoleNumber)
                .ToListAsync();

            return Ok(holes);
        }


        [HttpPut("/api/course/teebox/{teeBoxId}/holes")]
        public async Task<IActionResult> BulkUpdateHoles(int teeBoxId, List<Hole> holes)
        {
            var existing = await _context.Holes
                .Where(h => h.TeeBoxId == teeBoxId)
                .ToListAsync();

            if (existing.Count == 0)
                return NotFound("No holes found");

            foreach (var hole in holes)
            {
                var h = existing.FirstOrDefault(x => x.HoleId == hole.HoleId);
                if (h != null)
                {
                    h.HoleNumber = hole.HoleNumber;
                    h.Par = hole.Par;
                    h.Handicap = hole.Handicap;
                    h.Yardage = hole.Yardage;
                }
            }

            await _context.SaveChangesAsync();

            return Ok("Updated");
        }

    }
}
