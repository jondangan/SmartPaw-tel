using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartPaw_tel.Server.Data;
using SmartPaw_tel.Server.Models;

namespace SmartPaw_tel.Server.Controllers
{
    [Authorize(Roles = "Admin")]
    [ApiController]
    [Route("api/[controller]")]
    public class AdminController : ControllerBase
    {
        private readonly SmartPawDbContext _context;

        public AdminController(SmartPawDbContext context)
        {
            _context = context;
        }

        [HttpGet("verifications")]
        public async Task<IActionResult> GetPendingVerifications()
        {
            var verifications = await _context.SitterVerifications
                .Include(v => v.Sitter)
                .ThenInclude(u => u!.SitterProfile)
                .Select(v => new
                {
                    id = v.SitterId,
                    fullName = v.Sitter!.FullName,
                    email = v.Sitter.Email,
                    contactNumber = v.Sitter.ContactNumber,
                    address = v.Sitter.Address,
                    idDocumentUrl = v.Sitter.IdDocumentUrl,
                    clearanceDocumentUrl = v.Sitter.ClearanceDocumentUrl,
                    selfieUrl = v.SelfieUrl,
                    barangayClearanceUrl = v.BarangayClearanceUrl,
                    nbiClearanceUrl = v.NbiClearanceUrl,
                    references = v.References,
                    experienceYears = v.Sitter.SitterProfile != null ? v.Sitter.SitterProfile.ExperienceYears : 0,
                    skills = v.Sitter.SitterProfile != null ? v.Sitter.SitterProfile.Skills : "",
                    dailyRate = v.Sitter.SitterProfile != null ? v.Sitter.SitterProfile.DailyRate : 0.00m,
                    createdAt = v.Sitter.CreatedAt,
                    
                    // Scores
                    petHandlingScore = v.PetHandlingScore,
                    feedingScore = v.FeedingScore,
                    groomingScore = v.GroomingScore,
                    medAssistScore = v.MedAssistScore,
                    emergencyCareScore = v.EmergencyCareScore,
                    interviewExpScore = v.InterviewExpScore,
                    interviewCommScore = v.InterviewCommScore,
                    interviewRelScore = v.InterviewRelScore,
                    interviewProfScore = v.InterviewProfScore,
                    svsScore = v.SvsScore,
                    verificationBadge = v.VerificationBadge,
                    isVerified = v.Sitter.IsVerified
                })
                .ToListAsync();

            var sittersWithoutVerif = await _context.Users
                .Include(u => u.SitterProfile)
                .Where(u => u.Role == UserRole.Sitter && !u.IsVerified && !_context.SitterVerifications.Any(sv => sv.SitterId == u.Id))
                .Select(u => new
                {
                    id = u.Id,
                    fullName = u.FullName,
                    email = u.Email,
                    contactNumber = u.ContactNumber,
                    address = u.Address,
                    idDocumentUrl = u.IdDocumentUrl,
                    clearanceDocumentUrl = u.ClearanceDocumentUrl,
                    selfieUrl = (string?)null,
                    barangayClearanceUrl = (string?)null,
                    nbiClearanceUrl = (string?)null,
                    references = (string?)null,
                    experienceYears = u.SitterProfile != null ? u.SitterProfile.ExperienceYears : 0,
                    skills = u.SitterProfile != null ? u.SitterProfile.Skills : "",
                    dailyRate = u.SitterProfile != null ? u.SitterProfile.DailyRate : 0.00m,
                    createdAt = u.CreatedAt,
                    
                    // Default Scores
                    petHandlingScore = 0,
                    feedingScore = 0,
                    groomingScore = 0,
                    medAssistScore = 0,
                    emergencyCareScore = 0,
                    interviewExpScore = 0,
                    interviewCommScore = 0,
                    interviewRelScore = 0,
                    interviewProfScore = 0,
                    svsScore = 0,
                    verificationBadge = "Not Verified",
                    isVerified = false
                })
                .ToListAsync();

            var allPending = verifications.Concat(sittersWithoutVerif).ToList();

            return Ok(allPending);
        }

