using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartPaw_tel.Server.Data;
using SmartPaw_tel.Server.Models;
using System.Security.Claims;

namespace SmartPaw_tel.Server.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class BookingController : ControllerBase
    {
        private readonly SmartPawDbContext _context;

        public BookingController(SmartPawDbContext context)
        {
            _context = context;
        }

        private int GetUserId()
        {
            return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        }

        private string GetUserRole()
        {
            return User.FindFirst(ClaimTypes.Role)?.Value ?? string.Empty;
        }

        [HttpGet]
        public async Task<IActionResult> GetBookings()
        {
            var userId = GetUserId();
            var role = GetUserRole();

            IQueryable<Booking> query = _context.Bookings
                .Include(b => b.Owner)
                .Include(b => b.Sitter)
                .Include(b => b.Pet);

            if (role == UserRole.Owner.ToString())
            {
                query = query.Where(b => b.OwnerId == userId);
            }
            else if (role == UserRole.Sitter.ToString())
            {
                query = query.Where(b => b.SitterId == userId);
            }

            var bookings = await query
                .OrderByDescending(b => b.CreatedAt)
                .Select(b => new
                {
                    id = b.Id,
                    ownerId = b.OwnerId,
                    ownerName = b.Owner!.FullName,
                    sitterId = b.SitterId,
                    sitterName = b.Sitter!.FullName,
                    petId = b.PetId,
                    petName = b.Pet!.Name,
                    petSpecies = b.Pet.Species,
                    startDate = b.StartDate,
                    endDate = b.EndDate,
                    status = b.Status.ToString(),
                    totalPrice = b.TotalPrice,
                    createdAt = b.CreatedAt,
                    review = _context.Reviews.FirstOrDefault(r => r.BookingId == b.Id)
                })
                .ToListAsync();

            return Ok(bookings);
        }

        [HttpPost]
        public async Task<IActionResult> CreateBooking([FromBody] BookingCreateDto dto)
        {
            var userId = GetUserId();
            var pet = await _context.Pets.FindAsync(dto.PetId);
            if (pet == null || pet.OwnerId != userId)
            {
                return BadRequest(new { message = "Invalid pet selected." });
            }

            var sitter = await _context.Users
                .Include(u => u.SitterProfile)
                .FirstOrDefaultAsync(u => u.Id == dto.SitterId && u.Role == UserRole.Sitter);

            if (sitter == null || sitter.SitterProfile == null)
            {
                return BadRequest(new { message = "Invalid sitter selected." });
            }

            // Calculate total price
            var days = (dto.EndDate.Date - dto.StartDate.Date).Days;
            if (days <= 0) days = 1; // Minimum 1 day
            var totalPrice = sitter.SitterProfile.DailyRate * days;

            var booking = new Booking
            {
                OwnerId = userId,
                SitterId = dto.SitterId,
                PetId = dto.PetId,
                StartDate = dto.StartDate,
                EndDate = dto.EndDate,
                Status = BookingStatus.Pending,
                TotalPrice = totalPrice
            };

            _context.Bookings.Add(booking);
            await _context.SaveChangesAsync();

            return Ok(booking);
        }

        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateBookingStatus(int id, [FromBody] BookingStatusUpdateDto dto)
        {
            var userId = GetUserId();
            var role = GetUserRole();
            var booking = await _context.Bookings.FindAsync(id);

            if (booking == null) return NotFound(new { message = "Booking not found." });

            if (role == UserRole.Sitter.ToString() && booking.SitterId != userId)
            {
                return Unauthorized(new { message = "You are not authorized to update this booking." });
            }

            if (role == UserRole.Admin.ToString() == false && role == UserRole.Sitter.ToString() == false)
            {
                return Unauthorized(new { message = "Invalid permissions." });
            }

            if (!Enum.TryParse<BookingStatus>(dto.Status, true, out var newStatus))
            {
                return BadRequest(new { message = "Invalid status value." });
            }

            booking.Status = newStatus;
            await _context.SaveChangesAsync();

            return Ok(new { message = $"Booking status updated to {newStatus} successfully." });
        }

        [HttpPost("{id}/review")]
        public async Task<IActionResult> AddReview(int id, [FromBody] ReviewDto dto)
        {
            var userId = GetUserId();
            var booking = await _context.Bookings.FindAsync(id);

            if (booking == null || booking.OwnerId != userId)
            {
                return BadRequest(new { message = "Booking not found or you are not authorized to review it." });
            }

            if (booking.Status != BookingStatus.Completed)
            {
                return BadRequest(new { message = "You can only review completed bookings." });
            }

            var existingReview = await _context.Reviews.AnyAsync(r => r.BookingId == id);
            if (existingReview)
            {
                return BadRequest(new { message = "You have already reviewed this booking." });
            }

            var review = new Review
            {
                BookingId = id,
                Rating = dto.Rating,
                Comment = dto.Comment ?? string.Empty
            };

            _context.Reviews.Add(review);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Review submitted successfully!", review });
        }

        [HttpGet("{id}/updates")]
        public async Task<IActionResult> GetBookingUpdates(int id)
        {
            var userId = GetUserId();
            var role = GetUserRole();
            var booking = await _context.Bookings.FindAsync(id);

            if (booking == null) return NotFound(new { message = "Booking not found." });

            // Check permissions
            if (role == UserRole.Owner.ToString() && booking.OwnerId != userId)
            {
                return Unauthorized(new { message = "Unauthorized." });
            }
            if (role == UserRole.Sitter.ToString() && booking.SitterId != userId)
            {
                return Unauthorized(new { message = "Unauthorized." });
            }

            var updates = await _context.PetStatusUpdates
                .Where(u => u.BookingId == id)
                .OrderByDescending(u => u.Timestamp)
                .ToListAsync();

            return Ok(updates);
        }

        [HttpPut("updates/{updateId}/review")]
        public async Task<IActionResult> ReviewBookingUpdate(int updateId)
        {
            var userId = GetUserId();
            var update = await _context.PetStatusUpdates
                .Include(u => u.Booking)
                .FirstOrDefaultAsync(u => u.Id == updateId);

            if (update == null) return NotFound(new { message = "Update not found." });

            if (update.Booking!.OwnerId != userId)
            {
                return Unauthorized(new { message = "Only the pet owner can review safety updates." });
            }

            update.IsReviewed = true;
            update.ReviewedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Safety log marked as reviewed.", update });
        }
    }

    public class BookingCreateDto
    {
        public int SitterId { get; set; }
        public int PetId { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
    }

    public class BookingStatusUpdateDto
    {
        public string Status { get; set; } = string.Empty; // Pending, Accepted, Rejected, Completed
    }

    public class ReviewDto
    {
        public int Rating { get; set; }
        public string? Comment { get; set; }
    }
}
