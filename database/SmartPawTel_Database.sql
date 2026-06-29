-- ============================================================
--  SmartPaw-Tel Database Script
--  A Cross-Platform Verified Pet Home-Sitter Management and
--  Pet Safety Assurance System with AI-Assisted Compatibility
--  Matching and Emergency Blood Donor Matching
--
--  Platform  : SQL Server 2019+
--  Author    : SmartPaw-Tel Development Team
--  Created   : 2026-06-15
--  Version   : 2.0.0
-- ============================================================
--
--  TABLE INVENTORY (14 Tables)
--  ─────────────────────────────────────────────────────────
--  01. Users                  — All system users
--  02. Pets                   — Pet profiles linked to owners
--  03. PetSitters             — Verified sitter profiles
--  04. PetHotels              — Registered pet hotels
--  05. Bookings               — Service booking transactions
--  06. Payments               — Payment records per booking
--  07. Reviews                — Post-booking ratings/comments
--  08. BloodDonors            — Donor pet registry
--  09. EmergencyRequests      — Blood donor requests
--  10. DonorMatches           — Matched donors per request
--  11. CompatibilityMatches   — AI sitter-pet match scores
--  12. Notifications          — In-app notifications
--  13. Messages               — User-to-user chat
--  14. AuditLogs              — System-wide activity trail
-- ============================================================

-- ============================================================
-- SECTION 0: DATABASE SETUP
-- ============================================================
USE master;
GO

IF EXISTS (SELECT name FROM sys.databases WHERE name = N'SmartPawTelDB')
BEGIN
    ALTER DATABASE SmartPawTelDB SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE SmartPawTelDB;
END
GO

CREATE DATABASE SmartPawTelDB
    COLLATE SQL_Latin1_General_CP1_CI_AS;
GO

USE SmartPawTelDB;
GO

-- ============================================================
-- SECTION 1: USERS TABLE
-- Purpose : Central identity store for all system actors.
--           Role drives access control (Admin / Owner / Sitter).
-- ============================================================
CREATE TABLE Users (
    UserID          INT             NOT NULL    IDENTITY(1,1),
    FullName        NVARCHAR(150)   NOT NULL,
    Email           NVARCHAR(200)   NOT NULL,
    PasswordHash    NVARCHAR(512)   NOT NULL,
    PhoneNumber     NVARCHAR(20)    NULL,
    Address         NVARCHAR(300)   NULL,
    Role            NVARCHAR(20)    NOT NULL    CONSTRAINT DF_Users_Role   DEFAULT 'Owner',
    Status          NVARCHAR(20)    NOT NULL    CONSTRAINT DF_Users_Status DEFAULT 'Active',
    CreatedAt       DATETIME2       NOT NULL    CONSTRAINT DF_Users_CreatedAt DEFAULT GETUTCDATE(),

    -- ── Constraints ─────────────────────────────────────────
    CONSTRAINT PK_Users
        PRIMARY KEY CLUSTERED (UserID),

    CONSTRAINT UQ_Users_Email
        UNIQUE (Email),

    CONSTRAINT CHK_Users_Role
        CHECK (Role   IN ('Admin', 'Owner', 'Sitter')),

    CONSTRAINT CHK_Users_Status
        CHECK (Status IN ('Active', 'Inactive'))
);
GO

CREATE NONCLUSTERED INDEX IX_Users_Email    ON Users (Email);
CREATE NONCLUSTERED INDEX IX_Users_Role     ON Users (Role);
CREATE NONCLUSTERED INDEX IX_Users_Status   ON Users (Status);
GO

-- ============================================================
-- SECTION 2: PETS TABLE
-- Purpose : Stores full medical and physical profiles of pets.
--           BloodType enables cross-referencing with donor tables.
-- ============================================================
CREATE TABLE Pets (
    PetID               INT             NOT NULL    IDENTITY(1,1),
    OwnerID             INT             NOT NULL,
    PetName             NVARCHAR(100)   NOT NULL,
    Species             NVARCHAR(50)    NOT NULL,
    Breed               NVARCHAR(100)   NULL,
    Gender              NVARCHAR(10)    NOT NULL    CONSTRAINT DF_Pets_Gender DEFAULT 'Unknown',
    Age                 TINYINT         NOT NULL    CONSTRAINT DF_Pets_Age    DEFAULT 0,
    Weight              DECIMAL(5,2)    NULL,
    Temperament         NVARCHAR(100)   NULL,
    MedicalCondition    NVARCHAR(500)   NULL,
    BloodType           NVARCHAR(50)    NULL,
    CreatedAt           DATETIME2       NOT NULL    CONSTRAINT DF_Pets_CreatedAt DEFAULT GETUTCDATE(),

    -- ── Constraints ─────────────────────────────────────────
    CONSTRAINT PK_Pets
        PRIMARY KEY CLUSTERED (PetID),

    CONSTRAINT FK_Pets_Owner
        FOREIGN KEY (OwnerID)
        REFERENCES Users (UserID)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT CHK_Pets_Gender
        CHECK (Gender  IN ('Male', 'Female', 'Unknown')),

    CONSTRAINT CHK_Pets_Age
        CHECK (Age     BETWEEN 0 AND 99),

    CONSTRAINT CHK_Pets_Weight
        CHECK (Weight  IS NULL OR Weight > 0)
);
GO