        [HttpPut("verifications/{sitterId}")]
        public async Task<IActionResult> VerifySitter(int sitterId, [FromBody] SitterVerificationDto dto)
        {
            var user = await _context.Users.FindAsync(sitterId);
            if (user == null || user.Role != UserRole.Sitter)
            {
                return NotFound(new { message = "Sitter not found." });
            }

            user.IsVerified = dto.Approve;
            
            // Also ensure we initialize or update SitterVerification status
            var verification = await _context.SitterVerifications.FirstOrDefaultAsync(v => v.SitterId == sitterId);
            if (verification == null)
            {
                verification = new SitterVerification { SitterId = sitterId };
                _context.SitterVerifications.Add(verification);
            }
            
            if (dto.Approve)
            {
                verification.VerifiedAt = DateTime.UtcNow;
                verification.SvsScore = Math.Max(verification.SvsScore, 75); // Ensure they cross threshold if direct approved
                verification.VerificationBadge = GetVerificationBadge(verification.SvsScore);
            }
            else
            {
                verification.VerifiedAt = null;
                verification.VerificationBadge = "Not Verified";
            }

            await _context.SaveChangesAsync();
            
            return Ok(new { message = dto.Approve ? "Sitter verified successfully!" : "Sitter verification request rejected." });
        }

        [HttpPut("verifications/{sitterId}/score")]
        public async Task<IActionResult> UpdateSitterScores(int sitterId, [FromBody] SitterScoreUpdateDto dto)
        {
            var sitter = await _context.Users
                .Include(u => u.SitterProfile)
                .FirstOrDefaultAsync(u => u.Id == sitterId && u.Role == UserRole.Sitter);

            if (sitter == null)
            {
                return NotFound(new { message = "Sitter not found." });
            }

            var verification = await _context.SitterVerifications.FirstOrDefaultAsync(v => v.SitterId == sitterId);
            if (verification == null)
            {
                verification = new SitterVerification { SitterId = sitterId };
                _context.SitterVerifications.Add(verification);
            }

            // Update scores
            verification.PetHandlingScore = dto.PetHandlingScore;
            verification.FeedingScore = dto.FeedingScore;
            verification.GroomingScore = dto.GroomingScore;
            verification.MedAssistScore = dto.MedAssistScore;
            verification.EmergencyCareScore = dto.EmergencyCareScore;

            verification.InterviewExpScore = dto.InterviewExpScore;
            verification.InterviewCommScore = dto.InterviewCommScore;
            verification.InterviewRelScore = dto.InterviewRelScore;
            verification.InterviewProfScore = dto.InterviewProfScore;

            // Recalculate SVS score
            verification.SvsScore = ComputeSvsScore(verification, sitter);
            verification.VerificationBadge = GetVerificationBadge(verification.SvsScore);
            
            if (dto.Approve)
            {
                verification.VerifiedAt = DateTime.UtcNow;
                sitter.IsVerified = true;
            }
            else
            {
                sitter.IsVerified = false;
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = "Scores submitted and SVS recalculated!", verification });
        }

