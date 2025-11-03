-- Migration vers le nouveau schéma avec code à 3 chiffres

-- Ajouter les nouvelles colonnes
ALTER TABLE transactions ADD COLUMN paymentChannel ENUM('app', 'ussd', 'sms', 'cash') DEFAULT 'app' NOT NULL;
ALTER TABLE transactions ADD COLUMN status ENUM('created', 'paid', 'parked', 'returned', 'cancelled', 'expired') DEFAULT 'created' NOT NULL;
ALTER TABLE transactions ADD COLUMN phoneNumber VARCHAR(20);
ALTER TABLE transactions ADD COLUMN ticketCode VARCHAR(3) UNIQUE;
ALTER TABLE transactions ADD COLUMN parkedAt TIMESTAMP;
ALTER TABLE transactions ADD COLUMN returnedAt TIMESTAMP;
ALTER TABLE transactions ADD COLUMN parkedBy INT;
ALTER TABLE transactions ADD COLUMN returnedBy INT;
ALTER TABLE transactions ADD COLUMN paidAt TIMESTAMP;

-- Migrer les données existantes
UPDATE transactions SET 
  status = CASE 
    WHEN paymentStatus = 'completed' THEN 'paid'
    WHEN paymentStatus = 'pending' THEN 'created'
    WHEN paymentStatus = 'failed' THEN 'cancelled'
  END,
  ticketCode = LPAD(FLOOR(RAND() * 1000), 3, '0'),
  paidAt = CASE WHEN paymentStatus = 'completed' THEN createdAt END,
  parkedAt = depositedAt,
  returnedAt = retrievedAt,
  parkedBy = validatedBy,
  paymentChannel = CASE 
    WHEN paymentMethod = 'especes' THEN 'cash'
    ELSE 'app'
  END;

-- Mettre à jour paymentMethod pour 'cash'
UPDATE transactions SET paymentMethod = 'cash' WHERE paymentMethod = 'especes';

-- Supprimer les anciennes colonnes
ALTER TABLE transactions DROP COLUMN paymentStatus;
ALTER TABLE transactions DROP COLUMN ticketNumber;
ALTER TABLE transactions DROP COLUMN vehiclePlate;
ALTER TABLE transactions DROP COLUMN vehicleDescription;
ALTER TABLE transactions DROP COLUMN depositedAt;
ALTER TABLE transactions DROP COLUMN retrievedAt;
ALTER TABLE transactions DROP COLUMN validatedAt;
ALTER TABLE transactions DROP COLUMN validatedBy;

-- Créer les nouvelles tables
CREATE TABLE IF NOT EXISTS agents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  parkingId INT NOT NULL,
  pin VARCHAR(4) NOT NULL,
  isActive BOOLEAN DEFAULT TRUE NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS agentEvents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  agentId INT NOT NULL,
  transactionId INT,
  eventType ENUM('login', 'park', 'return', 'cancel', 'offline_sync') NOT NULL,
  metadata TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Ajouter le rôle parqueur si pas déjà présent
ALTER TABLE users MODIFY COLUMN role ENUM('user', 'admin', 'parqueur') DEFAULT 'user' NOT NULL;
