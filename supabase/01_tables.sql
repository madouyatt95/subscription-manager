-- PARTIE 1 : TABLES DE BASE (Exécutez ceci en premier)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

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

CREATE TABLE alerte_regle (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    produit_id UUID REFERENCES produit(id) ON DELETE CASCADE,
    jours_avant INT NOT NULL,
    heure_envoi TIME DEFAULT '09:00',
    actif BOOLEAN DEFAULT true,
    template_id UUID REFERENCES message_template(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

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

CREATE TABLE push_subscription (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    endpoint TEXT NOT NULL UNIQUE,
    keys_p256dh TEXT NOT NULL,
    keys_auth TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE historique_relance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES client(id) ON DELETE CASCADE,
    abonnement_id UUID REFERENCES abonnement(id) ON DELETE SET NULL,
    type VARCHAR(50) NOT NULL,
    canal VARCHAR(50),
    contenu TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entite VARCHAR(50) NOT NULL,
    entite_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL,
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
