using Microsoft.EntityFrameworkCore;
using SmartPaw_tel.Server.Models;

namespace SmartPaw_tel.Server.Data
{
    public class SmartPawDbContext : DbContext
    {
        public SmartPawDbContext(DbContextOptions<SmartPawDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<SitterProfile> SitterProfiles { get; set; }
        public DbSet<Pet> Pets { get; set; }
        public DbSet<Booking> Bookings { get; set; }
        public DbSet<Review> Reviews { get; set; }
        public DbSet<Message> Messages { get; set; }
        public DbSet<EmergencyRequest> EmergencyRequests { get; set; }
        public DbSet<SitterVerification> SitterVerifications { get; set; }
        public DbSet<PetStatusUpdate> PetStatusUpdates { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configure SitterProfile relation (One-to-One with User)
            modelBuilder.Entity<SitterProfile>()
                .HasKey(s => s.SitterId);

            modelBuilder.Entity<SitterProfile>()
                .HasOne(s => s.User)
                .WithOne(u => u.SitterProfile)
                .HasForeignKey<SitterProfile>(s => s.SitterId)
                .OnDelete(DeleteBehavior.Cascade);

            // Configure Booking relationships
            modelBuilder.Entity<Booking>()
                .HasOne(b => b.Owner)
                .WithMany()
                .HasForeignKey(b => b.OwnerId)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<Booking>()
                .HasOne(b => b.Sitter)
                .WithMany()
                .HasForeignKey(b => b.SitterId)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<Booking>()
                .HasOne(b => b.Pet)
                .WithMany()
                .HasForeignKey(b => b.PetId)
                .OnDelete(DeleteBehavior.Cascade);

            // Configure Message relationships
            modelBuilder.Entity<Message>()
                .HasOne(m => m.Sender)
                .WithMany()
                .HasForeignKey(m => m.SenderId)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<Message>()
                .HasOne(m => m.Receiver)
                .WithMany()
                .HasForeignKey(m => m.ReceiverId)
                .OnDelete(DeleteBehavior.NoAction);

            // Configure SitterVerification relation (One-to-One with User/Sitter)
            modelBuilder.Entity<SitterVerification>()
                .HasKey(sv => sv.SitterId);

            modelBuilder.Entity<SitterVerification>()
                .HasOne(sv => sv.Sitter)
                .WithOne()
                .HasForeignKey<SitterVerification>(sv => sv.SitterId)
                .OnDelete(DeleteBehavior.Cascade);

            // Configure PetStatusUpdate relations
            modelBuilder.Entity<PetStatusUpdate>()
                .HasOne(u => u.Booking)
                .WithMany()
                .HasForeignKey(u => u.BookingId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<PetStatusUpdate>()
                .HasOne(u => u.Sitter)
                .WithMany()
                .HasForeignKey(u => u.SitterId)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<PetStatusUpdate>()
                .HasOne(u => u.Owner)
                .WithMany()
                .HasForeignKey(u => u.OwnerId)
                .OnDelete(DeleteBehavior.NoAction);
        }
    }
}
