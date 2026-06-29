using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using SmartPaw_tel.Server.Data;
using SmartPaw_tel.Server.Helpers;
using SmartPaw_tel.Server.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace SmartPaw_tel.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly SmartPawDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly IWebHostEnvironment _env;

        public AuthController(SmartPawDbContext context, IConfiguration configuration, IWebHostEnvironment env)
        {
            _context = context;
            _configuration = configuration;
            _env = env;
        }

        [HttpPost("register/owner")]
        public async Task<IActionResult> RegisterOwner([FromBody] OwnerRegisterDto dto)
        {
            if (await _context.Users.AnyAsync(u => u.Email == dto.Email))
            {
                return BadRequest(new { message = "Email already registered." });
            }

            var user = new User
            {
                FullName = dto.FullName,
                Email = dto.Email,
                ContactNumber = dto.ContactNumber,
                Address = dto.Address,
                PasswordHash = PasswordHasher.HashPassword(dto.Password),
                Role = UserRole.Owner,
                Latitude = dto.Latitude != 0 ? dto.Latitude : 14.5995, // Default Manila coordinates if not passed
                Longitude = dto.Longitude != 0 ? dto.Longitude : 120.9842
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Owner registered successfully!" });
        }

        [HttpPost("register/sitter")]
        public async Task<IActionResult> RegisterSitter([FromForm] SitterRegisterDto dto)
        {
            if (await _context.Users.AnyAsync(u => u.Email == dto.Email))
            {
                return BadRequest(new { message = "Email already registered." });
            }

            // Save documents
            string? idDocUrl = null;
            string? clearanceDocUrl = null;

            var uploadDir = Path.Combine(_env.ContentRootPath, "wwwroot", "uploads");
            if (!Directory.Exists(uploadDir))
            {
                Directory.CreateDirectory(uploadDir);
            }

            if (dto.IdDocument != null && dto.IdDocument.Length > 0)
            {
                var idFileName = Guid.NewGuid().ToString() + "_" + Path.GetFileName(dto.IdDocument.FileName);
                var idFilePath = Path.Combine(uploadDir, idFileName);
                using (var stream = new FileStream(idFilePath, FileMode.Create))
                {
                    await dto.IdDocument.CopyToAsync(stream);
                }
                idDocUrl = "/uploads/" + idFileName;
            }

            if (dto.ClearanceDocument != null && dto.ClearanceDocument.Length > 0)
            {
                var clearanceFileName = Guid.NewGuid().ToString() + "_" + Path.GetFileName(dto.ClearanceDocument.FileName);
                var clearanceFilePath = Path.Combine(uploadDir, clearanceFileName);
                using (var stream = new FileStream(clearanceFilePath, FileMode.Create))
                {
                    await dto.ClearanceDocument.CopyToAsync(stream);
                }
                clearanceDocUrl = "/uploads/" + clearanceFileName;
            }

            var user = new User
            {
                FullName = dto.FullName,
                Email = dto.Email,
                ContactNumber = dto.ContactNumber,
                Address = dto.Address,
                PasswordHash = PasswordHasher.HashPassword(dto.Password),
                Role = UserRole.Sitter,
                IsVerified = false, // Must be verified by Admin
                IdDocumentUrl = idDocUrl,
                ClearanceDocumentUrl = clearanceDocUrl,
                Latitude = dto.Latitude != 0 ? dto.Latitude : 14.5995 + (new Random().NextDouble() - 0.5) * 0.1, // Offset standard location slightly
                Longitude = dto.Longitude != 0 ? dto.Longitude : 120.9842 + (new Random().NextDouble() - 0.5) * 0.1
            };

            var profile = new SitterProfile
            {
                ExperienceYears = dto.ExperienceYears,
                Skills = dto.Skills ?? string.Empty,
                DailyRate = dto.DailyRate > 0 ? dto.DailyRate : 30.00m,
                AvailabilitySchedule = "[]",
                User = user
            };

            user.SitterProfile = profile;

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Sitter registered successfully! Verification is pending administrator review." });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            var user = await _context.Users
                .Include(u => u.SitterProfile)
                .FirstOrDefaultAsync(u => u.Email == dto.Email);

            if (user == null || !PasswordHasher.VerifyPassword(dto.Password, user.PasswordHash))
            {
                return Unauthorized(new { message = "Invalid email or password." });
            }

            // Generate JWT Token
            var tokenHandler = new JwtSecurityTokenHandler();
            var jwtSettings = _configuration.GetSection("Jwt");
            var key = Encoding.ASCII.GetBytes(jwtSettings["Key"] ?? "superSecretKey_SmartPawTel2026SecureKey!");
            
            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role.ToString()),
                new Claim("FullName", user.FullName)
            };

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddDays(dto.RememberMe ? 30 : 1),
                Issuer = jwtSettings["Issuer"] ?? "SmartPaw-tel.Server",
                Audience = jwtSettings["Audience"] ?? "SmartPaw-tel.Client",
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            var tokenString = tokenHandler.WriteToken(token);

            return Ok(new
            {
                token = tokenString,
                user = new
                {
                    id = user.Id,
                    email = user.Email,
                    fullName = user.FullName,
                    role = user.Role.ToString(),
                    isVerified = user.IsVerified,
                    profile = user.SitterProfile != null ? new {
                        experienceYears = user.SitterProfile.ExperienceYears,
                        skills = user.SitterProfile.Skills,
                        dailyRate = user.SitterProfile.DailyRate,
                        availability = user.SitterProfile.AvailabilitySchedule
                    } : null
                }
            });
        }

        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordDto dto)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);
            if (user == null)
            {
                return BadRequest(new { message = "Email not found." });
            }

            // Simulate password reset
            return Ok(new { message = "If the email matches our records, a password reset link has been sent." });
        }
    }

    public class OwnerRegisterDto
    {
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string ContactNumber { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public double Latitude { get; set; }
        public double Longitude { get; set; }
    }

    public class SitterRegisterDto
    {
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string ContactNumber { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public int ExperienceYears { get; set; }
        public string? Skills { get; set; }
        public decimal DailyRate { get; set; }
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public IFormFile? IdDocument { get; set; }
        public IFormFile? ClearanceDocument { get; set; }
    }

    public class LoginDto
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public bool RememberMe { get; set; }
    }

    public class ForgotPasswordDto
    {
        public string Email { get; set; } = string.Empty;
    }
}