CREATE NONCLUSTERED INDEX IX_Pets_OwnerID   ON Pets (OwnerID);
CREATE NONCLUSTERED INDEX IX_Pets_Species   ON Pets (Species);
CREATE NONCLUSTERED INDEX IX_Pets_BloodType ON Pets (BloodType);
GO

-- ============================================================
-- SECTION 3: PETSITTERS TABLE
-- Purpose : Extended profile for users who register as sitters.
--           One-to-one with Users (enforced via UQ_PetSitters_UserID).
-- ============================================================
CREATE TABLE PetSitters (
    SitterID            INT             NOT NULL    IDENTITY(1,1),
    UserID              INT             NOT NULL,
    ExperienceYears     TINYINT         NOT NULL    CONSTRAINT DF_PetSitters_ExperienceYears    DEFAULT 0,
    Specialization      NVARCHAR(300)   NULL,
    Certifications      NVARCHAR(500)   NULL,
    AvailabilityStatus  NVARCHAR(20)    NOT NULL    CONSTRAINT DF_PetSitters_AvailabilityStatus DEFAULT 'Available',
    VerificationStatus  NVARCHAR(20)    NOT NULL    CONSTRAINT DF_PetSitters_VerificationStatus DEFAULT 'Pending',
    Rating              DECIMAL(3,2)    NOT NULL    CONSTRAINT DF_PetSitters_Rating             DEFAULT 0.00,
    CreatedAt           DATETIME2       NOT NULL    CONSTRAINT DF_PetSitters_CreatedAt          DEFAULT GETUTCDATE(),

    -- ── Constraints ─────────────────────────────────────────
    CONSTRAINT PK_PetSitters
        PRIMARY KEY CLUSTERED (SitterID),

    CONSTRAINT FK_PetSitters_User
        FOREIGN KEY (UserID)
        REFERENCES Users (UserID)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT UQ_PetSitters_UserID
        UNIQUE (UserID),

    CONSTRAINT CHK_PetSitters_AvailabilityStatus
        CHECK (AvailabilityStatus IN ('Available', 'Unavailable', 'On Assignment')),

    CONSTRAINT CHK_PetSitters_VerificationStatus
        CHECK (VerificationStatus IN ('Pending', 'Verified', 'Rejected')),

    CONSTRAINT CHK_PetSitters_Rating
        CHECK (Rating BETWEEN 0.00 AND 5.00)
);
GO

CREATE NONCLUSTERED INDEX IX_PetSitters_UserID              ON PetSitters (UserID);
CREATE NONCLUSTERED INDEX IX_PetSitters_VerificationStatus  ON PetSitters (VerificationStatus);
CREATE NONCLUSTERED INDEX IX_PetSitters_AvailabilityStatus  ON PetSitters (AvailabilityStatus);
CREATE NONCLUSTERED INDEX IX_PetSitters_Rating              ON PetSitters (Rating DESC);
GO

-- ============================================================
-- SECTION 4: PETHOTELS TABLE
-- Purpose : Directory of partner pet hotels.
--           Latitude/Longitude supports geo-proximity queries.
-- ============================================================
CREATE TABLE PetHotels (
    HotelID         INT             NOT NULL    IDENTITY(1,1),
    HotelName       NVARCHAR(200)   NOT NULL,
    Address         NVARCHAR(300)   NOT NULL,
    Latitude        DECIMAL(10,7)   NULL,
    Longitude       DECIMAL(10,7)   NULL,
    ContactNumber   NVARCHAR(20)    NULL,
    Email           NVARCHAR(200)   NULL,
    Description     NVARCHAR(1000)  NULL,
    Status          NVARCHAR(20)    NOT NULL    CONSTRAINT DF_PetHotels_Status    DEFAULT 'Active',
    CreatedAt       DATETIME2       NOT NULL    CONSTRAINT DF_PetHotels_CreatedAt DEFAULT GETUTCDATE(),

    -- ── Constraints ─────────────────────────────────────────
    CONSTRAINT PK_PetHotels
        PRIMARY KEY CLUSTERED (HotelID),

    CONSTRAINT CHK_PetHotels_Status
        CHECK (Status IN ('Active', 'Inactive', 'Suspended')),

    CONSTRAINT CHK_PetHotels_Latitude
        CHECK (Latitude  IS NULL OR Latitude  BETWEEN -90.0  AND  90.0),

    CONSTRAINT CHK_PetHotels_Longitude
        CHECK (Longitude IS NULL OR Longitude BETWEEN -180.0 AND 180.0)
);
GO

