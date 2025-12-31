import {
    addMonths,
    addYears,
    format,
    parseISO,
    differenceInDays,
    isAfter,
    isBefore,
    startOfDay,
} from 'date-fns';
import { fr } from 'date-fns/locale';
import { TypeAbonnement, Abonnement, Produit } from '@/types/database';

/**
 * Format a date for display in French locale
 */
export function formatDate(date: string | Date, formatStr: string = 'dd/MM/yyyy'): string {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return format(d, formatStr, { locale: fr });
}

/**
 * Format a date for API (ISO string)
 */
export function toISODate(date: Date): string {
    return format(date, 'yyyy-MM-dd');
}

/**
 * Calculate the end date based on subscription type
 */
export function calculateDateFin(
    dateDebut: Date,
    type: TypeAbonnement,
    dateFinFixe?: Date
): Date {
    switch (type) {
        case 'mensuel':
            return addMonths(dateDebut, 1);
        case 'annuel':
            return addYears(dateDebut, 1);
        case 'date_fixe':
            if (!dateFinFixe) throw new Error('date_fixe requires dateFinFixe');
            return dateFinFixe;
        default:
            throw new Error(`Unknown type: ${type}`);
    }
}

/**
 * Calculate the next renewal date
 */
export function calculateProchaineEcheance(
    dateFin: Date,
    type: TypeAbonnement
): Date | null {
    // Date fixe subscriptions don't renew
    if (type === 'date_fixe') return null;

    // Next renewal is 1 day after current end date
    return startOfDay(dateFin);
}

/**
 * Get the price for a subscription based on type
 */
export function getPrixAbonnement(produit: Produit, type: TypeAbonnement): number {
    switch (type) {
        case 'mensuel':
            return produit.prix_mensuel ?? 0;
        case 'annuel':
            return produit.prix_annuel ?? 0;
        case 'date_fixe':
            return produit.prix_forfait ?? 0;
        default:
            return 0;
    }
}

/**
 * Calculate days until/since a date
 * Positive = future, Negative = past
 */
export function getDaysFromNow(date: string | Date): number {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return differenceInDays(startOfDay(d), startOfDay(new Date()));
}

/**
 * Get urgency level based on days until expiration
 */
export function getUrgence(jours: number): 'haute' | 'moyenne' | 'basse' {
    if (jours <= 1) return 'haute';
    if (jours <= 3) return 'moyenne';
    return 'basse';
}

/**
 * Check if subscription is expiring soon (within N days)
 */
export function isExpiringSoon(abonnement: Abonnement, days: number = 7): boolean {
    if (!abonnement.prochaine_echeance) return false;
    const daysUntil = getDaysFromNow(abonnement.prochaine_echeance);
    return daysUntil >= 0 && daysUntil <= days;
}

/**
 * Check if subscription is overdue
 */
export function isOverdue(abonnement: Abonnement): boolean {
    if (!abonnement.prochaine_echeance) return false;
    return getDaysFromNow(abonnement.prochaine_echeance) < 0;
}

/**
 * Format amount as EUR currency
 */
export function formatMontant(montant: number): string {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR',
    }).format(montant);
}

/**
 * Get display label for subscription type
 */
export function getTypeLabel(type: TypeAbonnement): string {
    const labels: Record<TypeAbonnement, string> = {
        mensuel: 'Mensuel',
        annuel: 'Annuel',
        date_fixe: 'Forfait',
    };
    return labels[type];
}

/**
 * Get display label for payment status
 */
export function getStatutPaiementLabel(statut: string): string {
    const labels: Record<string, string> = {
        en_attente: 'En attente',
        paye: 'Payé',
        partiel: 'Partiel',
        annule: 'Annulé',
    };
    return labels[statut] ?? statut;
}

/**
 * Get display label for subscription status
 */
export function getStatutAbonnementLabel(statut: string): string {
    const labels: Record<string, string> = {
        actif: 'Actif',
        en_pause: 'En pause',
        annule: 'Annulé',
        expire: 'Expiré',
    };
    return labels[statut] ?? statut;
}

/**
 * Render a message template with variables
 */
export function renderTemplate(
    template: string,
    variables: Record<string, string | number>
): string {
    let result = template;
    for (const [key, value] of Object.entries(variables)) {
        result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(value));
    }
    return result;
}
