using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartPaw_tel.Server.Data;
using SmartPaw_tel.Server.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace SmartPaw_tel.Server.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class MatchingController : ControllerBase
    {
        private readonly SmartPawDbContext _context;

        public MatchingController(SmartPawDbContext context)
        {
            _context = context;
        }

        private int GetUserId()
        {
            return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        }

        [HttpGet("compatibility")]
        public async Task<IActionResult> GetCompatibility([FromQuery] int petId, [FromQuery] int sitterId)
        {
            var pet = await _context.Pets
                .Include(p => p.Owner)
                .FirstOrDefaultAsync(p => p.Id == petId);

            var sitter = await _context.Users
                .Include(u => u.SitterProfile)
                .FirstOrDefaultAsync(u => u.Id == sitterId && u.Role == UserRole.Sitter);

            if (pet == null) return NotFound(new { message = "Pet not found." });
            if (sitter == null || sitter.SitterProfile == null) return NotFound(new { message = "Sitter not found." });

            double score = 0;
            var explanationItems = new List<string>();

            // 1. Pet Type / Species Compatibility (40%)
            double petTypeScore = 0;
            string skillsLower = sitter.SitterProfile.Skills.ToLower();
            string speciesLower = pet.Species.ToLower();

            if (skillsLower.Contains(speciesLower) || 
                (speciesLower == "dog" && skillsLower.Contains("canine")) || 
                (speciesLower == "cat" && skillsLower.Contains("feline")))
            {
                petTypeScore = 100;
                explanationItems.Add($"Sitter specializes in handling {pet.Species}s (+40 pts).");
            }
            else
            {
                // Sitter doesn't explicitly list this pet type. Provide partial or 0 score.
                // If the sitter lists general care, give 50% of this category.
                if (skillsLower.Contains("general pet care") || skillsLower.Contains("all animals"))
                {
                    petTypeScore = 50;
                    explanationItems.Add($"Sitter provides general pet care but doesn't explicitly specialize in {pet.Species}s (+20 pts).");
                }
                else
                {
                    petTypeScore = 0;
                    explanationItems.Add($"Sitter does not specialize in caring for {pet.Species}s (0 pts).");
                }
            }
            
            score += petTypeScore * 0.40;

            // 2. Medical Care Capability (20%)
            double medicalScore = 100;
            if (!string.IsNullOrEmpty(pet.MedicalNeeds))
            {
                if (skillsLower.Contains("medical") || skillsLower.Contains("first aid") || skillsLower.Contains("medicine") || skillsLower.Contains("veterinary") || skillsLower.Contains("vet"))
                {
                    medicalScore = 100;
                    explanationItems.Add($"Sitter has experience with medical administration, matching your pet's medical needs (+20 pts).");
                }
                else
                {
                    medicalScore = 20;
                    explanationItems.Add($"Sitter lacks medical care skills but your pet requires medical attention (+4 pts).");
                }
            }
            else
            {
                explanationItems.Add($"Your pet has no special medical needs. Sitter is suitable (+20 pts).");
            }
            score += medicalScore * 0.20;

            // 3. Experience Match (15%)
            double expScore = 0;
            bool needsHighExperience = pet.Temperament.ToLower().Contains("aggressive") || 
                                       pet.Temperament.ToLower().Contains("shy") || 
                                       pet.Temperament.ToLower().Contains("high energy") ||
                                       pet.Age <= 1; // Puppies/kittens

            if (needsHighExperience)
            {
                if (sitter.SitterProfile.ExperienceYears >= 3)
                {
                    expScore = 100;
                    explanationItems.Add($"Your pet requires an experienced sitter (puppy/kitten, active, or shy temperament). {sitter.FullName} has {sitter.SitterProfile.ExperienceYears} years of experience (+15 pts).");
                }
                else
                {
                    expScore = 50;
                    explanationItems.Add($"Your pet requires an experienced sitter, but {sitter.FullName} has only {sitter.SitterProfile.ExperienceYears} years of experience (+7.5 pts).");
                }
            }
            else
            {
                if (sitter.SitterProfile.ExperienceYears >= 1)
                {
                    expScore = 100;
                    explanationItems.Add($"{sitter.FullName} has {sitter.SitterProfile.ExperienceYears} years of experience, suitable for your pet's friendly temperament (+15 pts).");
                }
                else
                {
                    expScore = 70;
                    explanationItems.Add($"{sitter.FullName} is a beginner sitter but fits your pet's easy-going temperament (+10.5 pts).");
                }
            }
            score += expScore * 0.15;

            // 4. Distance Match (15%)
            double distanceScore = 0;
            double distanceKm = CalculateDistance(pet.Owner!.Latitude, pet.Owner.Longitude, sitter.Latitude, sitter.Longitude);

            if (distanceKm < 2.0)
            {
                distanceScore = 100;
                explanationItems.Add($"Sitter is exceptionally close: {distanceKm:F1} km away (+15 pts).");
            }
            else if (distanceKm < 5.0)
            {
                distanceScore = 80;
                explanationItems.Add($"Sitter is near: {distanceKm:F1} km away (+12 pts).");
            }
            else if (distanceKm < 10.0)
            {
                distanceScore = 60;
                explanationItems.Add($"Sitter is moderately close: {distanceKm:F1} km away (+9 pts).");
            }
            else if (distanceKm < 25.0)
            {
                distanceScore = 40;
                explanationItems.Add($"Sitter is within driving distance: {distanceKm:F1} km away (+6 pts).");
            }
            else
            {
                distanceScore = 0;
                explanationItems.Add($"Sitter is far: {distanceKm:F1} km away (0 pts).");
            }
            score += distanceScore * 0.15;

            // 5. Temperament/Skills Match (10%)
            double temperamentScore = 60;
            if (pet.Temperament.ToLower().Contains("active") || pet.Temperament.ToLower().Contains("energy"))
            {
                if (skillsLower.Contains("play") || skillsLower.Contains("active") || skillsLower.Contains("exercise") || skillsLower.Contains("walking"))
                {
                    temperamentScore = 100;
                    explanationItems.Add($"Sitter offers active play/walking, which fits your high-energy pet (+10 pts).");
                }
                else
                {
                    explanationItems.Add($"Your pet is energetic, but sitter does not highlight active play skills (+6 pts).");
                }
            }
            else
            {
                temperamentScore = 100;
                explanationItems.Add($"Sitter's general skills fit your pet's easy-going temperament (+10 pts).");
            }
            score += temperamentScore * 0.10;

            int finalPercentage = (int)Math.Round(score);

            // Special Override: If pet type compatibility is 0%, set overall compatibility to 0
            if (petTypeScore == 0)
            {
                finalPercentage = 0;
                explanationItems.Insert(0, "CRITICAL: Sitter is not equipped to care for this species.");
            }

            return Ok(new
            {
                petId,
                sitterId,
                sitterName = sitter.FullName,
                matchPercentage = finalPercentage,
                explanation = string.Join(" ", explanationItems),
                distanceKm = Math.Round(distanceKm, 2)
            });
        }

        [HttpPost("emergency")]
        public async Task<IActionResult> RequestEmergencyDonor([FromBody] EmergencyRequestDto dto)
        {
            var pet = await _context.Pets
                .Include(p => p.Owner)
                .FirstOrDefaultAsync(p => p.Id == dto.RequestorPetId);

            if (pet == null) return NotFound(new { message = "Requestor pet not found." });

            // Create Emergency Request record
            var request = new EmergencyRequest
            {
                RequestorPetId = dto.RequestorPetId,
                NeededBloodType = dto.NeededBloodType,
                Location = dto.Location,
                ContactNumber = dto.ContactNumber,
                Status = EmergencyRequestStatus.Pending
            };

            _context.EmergencyRequests.Add(request);
            await _context.SaveChangesAsync();

            // Find matching donors
            var potentialDonors = await _context.Pets
                .Include(p => p.Owner)
                .Where(p => p.IsDonor && p.Id != dto.RequestorPetId && p.Species == pet.Species)
                .ToListAsync();

            var matchedDonors = new List<object>();

            foreach (var donor in potentialDonors)
            {
                if (IsBloodCompatible(pet.Species, donor.BloodType, dto.NeededBloodType))
                {
                    double dist = CalculateDistance(pet.Owner!.Latitude, pet.Owner.Longitude, donor.Owner!.Latitude, donor.Owner.Longitude);
                    matchedDonors.Add(new
                    {
                        petId = donor.Id,
                        petName = donor.Name,
                        species = donor.Species,
                        breed = donor.Breed,
                        bloodType = donor.BloodType,
                        ownerName = donor.Owner.FullName,
                        ownerContact = donor.Owner.ContactNumber,
                        distanceKm = Math.Round(dist, 2),
                        location = donor.LocationName
                    });
                }
            }

            // Sort by nearest first
            var sortedDonors = matchedDonors
                .Cast<dynamic>()
                .OrderBy(d => d.distanceKm)
                .ToList();

            return Ok(new
            {
                requestId = request.Id,
                petName = pet.Name,
                neededBloodType = dto.NeededBloodType,
                location = dto.Location,
                donorsFound = sortedDonors.Count,
                donors = sortedDonors
            });
        }

        [HttpGet("emergency-requests")]
        public async Task<IActionResult> GetEmergencyRequests()
        {
            var userId = GetUserId();
            var requests = await _context.EmergencyRequests
                .Include(r => r.RequestorPet)
                .ThenInclude(p => p!.Owner)
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new
                {
                    id = r.Id,
                    petName = r.RequestorPet!.Name,
                    species = r.RequestorPet.Species,
                    neededBloodType = r.NeededBloodType,
                    location = r.Location,
                    contactNumber = r.ContactNumber,
                    status = r.Status.ToString(),
                    createdAt = r.CreatedAt,
                    isMine = r.RequestorPet.OwnerId == userId
                })
                .ToListAsync();

            return Ok(requests);
        }

        [HttpPut("emergency-requests/{id}/resolve")]
        public async Task<IActionResult> ResolveEmergencyRequest(int id)
        {
            var userId = GetUserId();
            var request = await _context.EmergencyRequests
                .Include(r => r.RequestorPet)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (request == null) return NotFound(new { message = "Request not found." });

            if (request.RequestorPet!.OwnerId != userId && User.FindFirst(ClaimTypes.Role)?.Value != UserRole.Admin.ToString())
            {
                return Unauthorized(new { message = "You are not authorized to resolve this request." });
            }

            request.Status = EmergencyRequestStatus.Resolved;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Emergency blood request marked as resolved." });
        }

        // Haversine formula
        private double CalculateDistance(double lat1, double lon1, double lat2, double lon2)
        {
            double r = 6371; // Earth radius in km
            double dLat = ToRadians(lat2 - lat1);
            double dLon = ToRadians(lon2 - lon1);
            double a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2) +
                       Math.Cos(ToRadians(lat1)) * Math.Cos(ToRadians(lat2)) *
                       Math.Sin(dLon / 2) * Math.Sin(dLon / 2);
            double c = 2 * Math.Asin(Math.Min(1, Math.Sqrt(a)));
            return r * c;
        }

        private double ToRadians(double val)
        {
            return (Math.PI / 180) * val;
        }

        private bool IsBloodCompatible(string species, string donorType, string neededType)
        {
            if (string.IsNullOrEmpty(donorType) || string.IsNullOrEmpty(neededType)) return false;

            donorType = donorType.Trim().ToUpper();
            neededType = neededType.Trim().ToUpper();

            if (donorType == neededType) return true;

            if (species.ToLower() == "dog" || species.ToLower() == "canine")
            {
                // DEA 1.1 Negative is the universal donor for dogs.
                if (donorType.Contains("NEGATIVE") || donorType.Contains("NEG")) return true;
                
                // If needed is Positive, they can accept positive or negative
                if (neededType.Contains("POSITIVE") || neededType.Contains("POS"))
                {
                    return true;
                }
            }
            else if (species.ToLower() == "cat" || species.ToLower() == "feline")
            {
                // Cat rules: AB is the universal recipient (can receive A, B, or AB)
                if (neededType == "AB") return true;
                // Type A receives A, Type B receives B
                if (neededType == "A" && donorType == "A") return true;
                if (neededType == "B" && donorType == "B") return true;
            }

            return false;
        }
    }

    public class EmergencyRequestDto
    {
        public int RequestorPetId { get; set; }
        public string NeededBloodType { get; set; } = string.Empty;
        public string Location { get; set; } = string.Empty;
        public string ContactNumber { get; set; } = string.Empty;
    }
}
