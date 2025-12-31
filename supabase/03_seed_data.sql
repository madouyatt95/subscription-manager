-- PARTIE 3 : DONNEES INITIALES (Exécutez après la partie 2)

INSERT INTO produit (nom, prix_mensuel, prix_annuel, prix_forfait, devise) VALUES
('YouTube Premium', 5.00, 50.00, NULL, 'EUR'),
('Gemini', NULL, 20.00, NULL, 'EUR'),
('ChatGPT', 5.00, NULL, 80.00, 'EUR');

INSERT INTO alerte_regle (produit_id, jours_avant, heure_envoi) VALUES
(NULL, -7, '09:00'),
(NULL, -3, '09:00'),
(NULL, -1, '09:00'),
(NULL, 0, '09:00'),
(NULL, 3, '09:00'),
(NULL, 7, '09:00');

INSERT INTO message_template (nom, type, contenu, variables) VALUES
('Renouvellement J-7', 'renouvellement', 
 'Bonjour {prenom}, votre abonnement {produit} arrive a echeance le {date_fin}. Montant: {montant} EUR', 
 '["prenom", "produit", "date_fin", "montant"]'),
('Relance impaye', 'relance',
 'Bonjour {prenom}, relance pour votre abonnement {produit}. Montant du: {montant} EUR. Retard: {jours_retard} jours',
 '["prenom", "produit", "montant", "jours_retard"]'),
('Confirmation paiement', 'confirmation',
 'Bonjour {prenom}, paiement de {montant} EUR pour {produit} recu. Periode: {date_debut} au {date_fin}',
 '["prenom", "produit", "montant", "date_debut", "date_fin"]');