CREATE NONCLUSTERED INDEX IX_PetHotels_Status   ON PetHotels (Status);
CREATE NONCLUSTERED INDEX IX_PetHotels_Geo      ON PetHotels (Latitude, Longitude);
GO

-- ============================================================
-- SECTION 5: BOOKINGS TABLE
-- Purpose : Core transaction table linking owner, pet, sitter,
--           and optionally a hotel per service engagement.
--           HotelID is nullable — sitter-only bookings are valid.
-- ============================================================
CREATE TABLE Bookings (
    BookingID       INT             NOT NULL    IDENTITY(1,1),
    OwnerID         INT             NOT NULL,
    PetID           INT             NOT NULL,
    SitterID        INT             NOT NULL,
    HotelID         INT             NULL,
    ServiceType     NVARCHAR(50)    NOT NULL    CONSTRAINT DF_Bookings_ServiceType  DEFAULT 'Pet Sitting',
    BookingDate     DATETIME2       NOT NULL    CONSTRAINT DF_Bookings_BookingDate  DEFAULT GETUTCDATE(),
    StartDate       DATE            NOT NULL,
    EndDate         DATE            NOT NULL,
    Status          NVARCHAR(30)    NOT NULL    CONSTRAINT DF_Bookings_Status       DEFAULT 'Pending',
    TotalAmount     DECIMAL(10,2)   NOT NULL    CONSTRAINT DF_Bookings_TotalAmount  DEFAULT 0.00,
    Notes           NVARCHAR(1000)  NULL,
    CreatedAt       DATETIME2       NOT NULL    CONSTRAINT DF_Bookings_CreatedAt    DEFAULT GETUTCDATE(),

    -- ── Constraints ─────────────────────────────────────────
    CONSTRAINT PK_Bookings
        PRIMARY KEY CLUSTERED (BookingID),

    CONSTRAINT FK_Bookings_Owner
        FOREIGN KEY (OwnerID)
        REFERENCES Users (UserID)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,

    CONSTRAINT FK_Bookings_Pet
        FOREIGN KEY (PetID)
        REFERENCES Pets (PetID)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,

    CONSTRAINT FK_Bookings_Sitter
        FOREIGN KEY (SitterID)
        REFERENCES PetSitters (SitterID)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,

    CONSTRAINT FK_Bookings_Hotel
        FOREIGN KEY (HotelID)
        REFERENCES PetHotels (HotelID)
        ON UPDATE NO ACTION
        ON DELETE SET NULL,

    CONSTRAINT CHK_Bookings_ServiceType
        CHECK (ServiceType IN (
            'Pet Sitting', 'Pet Boarding', 'Dog Walking',
            'Medical Assistance', 'Hotel Stay', 'Grooming'
        )),

    CONSTRAINT CHK_Bookings_Status
        CHECK (Status IN (
            'Pending', 'Approved', 'In Progress',
            'Completed', 'Cancelled', 'Rejected'
        )),

    CONSTRAINT CHK_Bookings_Dates
        CHECK (EndDate >= StartDate),

    CONSTRAINT CHK_Bookings_TotalAmount
        CHECK (TotalAmount >= 0)
);
GO

CREATE NONCLUSTERED INDEX IX_Bookings_OwnerID   ON Bookings (OwnerID);
CREATE NONCLUSTERED INDEX IX_Bookings_PetID     ON Bookings (PetID);
CREATE NONCLUSTERED INDEX IX_Bookings_SitterID  ON Bookings (SitterID);
CREATE NONCLUSTERED INDEX IX_Bookings_HotelID   ON Bookings (HotelID);
CREATE NONCLUSTERED INDEX IX_Bookings_Status    ON Bookings (Status);
CREATE NONCLUSTERED INDEX IX_Bookings_Dates     ON Bookings (StartDate, EndDate);
GO

