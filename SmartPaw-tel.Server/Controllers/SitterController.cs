using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartPaw_tel.Server.Data;
using SmartPaw_tel.Server.Models;
using System;
using System.IO;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace SmartPaw_tel.Server.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class SitterController : ControllerBase
    {
        private readonly SmartPawDbContext _context;

        public SitterController(SmartPawDbContext context)
        {
            _context = context;
        }

        private int GetUserId()
        {
            return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        }

        [HttpGet("profile")]
        public async Task<IActionResult> GetProfile()
        {
            var userId = GetUserId();
            var sitter = await _context.Users
                .Include(u => u.SitterProfile)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (sitter == null || sitter.Role != UserRole.Sitter)
            {
                return BadRequest(new { message = "Sitter profile not found." });
            }

            return Ok(new
            {
                fullName = sitter.FullName,
                email = sitter.Email,
                contactNumber = sitter.ContactNumber,
                address = sitter.Address,
                isVerified = sitter.IsVerified,
                idDocumentUrl = sitter.IdDocumentUrl,
                clearanceDocumentUrl = sitter.ClearanceDocumentUrl,
                experienceYears = sitter.SitterProfile?.ExperienceYears ?? 0,
                skills = sitter.SitterProfile?.Skills ?? string.Empty,
                dailyRate = sitter.SitterProfile?.DailyRate ?? 0.00m,
                availabilitySchedule = sitter.SitterProfile?.AvailabilitySchedule ?? "[]"
            });
        }

        [HttpPut("profile")]
        public async Task<IActionResult> UpdateProfile([FromBody] SitterProfileUpdateDto dto)
        {
            var userId = GetUserId();
            var sitter = await _context.Users
                .Include(u => u.SitterProfile)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (sitter == null || sitter.Role != UserRole.Sitter || sitter.SitterProfile == null)
            {
                return BadRequest(new { message = "Sitter profile not found." });
            }

            // Update user details
            sitter.FullName = dto.FullName;
            sitter.ContactNumber = dto.ContactNumber;
            sitter.Address = dto.Address;

            // Update profile details
            sitter.SitterProfile.ExperienceYears = dto.ExperienceYears;
            sitter.SitterProfile.Skills = dto.Skills;
            sitter.SitterProfile.DailyRate = dto.DailyRate;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Profile updated successfully!" });
        }

        [HttpGet("availability")]
        public async Task<IActionResult> GetAvailability()
        {
            var userId = GetUserId();
            var profile = await _context.SitterProfiles
                .FirstOrDefaultAsync(p => p.SitterId == userId);

            if (profile == null)
            {
                return BadRequest(new { message = "Sitter profile not found." });
            }

            return Ok(new { availabilitySchedule = profile.AvailabilitySchedule });
        }

        [HttpPut("availability")]
        public async Task<IActionResult> UpdateAvailability([FromBody] SitterAvailabilityUpdateDto dto)
        {
            var userId = GetUserId();
            var profile = await _context.SitterProfiles
                .FirstOrDefaultAsync(p => p.SitterId == userId);

            if (profile == null)
            {
                return BadRequest(new { message = "Sitter profile not found." });
            }

            profile.AvailabilitySchedule = dto.AvailabilitySchedule;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Availability schedule updated successfully!" });
        }

        [HttpGet("search")]
        public async Task<IActionResult> SearchSitters([FromQuery] double? lat, [FromQuery] double? lng, [FromQuery] double? radiusKm)
        {
            // Only verified sitters should be searchable
            var sittersQuery = await _context.Users
                .Include(u => u.SitterProfile)
                .Where(u => u.Role == UserRole.Sitter && u.IsVerified)
                .Select(u => new
                {
                    id = u.Id,
                    fullName = u.FullName,
                    email = u.Email,
                    contactNumber = u.ContactNumber,
                    address = u.Address,
                    latitude = u.Latitude,
                    longitude = u.Longitude,
                    experienceYears = u.SitterProfile!.ExperienceYears,
                    skills = u.SitterProfile.Skills,
                    dailyRate = u.SitterProfile.DailyRate,
                    availabilitySchedule = u.SitterProfile.AvailabilitySchedule,
                    svsScore = _context.SitterVerifications.Where(v => v.SitterId == u.Id).Select(v => (int?)v.SvsScore).FirstOrDefault() ?? 0,
                    verificationBadge = _context.SitterVerifications.Where(v => v.SitterId == u.Id).Select(v => v.VerificationBadge).FirstOrDefault() ?? "Not Verified"
                })
                .ToListAsync();

            // Perform in-memory Haversine filtering if coordinates are provided
            if (lat.HasValue && lng.HasValue && radiusKm.HasValue)
            {
                var filtered = sittersQuery.Where(s =>
                {
                    if (s.latitude == 0 && s.longitude == 0) return false;
                    var distance = CalculateDistance(lat.Value, lng.Value, s.latitude, s.longitude);
                    return distance <= radiusKm.Value;
                }).Select(s => new {
                    s.id, s.fullName, s.email, s.contactNumber, s.address,
                    s.latitude, s.longitude, s.experienceYears, s.skills,
                    s.dailyRate, s.availabilitySchedule, s.svsScore, s.verificationBadge,
                    distanceKm = Math.Round(CalculateDistance(lat.Value, lng.Value, s.latitude, s.longitude), 2)
                }).OrderBy(s => s.distanceKm).ToList();
                
                return Ok(filtered);
            }

            return Ok(sittersQuery);
        }

        private double CalculateDistance(double lat1, double lon1, double lat2, double lon2)
        {
            var R = 6371; // Radius of the earth in km
            var dLat = Deg2Rad(lat2 - lat1);
            var dLon = Deg2Rad(lon2 - lon1);
            var a =
                Math.Sin(dLat / 2) * Math.Sin(dLat / 2) +
                Math.Cos(Deg2Rad(lat1)) * Math.Cos(Deg2Rad(lat2)) *
                Math.Sin(dLon / 2) * Math.Sin(dLon / 2);
            var c = 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));
            var d = R * c; // Distance in km
            return d;
        }

        private double Deg2Rad(double deg)
        {
            return deg * (Math.PI / 180);
        }

        [HttpGet("verification")]
        public async Task<IActionResult> GetVerificationStatus()
        {
            var userId = GetUserId();
            var verification = await _context.SitterVerifications
                .FirstOrDefaultAsync(v => v.SitterId == userId);

            if (verification == null)
            {
                verification = new SitterVerification { SitterId = userId };
                _context.SitterVerifications.Add(verification);
                await _context.SaveChangesAsync();
            }

            return Ok(verification);
        }

        [HttpPut("verification/documents")]
        public async Task<IActionResult> SubmitVerificationDocuments([FromForm] SitterVerificationSubmitDto dto)
        {
            var userId = GetUserId();
            var sitter = await _context.Users
                .Include(u => u.SitterProfile)
                .FirstOrDefaultAsync(u => u.Id == userId && u.Role == UserRole.Sitter);

            if (sitter == null)
            {
                return BadRequest(new { message = "Sitter profile not found." });
            }

            var verification = await _context.SitterVerifications.FirstOrDefaultAsync(v => v.SitterId == userId);
            if (verification == null)
            {
                verification = new SitterVerification { SitterId = userId };
                _context.SitterVerifications.Add(verification);
            }

            var uploadDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
            if (!Directory.Exists(uploadDir))
            {
                Directory.CreateDirectory(uploadDir);
            }

            if (dto.SelfiePhoto != null && dto.SelfiePhoto.Length > 0)
            {
                var fileName = Guid.NewGuid().ToString() + "_" + Path.GetFileName(dto.SelfiePhoto.FileName);
                var filePath = Path.Combine(uploadDir, fileName);
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await dto.SelfiePhoto.CopyToAsync(stream);
                }
                verification.SelfieUrl = "/uploads/" + fileName;
            }

            if (dto.BarangayClearance != null && dto.BarangayClearance.Length > 0)
            {
                var fileName = Guid.NewGuid().ToString() + "_" + Path.GetFileName(dto.BarangayClearance.FileName);
                var filePath = Path.Combine(uploadDir, fileName);
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await dto.BarangayClearance.CopyToAsync(stream);
                }
                verification.BarangayClearanceUrl = "/uploads/" + fileName;
            }

            if (dto.NbiClearance != null && dto.NbiClearance.Length > 0)
            {
                var fileName = Guid.NewGuid().ToString() + "_" + Path.GetFileName(dto.NbiClearance.FileName);
                var filePath = Path.Combine(uploadDir, fileName);
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await dto.NbiClearance.CopyToAsync(stream);
                }
                verification.NbiClearanceUrl = "/uploads/" + fileName;
            }

            if (!string.IsNullOrEmpty(dto.References))
            {
                verification.References = dto.References;
            }

            // Recalculate SVS score
            verification.SvsScore = ComputeSvsScore(verification, sitter);
            verification.VerificationBadge = GetVerificationBadge(verification.SvsScore);

            // Sync verification status on Sitter profile if SVS >= 75
            sitter.IsVerified = verification.SvsScore >= 75;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Verification documents uploaded successfully!", verification });
        }

        [HttpPost("updates")]
        public async Task<IActionResult> SubmitStatusUpdate([FromForm] SitterStatusUpdateSubmitDto dto)
        {
            var userId = GetUserId();
            var booking = await _context.Bookings.FindAsync(dto.BookingId);

            if (booking == null)
            {
                return NotFound(new { message = "Booking not found." });
            }

            if (booking.SitterId != userId)
            {
                return Unauthorized(new { message = "You are not authorized to submit updates for this booking." });
            }

            string? photoUrl = null;
            string? videoUrl = null;

            var uploadDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
            if (!Directory.Exists(uploadDir))
            {
                Directory.CreateDirectory(uploadDir);
            }

            if (dto.Photo != null && dto.Photo.Length > 0)
            {
                var fileName = Guid.NewGuid().ToString() + "_" + Path.GetFileName(dto.Photo.FileName);
                var filePath = Path.Combine(uploadDir, fileName);
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await dto.Photo.CopyToAsync(stream);
                }
                photoUrl = "/uploads/" + fileName;
            }

            if (dto.Video != null && dto.Video.Length > 0)
            {
                var fileName = Guid.NewGuid().ToString() + "_" + Path.GetFileName(dto.Video.FileName);
                var filePath = Path.Combine(uploadDir, fileName);
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await dto.Video.CopyToAsync(stream);
                }
                videoUrl = "/uploads/" + fileName;
            }

            var update = new PetStatusUpdate
            {
                BookingId = dto.BookingId,
                SitterId = userId,
                OwnerId = booking.OwnerId,
                Timestamp = DateTime.UtcNow,
                PhotoUrl = photoUrl,
                VideoUrl = videoUrl,
                FeedingNotes = dto.FeedingNotes ?? string.Empty,
                MedicationLogs = dto.MedicationLogs ?? string.Empty,
                Appetite = dto.Appetite ?? "Normal",
                ActivityLevel = dto.ActivityLevel ?? "Active",
                Mood = dto.Mood ?? "Happy",
                MedicationStatus = dto.MedicationStatus ?? "None",
                HealthObservation = dto.HealthObservation ?? "Healthy",
                Notes = dto.Notes ?? string.Empty,
                IsReviewed = false
            };

            _context.PetStatusUpdates.Add(update);
            await _context.SaveChangesAsync();

            return Ok(update);
        }

        private int ComputeSvsScore(SitterVerification sv, User sitter)
        {
            // Stage 1 Complied (Selfie, GovId, address, contact)
            bool hasSelfie = !string.IsNullOrEmpty(sv.SelfieUrl);
            bool hasGovId = !string.IsNullOrEmpty(sitter.IdDocumentUrl);
            bool hasContactInfo = !string.IsNullOrEmpty(sitter.ContactNumber) && !string.IsNullOrEmpty(sitter.Address);
            bool stage1 = hasSelfie && hasGovId && hasContactInfo;
            
            // Stage 2 Complied (Barangay, Police, NBI clearances, references)
            bool stage2 = !string.IsNullOrEmpty(sv.BarangayClearanceUrl) && 
                          !string.IsNullOrEmpty(sitter.ClearanceDocumentUrl) && 
                          !string.IsNullOrEmpty(sv.NbiClearanceUrl) &&
                          !string.IsNullOrEmpty(sv.References);

            int score = 0;
            if (stage1) score += 20;
            if (stage2) score += 20;

            // Stage 3: Competency (30% weight)
            double compAvg = (sv.PetHandlingScore + sv.FeedingScore + sv.GroomingScore + sv.MedAssistScore + sv.EmergencyCareScore) / 5.0;
            score += (int)Math.Round(compAvg * 0.30);

            // Stage 4: Interview (30% weight)
            double intAvg = (sv.InterviewExpScore + sv.InterviewCommScore + sv.InterviewRelScore + sv.InterviewProfScore) / 4.0;
            score += (int)Math.Round(intAvg * 0.30);

            return score;
        }

        private string GetVerificationBadge(int svs)
        {
            if (svs >= 90) return "Fully Verified Professional Sitter";
            if (svs >= 75) return "Verified Sitter";
            if (svs >= 60) return "Conditional Verification";
            return "Not Verified";
        }
    }

    public class SitterVerificationSubmitDto
    {
        public IFormFile? SelfiePhoto { get; set; }
        public IFormFile? BarangayClearance { get; set; }
        public IFormFile? NbiClearance { get; set; }
        public string? References { get; set; }
    }

    public class SitterStatusUpdateSubmitDto
    {
        public int BookingId { get; set; }
        public IFormFile? Photo { get; set; }
        public IFormFile? Video { get; set; }
        public string? FeedingNotes { get; set; }
        public string? MedicationLogs { get; set; }
        public string? Appetite { get; set; }
        public string? ActivityLevel { get; set; }
        public string? Mood { get; set; }
        public string? MedicationStatus { get; set; }
        public string? HealthObservation { get; set; }
        public string? Notes { get; set; }
    }

    public class SitterProfileUpdateDto
    {
        public string FullName { get; set; } = string.Empty;
        public string ContactNumber { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public int ExperienceYears { get; set; }
        public string Skills { get; set; } = string.Empty;
        public decimal DailyRate { get; set; }
    }

    public class SitterAvailabilityUpdateDto
    {
        public string AvailabilitySchedule { get; set; } = "[]";
    }
}
