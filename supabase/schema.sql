-- Subscription Manager PWA - Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- TABLES
-- =============================================

-- Produits (YouTube Premium, Gemini, ChatGPT)
CREATE TABLE produit (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nom VARCHAR(100) NOT NULL,
    prix_mensuel DECIMAL(10,2),
    prix_annuel DECIMAL(10,2),
    prix_forfait DECIMAL(10,2),
    devise CHAR(3) DEFAULT 'EUR',
    actif BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Clients
CREATE TABLE client (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    telephone VARCHAR(20) NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Abonnements
CREATE TYPE type_abonnement AS ENUM ('mensuel', 'annuel', 'date_fixe');
CREATE TYPE statut_abonnement AS ENUM ('actif', 'en_pause', 'annule', 'expire');

CREATE TABLE abonnement (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES client(id) ON DELETE CASCADE,
    produit_id UUID NOT NULL REFERENCES produit(id) ON DELETE RESTRICT,
    type type_abonnement NOT NULL,
    statut statut_abonnement DEFAULT 'actif',
    date_debut DATE NOT NULL,
    date_fin DATE NOT NULL,
    prochaine_echeance DATE,
    montant DECIMAL(10,2) NOT NULL,
    notes TEXT,
    pause_jusqu_a DATE,
    motif_annulation TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Paiements
CREATE TYPE mode_paiement AS ENUM ('virement', 'paypal', 'revolut');
CREATE TYPE statut_paiement AS ENUM ('en_attente', 'paye', 'partiel', 'annule');

CREATE TABLE paiement (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    abonnement_id UUID NOT NULL REFERENCES abonnement(id) ON DELETE CASCADE,
    montant_attendu DECIMAL(10,2) NOT NULL,
    montant_recu DECIMAL(10,2),
    date_echeance DATE NOT NULL,
    date_paiement DATE,
    mode mode_paiement,
    statut statut_paiement DEFAULT 'en_attente',
    reference VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Templates de messages
CREATE TYPE type_template AS ENUM ('renouvellement', 'relance', 'confirmation');

CREATE TABLE message_template (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nom VARCHAR(100) NOT NULL,
    type type_template NOT NULL,
    contenu TEXT NOT NULL,
    variables JSONB DEFAULT '[]',
    actif BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Règles d'alertes
CREATE TABLE alerte_regle (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    produit_id UUID REFERENCES produit(id) ON DELETE CASCADE,
    jours_avant INT NOT NULL, -- Négatif = avant échéance, Positif = après
    heure_envoi TIME DEFAULT '09:00',
    actif BOOLEAN DEFAULT true,
    template_id UUID REFERENCES message_template(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notifications
CREATE TYPE statut_notification AS ENUM ('planifiee', 'envoyee', 'echec', 'annulee');

CREATE TABLE notification (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    abonnement_id UUID NOT NULL REFERENCES abonnement(id) ON DELETE CASCADE,
    alerte_regle_id UUID REFERENCES alerte_regle(id) ON DELETE SET NULL,
    date_prevue TIMESTAMPTZ NOT NULL,
    date_envoyee TIMESTAMPTZ,
    statut statut_notification DEFAULT 'planifiee',
    retry_count INT DEFAULT 0,
    contenu TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Push Subscriptions
CREATE TABLE push_subscription (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    endpoint TEXT NOT NULL UNIQUE,
    keys_p256dh TEXT NOT NULL,
    keys_auth TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Historique relances
CREATE TABLE historique_relance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES client(id) ON DELETE CASCADE,
    abonnement_id UUID REFERENCES abonnement(id) ON DELETE SET NULL,
    type VARCHAR(50) NOT NULL,
    canal VARCHAR(50), -- whatsapp, email, sms
    contenu TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit Log
CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entite VARCHAR(50) NOT NULL,
    entite_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL,
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- INDEXES
-- =============================================

CREATE INDEX idx_abonnement_client ON abonnement(client_id);
CREATE INDEX idx_abonnement_produit ON abonnement(produit_id);
CREATE INDEX idx_abonnement_prochaine_echeance ON abonnement(prochaine_echeance);
CREATE INDEX idx_abonnement_statut ON abonnement(statut);
CREATE INDEX idx_paiement_abonnement ON paiement(abonnement_id);
CREATE INDEX idx_paiement_statut ON paiement(statut);
CREATE INDEX idx_paiement_date_echeance ON paiement(date_echeance);
CREATE INDEX idx_notification_date_prevue ON notification(date_prevue);
CREATE INDEX idx_notification_statut ON notification(statut);

-- =============================================
-- TRIGGERS
-- =============================================

-- Auto update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_client_updated_at
    BEFORE UPDATE ON client
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_produit_updated_at
    BEFORE UPDATE ON produit
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_abonnement_updated_at
    BEFORE UPDATE ON abonnement
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_paiement_updated_at
    BEFORE UPDATE ON paiement
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =============================================
-- SEED DATA
-- =============================================

-- Produits initiaux
INSERT INTO produit (nom, prix_mensuel, prix_annuel, prix_forfait, devise) VALUES
('YouTube Premium', 5.00, 50.00, NULL, 'EUR'),
('Gemini', NULL, 20.00, NULL, 'EUR'),
('ChatGPT', 5.00, NULL, 80.00, 'EUR');

-- Règles d'alertes par défaut
INSERT INTO alerte_regle (produit_id, jours_avant, heure_envoi) VALUES
(NULL, -7, '09:00'),   -- J-7 global
(NULL, -3, '09:00'),   -- J-3 global
(NULL, -1, '09:00'),   -- J-1 global
(NULL, 0, '09:00'),    -- Jour J global
(NULL, 3, '09:00'),    -- J+3 relance global
(NULL, 7, '09:00');    -- J+7 relance global

-- Templates de messages par défaut
INSERT INTO message_template (nom, type, contenu, variables) VALUES
('Renouvellement J-7', 'renouvellement', 
 'Bonjour {prenom},

Votre abonnement {produit} arrive à échéance le {date_fin}.

Montant du renouvellement : {montant}€

Merci de procéder au paiement pour continuer à bénéficier du service.

Cordialement', 
 '["prenom", "produit", "date_fin", "montant"]'),

('Relance impayé', 'relance',
 'Bonjour {prenom},

Je me permets de vous relancer concernant le paiement de votre abonnement {produit}.

Montant dû : {montant}€
Échéance dépassée depuis : {jours_retard} jours

Merci de régulariser votre situation dès que possible.

Cordialement',
 '["prenom", "produit", "montant", "jours_retard"]'),

('Confirmation paiement', 'confirmation',
 'Bonjour {prenom},

Votre paiement de {montant}€ pour {produit} a bien été reçu.

Période : {date_debut} au {date_fin}

Merci pour votre confiance !

Cordialement',
 '["prenom", "produit", "montant", "date_debut", "date_fin"]');

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================

-- Enable RLS on all tables
ALTER TABLE client ENABLE ROW LEVEL SECURITY;
ALTER TABLE produit ENABLE ROW LEVEL SECURITY;
ALTER TABLE abonnement ENABLE ROW LEVEL SECURITY;
ALTER TABLE paiement ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_template ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerte_regle ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_subscription ENABLE ROW LEVEL SECURITY;
ALTER TABLE historique_relance ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Policies for authenticated users (admin unique)
CREATE POLICY "Admin full access client" ON client FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access produit" ON produit FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access abonnement" ON abonnement FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access paiement" ON paiement FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access message_template" ON message_template FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access alerte_regle" ON alerte_regle FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access notification" ON notification FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access push_subscription" ON push_subscription FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access historique_relance" ON historique_relance FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin full access audit_log" ON audit_log FOR ALL USING (auth.role() = 'authenticated');