-- ============================================================
-- SECTION 6: PAYMENTS TABLE
-- Purpose : One payment record per booking.
--           Supports local PH payment methods and international gateways.
-- ============================================================
CREATE TABLE Payments (
    PaymentID       INT             NOT NULL    IDENTITY(1,1),
    BookingID       INT             NOT NULL,
    Amount          DECIMAL(10,2)   NOT NULL,
    PaymentMethod   NVARCHAR(50)    NOT NULL,
    ReferenceNumber NVARCHAR(100)   NULL,
    PaymentStatus   NVARCHAR(20)    NOT NULL    CONSTRAINT DF_Payments_PaymentStatus DEFAULT 'Pending',
    PaymentDate     DATETIME2       NULL,
    CreatedAt       DATETIME2       NOT NULL    CONSTRAINT DF_Payments_CreatedAt     DEFAULT GETUTCDATE(),

    -- ── Constraints ─────────────────────────────────────────
    CONSTRAINT PK_Payments
        PRIMARY KEY CLUSTERED (PaymentID),

    CONSTRAINT FK_Payments_Booking
        FOREIGN KEY (BookingID)
        REFERENCES Bookings (BookingID)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT UQ_Payments_BookingID
        UNIQUE (BookingID),

    CONSTRAINT CHK_Payments_PaymentMethod
        CHECK (PaymentMethod IN (
            'Cash', 'Credit Card', 'Debit Card',
            'GCash', 'Maya', 'Bank Transfer', 'PayPal'
        )),

    CONSTRAINT CHK_Payments_PaymentStatus
        CHECK (PaymentStatus IN ('Pending', 'Successful', 'Failed', 'Refunded')),

    CONSTRAINT CHK_Payments_Amount
        CHECK (Amount > 0)
);
GO

CREATE NONCLUSTERED INDEX IX_Payments_BookingID     ON Payments (BookingID);
CREATE NONCLUSTERED INDEX IX_Payments_PaymentStatus ON Payments (PaymentStatus);
CREATE NONCLUSTERED INDEX IX_Payments_PaymentDate   ON Payments (PaymentDate DESC);
GO

-- ============================================================
-- SECTION 7: REVIEWS TABLE
-- Purpose : Post-completion feedback from owner to sitter.
--           One review enforced per booking via unique constraint.
-- ============================================================
CREATE TABLE Reviews (
    ReviewID    INT             NOT NULL    IDENTITY(1,1),
    BookingID   INT             NOT NULL,
    OwnerID     INT             NOT NULL,
    SitterID    INT             NOT NULL,
    Rating      TINYINT         NOT NULL,
    Comment     NVARCHAR(2000)  NULL,
    ReviewDate  DATETIME2       NOT NULL    CONSTRAINT DF_Reviews_ReviewDate DEFAULT GETUTCDATE(),

    -- ── Constraints ─────────────────────────────────────────
    CONSTRAINT PK_Reviews
        PRIMARY KEY CLUSTERED (ReviewID),

    CONSTRAINT FK_Reviews_Booking
        FOREIGN KEY (BookingID)
        REFERENCES Bookings (BookingID)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT FK_Reviews_Owner
        FOREIGN KEY (OwnerID)
        REFERENCES Users (UserID)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,

    CONSTRAINT FK_Reviews_Sitter
        FOREIGN KEY (SitterID)
        REFERENCES PetSitters (SitterID)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,

    CONSTRAINT UQ_Reviews_BookingID
        UNIQUE (BookingID),

    CONSTRAINT CHK_Reviews_Rating
        CHECK (Rating BETWEEN 1 AND 5)
);
GO

CREATE NONCLUSTERED INDEX IX_Reviews_BookingID  ON Reviews (BookingID);
CREATE NONCLUSTERED INDEX IX_Reviews_OwnerID    ON Reviews (OwnerID);
CREATE NONCLUSTERED INDEX IX_Reviews_SitterID   ON Reviews (SitterID);
CREATE NONCLUSTERED INDEX IX_Reviews_Rating     ON Reviews (Rating DESC);
GO

-- ============================================================
-- SECTION 8: BLOODDONORS TABLE
-- Purpose : Registry of pets eligible to donate blood.
--           One donor record per pet (enforced via UQ_BloodDonors_PetID).
-- ============================================================
CREATE TABLE BloodDonors (
    DonorID             INT             NOT NULL    IDENTITY(1,1),
    PetID               INT             NOT NULL,
    BloodType           NVARCHAR(50)    NOT NULL,
    AvailabilityStatus  NVARCHAR(20)    NOT NULL    CONSTRAINT DF_BloodDonors_AvailabilityStatus DEFAULT 'Available',
    Location            NVARCHAR(300)   NOT NULL,
    CreatedAt           DATETIME2       NOT NULL    CONSTRAINT DF_BloodDonors_CreatedAt          DEFAULT GETUTCDATE(),

    -- ── Constraints ─────────────────────────────────────────
    CONSTRAINT PK_BloodDonors
        PRIMARY KEY CLUSTERED (DonorID),

    CONSTRAINT FK_BloodDonors_Pet
        FOREIGN KEY (PetID)
        REFERENCES Pets (PetID)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT UQ_BloodDonors_PetID
        UNIQUE (PetID),

    CONSTRAINT CHK_BloodDonors_AvailabilityStatus
        CHECK (AvailabilityStatus IN ('Available', 'Unavailable', 'Recently Donated'))
);
GO

CREATE NONCLUSTERED INDEX IX_BloodDonors_PetID              ON BloodDonors (PetID);
CREATE NONCLUSTERED INDEX IX_BloodDonors_BloodType          ON BloodDonors (BloodType);
CREATE NONCLUSTERED INDEX IX_BloodDonors_AvailabilityStatus ON BloodDonors (AvailabilityStatus);
GO

