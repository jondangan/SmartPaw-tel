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
    public class PetController : ControllerBase
    {
        private readonly SmartPawDbContext _context;

        public PetController(SmartPawDbContext context)
        {
            _context = context;
        }

        private int GetUserId()
        {
            return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        }

        [HttpGet]
        public async Task<IActionResult> GetMyPets()
        {
            var userId = GetUserId();
            var pets = await _context.Pets
                .Where(p => p.OwnerId == userId)
                .ToListAsync();
            return Ok(pets);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetPetById(int id)
        {
            var userId = GetUserId();
            var pet = await _context.Pets
                .FirstOrDefaultAsync(p => p.Id == id && p.OwnerId == userId);
            
            if (pet == null) return NotFound(new { message = "Pet not found." });
            return Ok(pet);
        }

        [HttpPost]
        public async Task<IActionResult> CreatePet([FromBody] PetDto dto)
        {
            var userId = GetUserId();

            var pet = new Pet
            {
                OwnerId = userId,
                Name = dto.Name,
                Species = dto.Species,
                Breed = dto.Breed,
                Age = dto.Age,
                Temperament = dto.Temperament,
                MedicalNeeds = dto.MedicalNeeds ?? string.Empty,
                BloodType = dto.BloodType ?? string.Empty,
                IsDonor = dto.IsDonor,
                LocationName = dto.LocationName ?? string.Empty,
                Gender = dto.Gender,
                Weight = dto.Weight,
                SpecialCareNeeds = dto.SpecialCareNeeds ?? string.Empty
            };

            _context.Pets.Add(pet);
            await _context.SaveChangesAsync();

            return Ok(pet);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdatePet(int id, [FromBody] PetDto dto)
        {
            var userId = GetUserId();
            var pet = await _context.Pets
                .FirstOrDefaultAsync(p => p.Id == id && p.OwnerId == userId);

            if (pet == null) return NotFound(new { message = "Pet not found." });

            pet.Name = dto.Name;
            pet.Species = dto.Species;
            pet.Breed = dto.Breed;
            pet.Age = dto.Age;
            pet.Temperament = dto.Temperament;
            pet.MedicalNeeds = dto.MedicalNeeds ?? string.Empty;
            pet.BloodType = dto.BloodType ?? string.Empty;
            pet.IsDonor = dto.IsDonor;
            pet.LocationName = dto.LocationName ?? string.Empty;
            pet.Gender = dto.Gender;
            pet.Weight = dto.Weight;
            pet.SpecialCareNeeds = dto.SpecialCareNeeds ?? string.Empty;

            await _context.SaveChangesAsync();
            return Ok(pet);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePet(int id)
        {
            var userId = GetUserId();
            var pet = await _context.Pets
                .FirstOrDefaultAsync(p => p.Id == id && p.OwnerId == userId);

            if (pet == null) return NotFound(new { message = "Pet not found." });

            _context.Pets.Remove(pet);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Pet deleted successfully." });
        }

        [HttpPost("{id}/register-donor")]
        public async Task<IActionResult> RegisterAsDonor(int id, [FromBody] DonorRegistrationDto dto)
        {
            var userId = GetUserId();
            var pet = await _context.Pets
                .FirstOrDefaultAsync(p => p.Id == id && p.OwnerId == userId);

            if (pet == null) return NotFound(new { message = "Pet not found." });

            pet.IsDonor = true;
            pet.BloodType = dto.BloodType;
            pet.LocationName = dto.LocationName;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Pet registered as an emergency blood donor successfully!", pet });
        }
        [HttpPost("{id}/upload-image")]
        public async Task<IActionResult> UploadPetImage(int id, IFormFile photo)
        {
            var userId = GetUserId();
            var pet = await _context.Pets
                .FirstOrDefaultAsync(p => p.Id == id && p.OwnerId == userId);

            if (pet == null) return NotFound(new { message = "Pet not found." });

            if (photo == null || photo.Length == 0) return BadRequest(new { message = "No file uploaded." });

            var uploadDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
            if (!Directory.Exists(uploadDir))
            {
                Directory.CreateDirectory(uploadDir);
            }

            var fileName = Guid.NewGuid().ToString() + "_" + Path.GetFileName(photo.FileName);
            var filePath = Path.Combine(uploadDir, fileName);
            
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await photo.CopyToAsync(stream);
            }

            // Since Pet model might not have a PhotoUrl property, 
            // we will store it in MedicalNeeds or a similar field if needed, 
            // OR ideally, we'd add PhotoUrl to the Pet model.
            // Let's assume Pet model was updated with PhotoUrl or we use a workaround.
            // For this implementation, we just return the URL so the frontend can use it if we can't save it.
            // (I will update Models.cs in the next step to include PhotoUrl).
            
            // Assuming Pet model will be updated to have PhotoUrl:
            pet.PhotoUrl = "/uploads/" + fileName;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Pet image uploaded successfully!", photoUrl = "/uploads/" + fileName });
        }
    }

    public class PetDto
    {
        public string Name { get; set; } = string.Empty;
        public string Species { get; set; } = string.Empty;
        public string Breed { get; set; } = string.Empty;
        public int Age { get; set; }
        public string Temperament { get; set; } = string.Empty;
        public string? MedicalNeeds { get; set; }
        public string? BloodType { get; set; }
        public bool IsDonor { get; set; }
        public string? LocationName { get; set; }
        public string Gender { get; set; } = "Unknown";
        public decimal Weight { get; set; }
        public string? SpecialCareNeeds { get; set; }
        public string? PhotoUrl { get; set; }
    }

    public class DonorRegistrationDto
    {
        public string BloodType { get; set; } = string.Empty;
        public string LocationName { get; set; } = string.Empty;
    }
}
