// Pour charger les variables d'environnement à partir du fichier .env
require('dotenv').config();

// Pour créer un gestionnaire de connexion à la base de données
const { Pool } = require('pg');

const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

// Pour permettre aux autres fichiers JS d'utiliser cette connexion à la base de données
module.exports = pool;