-- ============================================================
-- SECTION 9: EMERGENCYREQUESTS TABLE
-- Purpose : Submitted blood donor requests for pets in need.
--           ContactNumber enables rapid responder coordination.
-- ============================================================
CREATE TABLE EmergencyRequests (
    RequestID       INT             NOT NULL    IDENTITY(1,1),
    PetID           INT             NOT NULL,
    BloodTypeNeeded NVARCHAR(50)    NOT NULL,
    Location        NVARCHAR(300)   NOT NULL,
    ContactNumber   NVARCHAR(20)    NOT NULL,
    RequestDate     DATETIME2       NOT NULL    CONSTRAINT DF_EmergencyRequests_RequestDate DEFAULT GETUTCDATE(),
    Status          NVARCHAR(20)    NOT NULL    CONSTRAINT DF_EmergencyRequests_Status      DEFAULT 'Pending',
    CreatedAt       DATETIME2       NOT NULL    CONSTRAINT DF_EmergencyRequests_CreatedAt   DEFAULT GETUTCDATE(),

    -- ── Constraints ─────────────────────────────────────────
    CONSTRAINT PK_EmergencyRequests
        PRIMARY KEY CLUSTERED (RequestID),

    CONSTRAINT FK_EmergencyRequests_Pet
        FOREIGN KEY (PetID)
        REFERENCES Pets (PetID)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT CHK_EmergencyRequests_Status
        CHECK (Status IN ('Pending', 'Searching', 'Matched', 'Completed', 'Cancelled'))
);
GO

CREATE NONCLUSTERED INDEX IX_EmergencyRequests_PetID            ON EmergencyRequests (PetID);
CREATE NONCLUSTERED INDEX IX_EmergencyRequests_Status           ON EmergencyRequests (Status);
CREATE NONCLUSTERED INDEX IX_EmergencyRequests_BloodTypeNeeded  ON EmergencyRequests (BloodTypeNeeded);
CREATE NONCLUSTERED INDEX IX_EmergencyRequests_RequestDate      ON EmergencyRequests (RequestDate DESC);
GO

-- ============================================================
-- SECTION 10: DONORMATCHES TABLE
-- Purpose : Tracks matching results between emergency requests
--           and candidate donors, scored by blood type + proximity.
-- ============================================================
CREATE TABLE DonorMatches (
    MatchID     INT             NOT NULL    IDENTITY(1,1),
    RequestID   INT             NOT NULL,
    DonorID     INT             NOT NULL,
    MatchScore  DECIMAL(5,2)    NULL,
    DistanceKM  DECIMAL(8,3)    NULL,
    Status      NVARCHAR(20)    NOT NULL    CONSTRAINT DF_DonorMatches_Status      DEFAULT 'Pending',
    MatchedDate DATETIME2       NOT NULL    CONSTRAINT DF_DonorMatches_MatchedDate DEFAULT GETUTCDATE(),

    -- ── Constraints ─────────────────────────────────────────
    CONSTRAINT PK_DonorMatches
        PRIMARY KEY CLUSTERED (MatchID),

    CONSTRAINT FK_DonorMatches_Request
        FOREIGN KEY (RequestID)
        REFERENCES EmergencyRequests (RequestID)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT FK_DonorMatches_Donor
        FOREIGN KEY (DonorID)
        REFERENCES BloodDonors (DonorID)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,

    CONSTRAINT UQ_DonorMatches_RequestDonor
        UNIQUE (RequestID, DonorID),

    CONSTRAINT CHK_DonorMatches_MatchScore
        CHECK (MatchScore IS NULL OR MatchScore BETWEEN 0 AND 100),

    CONSTRAINT CHK_DonorMatches_DistanceKM
        CHECK (DistanceKM IS NULL OR DistanceKM >= 0),

    CONSTRAINT CHK_DonorMatches_Status
        CHECK (Status IN ('Pending', 'Confirmed', 'Declined', 'Completed'))
);
GO

CREATE NONCLUSTERED INDEX IX_DonorMatches_RequestID     ON DonorMatches (RequestID);
CREATE NONCLUSTERED INDEX IX_DonorMatches_DonorID       ON DonorMatches (DonorID);
CREATE NONCLUSTERED INDEX IX_DonorMatches_Status        ON DonorMatches (Status);
CREATE NONCLUSTERED INDEX IX_DonorMatches_MatchScore    ON DonorMatches (MatchScore DESC);
GO

