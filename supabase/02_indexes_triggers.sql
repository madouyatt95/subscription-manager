-- PARTIE 2 : INDEXES ET TRIGGERS (Exécutez après la partie 1)

CREATE INDEX idx_abonnement_client ON abonnement(client_id);
CREATE INDEX idx_abonnement_produit ON abonnement(produit_id);
CREATE INDEX idx_abonnement_prochaine_echeance ON abonnement(prochaine_echeance);
CREATE INDEX idx_abonnement_statut ON abonnement(statut);
CREATE INDEX idx_paiement_abonnement ON paiement(abonnement_id);
CREATE INDEX idx_paiement_statut ON paiement(statut);
CREATE INDEX idx_paiement_date_echeance ON paiement(date_echeance);
CREATE INDEX idx_notification_date_prevue ON notification(date_prevue);
CREATE INDEX idx_notification_statut ON notification(statut);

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
