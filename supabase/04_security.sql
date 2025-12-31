-- PARTIE 4 : SECURITE RLS (Exécutez après la partie 3)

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
