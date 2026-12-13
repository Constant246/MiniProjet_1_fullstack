// Ce fichier a pour objectif de tester la connexion à PostgreSQL

// Pour importer notre connexion PostgreSQL.
const pool = require('./db');

// Fonction pour tester la connexion à la base de données
async function testConnection() {
    try {
        const result = await pool.query(
            "SELECT NOW() AS current_time, current_database() AS database_name"
        );

        console.log('Connexion à la base de données réussie !');
        console.log('Heure actuelle :', result.rows[0].current_time);
        console.log('Nom de la base de données :', result.rows[0].database_name);

    } catch (error) {
        console.error('Erreur lors de la connexion à la base de données :', error);
    } finally {
        // Fermer la connexion à la base de données
        await pool.end();
    }
}

// Appeler la fonction pour tester la connexion
testConnection();


