// Database types for Subscription Manager
// Auto-generated from schema.sql

export type TypeAbonnement = 'mensuel' | 'annuel' | 'date_fixe';
export type StatutAbonnement = 'actif' | 'en_pause' | 'annule' | 'expire';
export type ModePaiement = 'virement' | 'paypal' | 'revolut';
export type StatutPaiement = 'en_attente' | 'paye' | 'partiel' | 'annule';
export type TypeTemplate = 'renouvellement' | 'relance' | 'confirmation';
export type StatutNotification = 'planifiee' | 'envoyee' | 'echec' | 'annulee';

export interface Client {
    id: string;
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    notes?: string | null;
    created_at: string;
    updated_at: string;
}

export interface Produit {
    id: string;
    nom: string;
    prix_mensuel?: number | null;
    prix_annuel?: number | null;
    prix_forfait?: number | null;
    devise: string;
    actif: boolean;
    created_at: string;
    updated_at: string;
}

export interface Abonnement {
    id: string;
    client_id: string;
    produit_id: string;
    type: TypeAbonnement;
    statut: StatutAbonnement;
    date_debut: string;
    date_fin: string;
    prochaine_echeance?: string | null;
    montant: number;
    notes?: string | null;
    pause_jusqu_a?: string | null;
    motif_annulation?: string | null;
    created_at: string;
    updated_at: string;
    // Relations (joined)
    client?: Client;
    produit?: Produit;
}

export interface Paiement {
    id: string;
    abonnement_id: string;
    montant_attendu: number;
    montant_recu?: number | null;
    date_echeance: string;
    date_paiement?: string | null;
    mode?: ModePaiement | null;
    statut: StatutPaiement;
    reference?: string | null;
    notes?: string | null;
    created_at: string;
    updated_at: string;
    // Relations (joined)
    abonnement?: Abonnement;
}

export interface MessageTemplate {
    id: string;
    nom: string;
    type: TypeTemplate;
    contenu: string;
    variables: string[];
    actif: boolean;
    created_at: string;
    updated_at: string;
}

export interface AlerteRegle {
    id: string;
    produit_id?: string | null;
    jours_avant: number;
    heure_envoi: string;
    actif: boolean;
    template_id?: string | null;
    created_at: string;
    // Relations
    produit?: Produit;
    template?: MessageTemplate;
}

export interface Notification {
    id: string;
    abonnement_id: string;
    alerte_regle_id?: string | null;
    date_prevue: string;
    date_envoyee?: string | null;
    statut: StatutNotification;
    retry_count: number;
    contenu?: string | null;
    created_at: string;
    // Relations
    abonnement?: Abonnement;
    alerte_regle?: AlerteRegle;
}

export interface PushSubscription {
    id: string;
    endpoint: string;
    keys_p256dh: string;
    keys_auth: string;
    created_at: string;
}

export interface HistoriqueRelance {
    id: string;
    client_id: string;
    abonnement_id?: string | null;
    type: string;
    canal?: string | null;
    contenu?: string | null;
    created_at: string;
    // Relations
    client?: Client;
    abonnement?: Abonnement;
}

export interface AuditLog {
    id: string;
    entite: string;
    entite_id: string;
    action: string;
    details?: Record<string, unknown> | null;
    created_at: string;
}

// Form types for creating/updating
export interface ClientForm {
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    notes?: string;
}

export interface AbonnementForm {
    client_id: string;
    produit_id: string;
    type: TypeAbonnement;
    date_debut: string;
    date_fin?: string; // Required for date_fixe, calculated otherwise
    montant: number;
    notes?: string;
}

export interface PaiementForm {
    abonnement_id: string;
    montant_attendu: number;
    date_echeance: string;
    montant_recu?: number;
    date_paiement?: string;
    mode?: ModePaiement;
    statut?: StatutPaiement;
    reference?: string;
    notes?: string;
}

// Dashboard types
export interface DashboardStats {
    totalClients: number;
    clientsActifs: number;
    abonnementsActifs: number;
    impayes: number;
    caMensuel: number;
    caAnnuel: number;
    renouvellements7j: number;
    tauxImpaye: number;
}

export interface EcheanceCalendrier {
    date: string;
    abonnements: Array<{
        id: string;
        client: Client;
        produit: Produit;
        montant: number;
        statut_paiement: StatutPaiement;
    }>;
}

export interface ActionATraiter {
    id: string;
    type: 'renouvellement' | 'impaye' | 'expire';
    client: Client;
    produit: Produit;
    abonnement_id: string;
    date_echeance: string;
    montant: number;
    jours: number; // Jours avant/après échéance
    urgence: 'haute' | 'moyenne' | 'basse';
}

// API Response types
export interface ApiResponse<T> {
    data: T | null;
    error: string | null;
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    pageSize: number;
}