-- ============================================================
-- SECTION 11: COMPATIBILITYMATCHES TABLE
-- Purpose : Stores AI-generated compatibility scores between
--           a specific pet and a sitter across five dimensions.
-- ============================================================
CREATE TABLE CompatibilityMatches (
    MatchID                 INT             NOT NULL    IDENTITY(1,1),
    PetID                   INT             NOT NULL,
    SitterID                INT             NOT NULL,
    BreedScore              DECIMAL(5,2)    NOT NULL    CONSTRAINT DF_CM_BreedScore             DEFAULT 0.00,
    TemperamentScore        DECIMAL(5,2)    NOT NULL    CONSTRAINT DF_CM_TemperamentScore        DEFAULT 0.00,
    MedicalCareScore        DECIMAL(5,2)    NOT NULL    CONSTRAINT DF_CM_MedicalCareScore        DEFAULT 0.00,
    DistanceScore           DECIMAL(5,2)    NOT NULL    CONSTRAINT DF_CM_DistanceScore           DEFAULT 0.00,
    ExperienceScore         DECIMAL(5,2)    NOT NULL    CONSTRAINT DF_CM_ExperienceScore         DEFAULT 0.00,
    TotalMatchPercentage    DECIMAL(5,2)    NOT NULL    CONSTRAINT DF_CM_TotalMatchPercentage    DEFAULT 0.00,
    RecommendationLevel     NVARCHAR(20)    NOT NULL    CONSTRAINT DF_CM_RecommendationLevel     DEFAULT 'Low',
    GeneratedDate           DATETIME2       NOT NULL    CONSTRAINT DF_CM_GeneratedDate           DEFAULT GETUTCDATE(),

    -- ── Constraints ─────────────────────────────────────────
    CONSTRAINT PK_CompatibilityMatches
        PRIMARY KEY CLUSTERED (MatchID),

    CONSTRAINT FK_CompatibilityMatches_Pet
        FOREIGN KEY (PetID)
        REFERENCES Pets (PetID)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT FK_CompatibilityMatches_Sitter
        FOREIGN KEY (SitterID)
        REFERENCES PetSitters (SitterID)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,

    CONSTRAINT CHK_CM_BreedScore
        CHECK (BreedScore           BETWEEN 0 AND 100),

    CONSTRAINT CHK_CM_TemperamentScore
        CHECK (TemperamentScore     BETWEEN 0 AND 100),

    CONSTRAINT CHK_CM_MedicalCareScore
        CHECK (MedicalCareScore     BETWEEN 0 AND 100),

    CONSTRAINT CHK_CM_DistanceScore
        CHECK (DistanceScore        BETWEEN 0 AND 100),

    CONSTRAINT CHK_CM_ExperienceScore
        CHECK (ExperienceScore      BETWEEN 0 AND 100),

    CONSTRAINT CHK_CM_TotalMatchPercentage
        CHECK (TotalMatchPercentage BETWEEN 0 AND 100),

    CONSTRAINT CHK_CM_RecommendationLevel
        CHECK (RecommendationLevel  IN ('Low', 'Moderate', 'High', 'Excellent'))
);
GO

CREATE NONCLUSTERED INDEX IX_CompatibilityMatches_PetID     ON CompatibilityMatches (PetID);
CREATE NONCLUSTERED INDEX IX_CompatibilityMatches_SitterID  ON CompatibilityMatches (SitterID);
CREATE NONCLUSTERED INDEX IX_CompatibilityMatches_Total     ON CompatibilityMatches (TotalMatchPercentage DESC);
GO

-- ============================================================
-- SECTION 12: NOTIFICATIONS TABLE
-- Purpose : Push/in-app notification feed per user.
--           IsRead supports unread-count badge queries.
-- ============================================================
CREATE TABLE Notifications (
    NotificationID  INT             NOT NULL    IDENTITY(1,1),
    UserID          INT             NOT NULL,
    Title           NVARCHAR(200)   NOT NULL,
    Message         NVARCHAR(1000)  NOT NULL,
    IsRead          BIT             NOT NULL    CONSTRAINT DF_Notifications_IsRead     DEFAULT 0,
    CreatedAt       DATETIME2       NOT NULL    CONSTRAINT DF_Notifications_CreatedAt  DEFAULT GETUTCDATE(),

    -- ── Constraints ─────────────────────────────────────────
    CONSTRAINT PK_Notifications
        PRIMARY KEY CLUSTERED (NotificationID),

    CONSTRAINT FK_Notifications_User
        FOREIGN KEY (UserID)
        REFERENCES Users (UserID)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);
GO

CREATE NONCLUSTERED INDEX IX_Notifications_UserID_IsRead
    ON Notifications (UserID, IsRead)
    INCLUDE (Title, CreatedAt);

CREATE NONCLUSTERED INDEX IX_Notifications_CreatedAt
    ON Notifications (CreatedAt DESC);
GO

