using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SmartPaw_tel.Server.Models
{
    public enum UserRole
    {
        Owner,
        Sitter,
        Admin
    }

    public class User
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(100)]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string PasswordHash { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string ContactNumber { get; set; } = string.Empty;

        [Required]
        [MaxLength(250)]
        public string Address { get; set; } = string.Empty;

        [Required]
        public UserRole Role { get; set; }

        // Sitter specific fields
        public bool IsVerified { get; set; } = false;
        public string? IdDocumentUrl { get; set; }
        public string? ClearanceDocumentUrl { get; set; }
        
        // Coordinates for location-based distance calculations
        public double Latitude { get; set; }
        public double Longitude { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        public SitterProfile? SitterProfile { get; set; }
        public ICollection<Pet> Pets { get; set; } = new List<Pet>();
    }

    public class SitterProfile
    {
        [Key]
        [ForeignKey("User")]
        public int SitterId { get; set; }

        public int ExperienceYears { get; set; }
        
        [MaxLength(500)]
        public string Skills { get; set; } = string.Empty; // Comma separated, e.g., "Medical Care, Active Play, Grooming"

        [Column(TypeName = "decimal(18,2)")]
        public decimal DailyRate { get; set; }

        public string AvailabilitySchedule { get; set; } = "[]"; // JSON string of available dates/slots

        // Navigation
        public User? User { get; set; }
    }

    public class Pet
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int OwnerId { get; set; }

        [Required]
        [MaxLength(50)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string Species { get; set; } = string.Empty; // Dog, Cat, etc.

        [Required]
        [MaxLength(50)]
        public string Breed { get; set; } = string.Empty;

        public int Age { get; set; }

        [MaxLength(100)]
        public string Temperament { get; set; } = string.Empty; // e.g. "Aggressive", "Friendly", "Shy", "High Energy"

        [MaxLength(250)]
        public string MedicalNeeds { get; set; } = string.Empty;

        [MaxLength(20)]
        public string BloodType { get; set; } = string.Empty; // e.g. "DEA 1.1 Positive", "Type A"

        public bool IsDonor { get; set; } = false;

        [MaxLength(250)]
        public string LocationName { get; set; } = string.Empty;

        [Required]
        [MaxLength(10)]
        public string Gender { get; set; } = "Unknown";

        [Column(TypeName = "decimal(5,2)")]
        public decimal Weight { get; set; }

        [MaxLength(500)]
        public string SpecialCareNeeds { get; set; } = string.Empty;

        [MaxLength(500)]
        public string PhotoUrl { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        [ForeignKey("OwnerId")]
        public User? Owner { get; set; }
    }

    public enum BookingStatus
    {
        Pending,
        Accepted,
        Rejected,
        Completed,
        InProgress,
        Cancelled
    }

    public class Booking
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int OwnerId { get; set; }

        [Required]
        public int SitterId { get; set; }

        [Required]
        public int PetId { get; set; }

        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }

        public BookingStatus Status { get; set; } = BookingStatus.Pending;

        [Column(TypeName = "decimal(18,2)")]
        public decimal TotalPrice { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        [ForeignKey("OwnerId")]
        public User? Owner { get; set; }

        [ForeignKey("SitterId")]
        public User? Sitter { get; set; }

        [ForeignKey("PetId")]
        public Pet? Pet { get; set; }
    }

    public class Review
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int BookingId { get; set; }

        public int Rating { get; set; } // 1-5

        [MaxLength(500)]
        public string Comment { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        [ForeignKey("BookingId")]
        public Booking? Booking { get; set; }
    }

    public class Message
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int SenderId { get; set; }

        [Required]
        public int ReceiverId { get; set; }

        [Required]
        [MaxLength(2000)]
        public string Content { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        [ForeignKey("SenderId")]
        public User? Sender { get; set; }

        [ForeignKey("ReceiverId")]
        public User? Receiver { get; set; }
    }

    public enum EmergencyRequestStatus
    {
        Pending,
        Resolved
    }

    public class EmergencyRequest
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int RequestorPetId { get; set; }

        [Required]
        [MaxLength(20)]
        public string NeededBloodType { get; set; } = string.Empty;

        [Required]
        [MaxLength(250)]
        public string Location { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string ContactNumber { get; set; } = string.Empty;

        public EmergencyRequestStatus Status { get; set; } = EmergencyRequestStatus.Pending;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        [ForeignKey("RequestorPetId")]
        public Pet? RequestorPet { get; set; }
    }

    public class SitterVerification
    {
        [Key]
        [ForeignKey("Sitter")]
        public int SitterId { get; set; }

        // Stage 1
        public string? SelfieUrl { get; set; }
        public string? GovIdUrl { get; set; }

        // Stage 2
        public string? BarangayClearanceUrl { get; set; }
        public string? PoliceClearanceUrl { get; set; }
        public string? NbiClearanceUrl { get; set; }
        public string? References { get; set; } // JSON or text

        // Stage 3 (0-100)
        public int PetHandlingScore { get; set; }
        public int FeedingScore { get; set; }
        public int GroomingScore { get; set; }
        public int MedAssistScore { get; set; }
        public int EmergencyCareScore { get; set; }

        // Stage 4 (0-100)
        public int InterviewExpScore { get; set; }
        public int InterviewCommScore { get; set; }
        public int InterviewRelScore { get; set; }
        public int InterviewProfScore { get; set; }

        // Stage 5
        public int SvsScore { get; set; }
        [MaxLength(50)]
        public string VerificationBadge { get; set; } = "Not Verified";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? VerifiedAt { get; set; }

        // Navigation
        public User? Sitter { get; set; }
    }

    public class PetStatusUpdate
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int BookingId { get; set; }

        [Required]
        public int SitterId { get; set; }

        [Required]
        public int OwnerId { get; set; }

        public DateTime Timestamp { get; set; } = DateTime.UtcNow;

        public string? PhotoUrl { get; set; }
        public string? VideoUrl { get; set; }

        [MaxLength(1000)]
        public string FeedingNotes { get; set; } = string.Empty;

        [MaxLength(1000)]
        public string MedicationLogs { get; set; } = string.Empty;

        // Daily Pet Condition Report Fields
        [MaxLength(50)]
        public string Appetite { get; set; } = "Normal";

        [MaxLength(50)]
        public string ActivityLevel { get; set; } = "Active";

        [MaxLength(50)]
        public string Mood { get; set; } = "Happy";

        [MaxLength(100)]
        public string MedicationStatus { get; set; } = "None";

        [MaxLength(1000)]
        public string HealthObservation { get; set; } = "Healthy";

        [MaxLength(1000)]
        public string Notes { get; set; } = string.Empty;

        public bool IsReviewed { get; set; } = false;
        public DateTime? ReviewedAt { get; set; }

        // Navigation
        [ForeignKey("BookingId")]
        public Booking? Booking { get; set; }

        [ForeignKey("SitterId")]
        public User? Sitter { get; set; }

        [ForeignKey("OwnerId")]
        public User? Owner { get; set; }
    }
}