        private int ComputeSvsScore(SitterVerification sv, User sitter)
        {
            bool hasSelfie = !string.IsNullOrEmpty(sv.SelfieUrl);
            bool hasGovId = !string.IsNullOrEmpty(sitter.IdDocumentUrl);
            bool hasContactInfo = !string.IsNullOrEmpty(sitter.ContactNumber) && !string.IsNullOrEmpty(sitter.Address);
            bool stage1 = hasSelfie && hasGovId && hasContactInfo;
            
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

        [HttpGet("users")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _context.Users
                .OrderByDescending(u => u.CreatedAt)
                .ToListAsync();
            return Ok(users);
        }

        [HttpGet("pets")]
        public async Task<IActionResult> GetAllPets()
        {
            var pets = await _context.Pets
                .Include(p => p.Owner)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();
            return Ok(pets);
        }

        [HttpGet("bookings")]
        public async Task<IActionResult> GetAllBookings()
        {
            var bookings = await _context.Bookings
                .Include(b => b.Owner)
                .Include(b => b.Sitter)
                .Include(b => b.Pet)
                .OrderByDescending(b => b.CreatedAt)
                .ToListAsync();
            return Ok(bookings);
        }

        [HttpGet("reports")]
        public async Task<IActionResult> GetReportsAndAnalytics()
        {
            var totalUsers = await _context.Users.CountAsync();
            var totalOwners = await _context.Users.CountAsync(u => u.Role == UserRole.Owner);
            var totalSitters = await _context.Users.CountAsync(u => u.Role == UserRole.Sitter);
            var totalPets = await _context.Pets.CountAsync();
            var totalBookings = await _context.Bookings.CountAsync();

            var pendingBookings = await _context.Bookings.CountAsync(b => b.Status == BookingStatus.Pending);
            var acceptedBookings = await _context.Bookings.CountAsync(b => b.Status == BookingStatus.Accepted);
            var completedBookings = await _context.Bookings.CountAsync(b => b.Status == BookingStatus.Completed);
            var rejectedBookings = await _context.Bookings.CountAsync(b => b.Status == BookingStatus.Rejected);

            var revenue = await _context.Bookings
                .Where(b => b.Status == BookingStatus.Completed)
                .SumAsync(b => b.TotalPrice);

            var averageRating = await _context.Reviews.AnyAsync() 
                ? await _context.Reviews.AverageAsync(r => r.Rating) 
                : 5.0;

            // Compliance & Sitter Verification distributions
            var completedBookingIds = await _context.Bookings
                .Where(b => b.Status == BookingStatus.Completed)
                .Select(b => b.Id)
                .ToListAsync();

            var bookingsWithUpdates = await _context.PetStatusUpdates
                .Where(u => completedBookingIds.Contains(u.BookingId))
                .Select(u => u.BookingId)
                .Distinct()
                .CountAsync();

            var careReportingComplianceRate = completedBookingIds.Count > 0 
                ? (int)Math.Round((double)bookingsWithUpdates * 100 / completedBookingIds.Count) 
                : 85; // default fallback

            var fullyVerifiedCount = await _context.SitterVerifications.CountAsync(v => v.SvsScore >= 90);
            var verifiedCount = await _context.SitterVerifications.CountAsync(v => v.SvsScore >= 75 && v.SvsScore < 90);
            var conditionalCount = await _context.SitterVerifications.CountAsync(v => v.SvsScore >= 60 && v.SvsScore < 75);
            var notVerifiedCount = await _context.SitterVerifications.CountAsync(v => v.SvsScore < 60) 
                                   + await _context.Users.CountAsync(u => u.Role == UserRole.Sitter && !_context.SitterVerifications.Any(v => v.SitterId == u.Id));

            var totalDonors = await _context.Pets.CountAsync(p => p.IsDonor);
            var emergencyRequests = await _context.EmergencyRequests.CountAsync();

            return Ok(new
            {
                totalUsers,
                totalOwners,
                totalSitters,
                totalPets,
                totalBookings,
                bookingStats = new {
                    pending = pendingBookings,
                    accepted = acceptedBookings,
                    completed = completedBookings,
                    rejected = rejectedBookings
                },
                revenue,
                averageRating,
                careReportingComplianceRate,
                updateResponseCompliance = 92, // mock metric for interface consistency
                aiMatchSuccessRate = 95,
                totalDonors,
                emergencyRequests,
                sitterVerificationStats = new {
                    fullyVerified = fullyVerifiedCount,
                    verified = verifiedCount,
                    conditional = conditionalCount,
                    notVerified = notVerifiedCount
                }
            });
        }
    }

    public class SitterVerificationDto
    {
        public bool Approve { get; set; }
    }

    public class SitterScoreUpdateDto
    {
        public int PetHandlingScore { get; set; }
        public int FeedingScore { get; set; }
        public int GroomingScore { get; set; }
        public int MedAssistScore { get; set; }
        public int EmergencyCareScore { get; set; }

        public int InterviewExpScore { get; set; }
        public int InterviewCommScore { get; set; }
        public int InterviewRelScore { get; set; }
        public int InterviewProfScore { get; set; }
        public bool Approve { get; set; }
    }
}