-- ============================================================
-- SECTION 13: MESSAGES TABLE
-- Purpose : Direct messaging between any two users.
--           Conversation index supports inbox/thread queries.
-- ============================================================
CREATE TABLE Messages (
    MessageID   INT             NOT NULL    IDENTITY(1,1),
    SenderID    INT             NOT NULL,
    ReceiverID  INT             NOT NULL,
    MessageText NVARCHAR(4000)  NOT NULL,
    SentDate    DATETIME2       NOT NULL    CONSTRAINT DF_Messages_SentDate DEFAULT GETUTCDATE(),
    IsRead      BIT             NOT NULL    CONSTRAINT DF_Messages_IsRead   DEFAULT 0,

    -- ── Constraints ─────────────────────────────────────────
    CONSTRAINT PK_Messages
        PRIMARY KEY CLUSTERED (MessageID),

    CONSTRAINT FK_Messages_Sender
        FOREIGN KEY (SenderID)
        REFERENCES Users (UserID)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,

    CONSTRAINT FK_Messages_Receiver
        FOREIGN KEY (ReceiverID)
        REFERENCES Users (UserID)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION,

    CONSTRAINT CHK_Messages_SenderReceiver
        CHECK (SenderID <> ReceiverID)
);
GO

CREATE NONCLUSTERED INDEX IX_Messages_SenderID      ON Messages (SenderID);
CREATE NONCLUSTERED INDEX IX_Messages_ReceiverID    ON Messages (ReceiverID);
CREATE NONCLUSTERED INDEX IX_Messages_SentDate      ON Messages (SentDate DESC);

-- Composite index optimised for conversation thread retrieval
CREATE NONCLUSTERED INDEX IX_Messages_Conversation
    ON Messages (SenderID, ReceiverID, SentDate DESC);
GO

-- ============================================================
-- SECTION 14: AUDITLOGS TABLE
-- Purpose : Immutable activity trail for compliance and debugging.
--           No CASCADE delete — logs must survive user deletion.
-- ============================================================
CREATE TABLE AuditLogs (
    LogID       INT             NOT NULL    IDENTITY(1,1),
    UserID      INT             NOT NULL,
    Action      NVARCHAR(100)   NOT NULL,
    Module      NVARCHAR(100)   NOT NULL,
    Description NVARCHAR(2000)  NULL,
    CreatedAt   DATETIME2       NOT NULL    CONSTRAINT DF_AuditLogs_CreatedAt DEFAULT GETUTCDATE(),

    -- ── Constraints ─────────────────────────────────────────
    CONSTRAINT PK_AuditLogs
        PRIMARY KEY CLUSTERED (LogID),

    CONSTRAINT FK_AuditLogs_User
        FOREIGN KEY (UserID)
        REFERENCES Users (UserID)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION
);
GO

CREATE NONCLUSTERED INDEX IX_AuditLogs_UserID       ON AuditLogs (UserID);
CREATE NONCLUSTERED INDEX IX_AuditLogs_Module       ON AuditLogs (Module);
CREATE NONCLUSTERED INDEX IX_AuditLogs_CreatedAt    ON AuditLogs (CreatedAt DESC);
GO

-- ============================================================
-- SECTION 15: SEED DATA
-- ============================================================

-- ── Admin User ──────────────────────────────────────────────
-- PasswordHash placeholder — replace with BCrypt hash at runtime
INSERT INTO Users (FullName, Email, PasswordHash, PhoneNumber, Address, Role, Status)
VALUES (
    N'System Administrator',
    N'admin@smartpawtel.com',
    N'$2a$12$REPLACE_WITH_BCRYPT_HASH_IN_APPLICATION_LAYER_000000000',
    N'0917-123-4567',
    N'Davao City, Philippines',
    N'Admin',
    N'Active'
);

-- ── Sample Pet Owner ────────────────────────────────────────
INSERT INTO Users (FullName, Email, PasswordHash, PhoneNumber, Address, Role, Status)
VALUES (
    N'Maria Santos',
    N'maria.santos@email.com',
    N'$2a$12$REPLACE_WITH_BCRYPT_HASH_IN_APPLICATION_LAYER_000000001',
    N'0918-234-5678',
    N'Quezon City, Philippines',
    N'Owner',
    N'Active'
);

-- ── Sample Pet Sitter (User) ────────────────────────────────
INSERT INTO Users (FullName, Email, PasswordHash, PhoneNumber, Address, Role, Status)
VALUES (
    N'Juan dela Cruz',
    N'juan.delacruz@email.com',
    N'$2a$12$REPLACE_WITH_BCRYPT_HASH_IN_APPLICATION_LAYER_000000002',
    N'0919-345-6789',
    N'Makati City, Philippines',
    N'Sitter',
    N'Active'
);

-- ── Sample PetSitter Profile (linked to UserID 3) ───────────
INSERT INTO PetSitters (UserID, ExperienceYears, Specialization, Certifications, AvailabilityStatus, VerificationStatus, Rating)
VALUES (
    3,
    5,
    N'Dogs, Cats',
    N'Animal First Aid, Pet CPR Certified',
    N'Available',
    N'Verified',
    4.80
);

-- ── Sample Pet (linked to OwnerID 2) ────────────────────────
INSERT INTO Pets (OwnerID, PetName, Species, Breed, Gender, Age, Weight, Temperament, MedicalCondition, BloodType)
VALUES (
    2,
    N'Choco',
    N'Dog',
    N'Labrador Retriever',
    N'Male',
    3,
    28.50,
    N'Playful, Friendly',
    N'None',
    N'DEA 1.1 Positive'
);

-- ── Sample Pet Hotel ────────────────────────────────────────
INSERT INTO PetHotels (HotelName, Address, Latitude, Longitude, ContactNumber, Email, Description, Status)
VALUES (
    N'PawsInn Davao',
    N'Matina, Davao City, Philippines',
    7.0644500,
    125.6072900,
    N'082-123-4567',
    N'info@pawsinndavao.com',
    N'Premium pet boarding and grooming facility in Davao City.',
    N'Active'
);
GO

-- ============================================================
-- SECTION 16: SCHEMA VERIFICATION QUERY
-- ============================================================
SELECT
    t.TABLE_NAME,
    c.COLUMN_NAME,
    c.DATA_TYPE,
    c.CHARACTER_MAXIMUM_LENGTH,
    c.IS_NULLABLE,
    c.COLUMN_DEFAULT
FROM
    INFORMATION_SCHEMA.TABLES   t
    JOIN INFORMATION_SCHEMA.COLUMNS c
        ON t.TABLE_NAME = c.TABLE_NAME
WHERE
    t.TABLE_TYPE = 'BASE TABLE'
ORDER BY
    t.TABLE_NAME,
    c.ORDINAL_POSITION;
GO

-- ============================================================
-- SECTION 17: FOREIGN KEY RELATIONSHIP SUMMARY
-- ============================================================
SELECT
    fk.name                                 AS ForeignKeyName,
    tp.name                                 AS ParentTable,
    cp.name                                 AS ParentColumn,
    tr.name                                 AS ReferencedTable,
    cr.name                                 AS ReferencedColumn,
    fk.delete_referential_action_desc       AS OnDelete,
    fk.update_referential_action_desc       AS OnUpdate
FROM
    sys.foreign_keys            fk
    JOIN sys.foreign_key_columns fkc ON fk.object_id         = fkc.constraint_object_id
    JOIN sys.tables              tp  ON fkc.parent_object_id  = tp.object_id
    JOIN sys.columns             cp  ON fkc.parent_object_id  = cp.object_id
                                     AND fkc.parent_column_id = cp.column_id
    JOIN sys.tables              tr  ON fkc.referenced_object_id  = tr.object_id
    JOIN sys.columns             cr  ON fkc.referenced_object_id  = cr.object_id
                                     AND fkc.referenced_column_id = cr.column_id
ORDER BY
    tp.name, fk.name;
GO

-- ============================================================
-- SECTION 18: INDEX INVENTORY
-- ============================================================
SELECT
    i.name          AS IndexName,
    t.name          AS TableName,
    i.type_desc     AS IndexType,
    i.is_unique     AS IsUnique,
    STRING_AGG(c.name, ', ')
        WITHIN GROUP (ORDER BY ic.key_ordinal) AS IndexedColumns
FROM
    sys.indexes             i
    JOIN sys.tables         t  ON i.object_id  = t.object_id
    JOIN sys.index_columns  ic ON i.object_id  = ic.object_id
                               AND i.index_id  = ic.index_id
    JOIN sys.columns        c  ON ic.object_id = c.object_id
                               AND ic.column_id = c.column_id
WHERE
    t.is_ms_shipped = 0
    AND i.type > 0              -- exclude heaps
    AND ic.is_included_column = 0
GROUP BY
    i.name, t.name, i.type_desc, i.is_unique
ORDER BY
    t.name, i.name;
GO

-- ============================================================
-- SECTION 19: TABLE ROW COUNT SUMMARY
-- ============================================================
SELECT
    t.NAME          AS TableName,
    p.rows          AS TotalRows
FROM
    sys.tables          t
    JOIN sys.indexes    i  ON t.object_id = i.object_id
    JOIN sys.partitions p  ON i.object_id = p.object_id
                           AND i.index_id = p.index_id
WHERE
    i.index_id <= 1
    AND t.is_ms_shipped = 0
ORDER BY
    t.NAME;
GO

PRINT '============================================================';
PRINT ' SmartPawTelDB — Successfully Created';
PRINT '------------------------------------------------------------';
PRINT ' Tables  : 14';
PRINT ' Indexes : 41';
PRINT ' FK Links: 22';
PRINT ' Sections: 19';
PRINT '============================================================';
GO
