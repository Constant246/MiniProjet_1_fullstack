// On récupère le Framework 'Express'
const express = require("express");
const path = require("path");
// Importation du module hashage
const argon2 = require("argon2");

// Pour les SESSIONS (si on veut garder l'utilisateur connecté après la connexion)
const session = require("express-session");
const pgSession = require("connect-pg-simple")(session);

// On crée notre application 'Express'
const app = express();
const PORT = process.env.PORT || 3000;

// On va importer notre connexion à la base de données PostgreSQL
const pool = require("./db");

// Permet à Express de lire les requètes JSON
app.use(express.json());

// Coniguration du Middleware pour les sessions
app.use(session({
    store: new pgSession({
        pool: pool,                    // Connexion à la base de données PostgreSQL
        tableName: 'user_sessions',    // Nom de la table pour stocker les sessions
        createTableIfMissing: true     
    }),

    secret: process.env.SESSION_SECRET, // Clé secrète ajoutée dans .env 

    resave: false,                     // Ne pas sauvegarder la session si elle n'a pas été modifiée
    saveUninitialized: false,          // Eviter de créer une session vide pour chaque utilisateur

    cookie: {
        httpOnly: true,                // Empêche l'accès au cookie via JavaScript côté client
        secure: false,                 // Mettre à true si on utilise HTTPS
        sameSite: 'lax',               // Limite certains envois de cookies entre sites
        maxAge: 1000 * 60 * 60 * 24    // Durée de vie du cookie (1 jour)
    }
    
}));

// =======================================================
// Middlewares d'AUTHENTIFICATION
// =======================================================
function requireAuth(req, res, next){
    // Vérifie si l'utilisateur est connecté (si une session existe)
    if (!req.session.userId){
        return res.status(401).json({message: "Accès non autorisé. Veuillez vous connecter !"});
    }

    // Une fois l'utilisateur authentifié, on continue
    // next() : permet à Express de poursuivre le traitement de la requète.
    next();
}

// Test de la route protégée par le middleware requireAuth
app.get("/protected", requireAuth, (req, res) => {
    return res.status(200).json({ 
        message: "Vous avez accès à cette route protégée.", 
        userId: req.session.userId
    });
});

// =========================================================
// ROUTE DASHBOARD
// =========================================================
app.get("/dashboard", (req, res) => {
    // On vérifie si l'utilisateur est connecté
    if (!req.session.userId) {
        return res.redirect("/");
    }

    // Pour empecher la mise en cache de la page
    res.set({
        "Cache-Control": "no-store, no-cache, must-revalidate, private",
        "Pragma": "no-cache",
        "Expires": "0"
    });

    // Afficher le Dashboard si la session existe
    res.sendFile(path.join(__dirname, "private", "dashboard.html"));
});

// Permet à Express de servir le frontend
/* Pour dire pars du dossier ou se trouve 'server.js', puis remonter d'un niveau : 
autrement dit, on accède au dossier parent (accès au frontend) */
app.use(express.static(path.join(__dirname, "..", "public")));

// Notre première route
app.get("/", (req, res) =>{
    // réponse JSON envoyé
    res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

// =======================================================
// VALIDATION DES DONNÉES D'INSCRIPTION
// =======================================================

// Pour que le serveur vérifie la confirmation du mot de passe dans le Backend
function validateRegistration(data) {
    if (!data || typeof data !== "object") {
        return "Données d'inscription invalides.";
    }

    const { fullName, email, password, confirmPassword } = data;

    // Vérification du nom
    if (typeof fullName !== "string" || !fullName.trim()) {
        return "Le nom est Obligatoire.";
    }

    if (fullName.trim().length > 100){
        return "Le nom ne doit pas dépasser 100 caractères.";
    }

    // Vérification de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (typeof email !== "string" || !emailRegex.test(email.trim()) || email.trim().length > 255) {
        return "L'email est invalide.";
    }

    // Vérification du mot de passe
    if (typeof password !== "string" || password.length < 8) {
        return "Le mot de passe doit contenir au moins 8 caractères.";
    }

    // Vérification de la confirmation du mot de passe
    if (typeof confirmPassword !== "string" || password !== confirmPassword) {
        return "Les mots de passe ne correspondent pas.";
    }

    // Si toutes les validations passent, on retourne null (aucune erreur)
    return null; 
}
// =======================================================
// ROUTE D'INSCRIPTION
// =======================================================

app.post("/register", async (req, res) =>{
    console.log("====== Register ===");

    // req.body : les données deviennent accessibles
    // Pour récupérer les données envoyées par le client
    const userData = req.body;

    // Validation des données d'inscription
    const validationError = validateRegistration(userData);

    if (validationError) {
        // Si la requête envoyée par le client n'est pas valide
        return res.status(400).json({ message: validationError });
    }


    try {
        // Normalisation de l'email (en minuscules et sans espaces)
        const email = userData.email.trim().toLowerCase();

        // Hashage du mot de passe avec Argon2
        const passwordHash = await argon2.hash(userData.password);

        // Enregistrement dans PostgreSQL
        const result = await pool.query(
            `INSERT INTO users (full_name, email, password_hash) VALUES ($1, $2, $3)
            RETURNING id, full_name, email, created_at`,
            [userData.fullName.trim(), email, passwordHash]
        );

        // Récupération de l'utilisateur créé
        const newUser = result.rows[0];

        console.log("Nouvel utilisateur enregistré :");

        return res.status(201).json({
            message: "Inscription réussie.",
            user: {
                id: newUser.id,
                fullName: newUser.full_name,
                email: newUser.email,
                createdAt: newUser.created_at
            }
        });

    } catch (error) {
        // Email déjà utilisé (erreur de contrainte unique)
        if (error.code === '23505') {
            return res.status(409).json({
                message: "Cet email est déjà utilisé.",
            });
        }

        console.error("Erreur lors de l'inscription :", error.message);
        return res.status(500).json({
            message: "Erreur interne du serveur lors de l'inscription.",
        });
    }

});

// =======================================================
// ROUTE DE CONNEXION
// =======================================================
app.post("/login", async (req, res) => {
    console.log("====== Login ===");

    try {
        // Récupération des données envoyées par le client (frontend)
        const { email, password } = req.body || {};

        // Vérification des champs requis
        if (typeof email !== "string" || typeof password !== "string"
            || !email.trim() || !password
        ) {
            return res.status(400).json({
                message: "Email et mot de passe sont requis.",
            });
        }

        // Recherche de l'utilisateur dans PostgreSQL
        const result = await pool.query(
            `SELECT id, full_name, email, password_hash FROM users WHERE email = $1`,
            [email.trim().toLowerCase()]
        );

        // Vérification si l'utilisateur existe
        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect.",
            });
        }

        const user = result.rows[0];

        // Vérification du mot de passe avec Argon2
        const isPasswordValid = await argon2.verify(user.password_hash, password);

        // Si le mot de passe est incorrect
        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Email ou mot de passe incorrect.",
            });
        }

        // Stockage de l'utilisateur dans la session
        req.session.userId = user.id;

        // Pour  sauvegarder les infos de sessions dans PostgreSQL
        req.session.save((err) => {
            if (err) {
                console.error("Erreur lors de la sauvegarde de la session :", err.message);

                return res.status(500).json({
                    message: "Impossible de créer la session utilisateur.",
                });
            }

            // Réponse JSON pour indiquer que la connexion a réussi
            return res.status(200).json({
                message: "Connexion réussie.",
                user: {
                    id: user.id,
                    fullName: user.full_name,
                    email: user.email,
                },
            });
        });
    } catch (error) {
        console.error("Erreur lors de la connexion :", error.message);
        return res.status(500).json({
            message: "Erreur interne du serveur lors de la connexion.",
        });
    }
});

// =======================================================
// ROUTE pour savoir si l'utilisateur est connecté
// =======================================================
app.get("/check-session", async (req, res) => {
    // Pour éviter la mise en cache des informations de sessions
    res.set("Cache-Control", "no-store");
    // Vérifier si une session utilisateur existe
    if (!req.session.userId) {
        return res.status(401).json({ message: "Utilisateur non connecté." });
    }

    try {
        // Récupérer les informations de l'utilisateur depuis la base de données
        const result = await pool.query(
            `SELECT id, full_name, email FROM users WHERE id = $1`,
            [req.session.userId]
        );

        // Vérification si l'utilisateur existe toujours
        if (result.rows.length === 0) {
            return req.session.destroy(() => {
                res.status(401).json({message: "Session invalide."});
            });
        }

        const user = result.rows[0];

        return res.status(200).json({
            message: "Utilisateur connecté.",
            user: {
                id: user.id,
                fullName: user.full_name,
                email: user.email,
            }
        });
    } catch (error) {
        console.error("Erreur lors de la vérification de la session :", error.message);
        return res.status(500).json({
            message: "Erreur interne du serveur lors de la vérification de la session.",
        });
    }
    
});

// ======================================================================
// ROUTE POUR INTERROGER POSTGRESQL par le backend
// ======================================================================
app.get("/api/dashboard/stats", async (req, res) => {
    // Vérifier que l'utilisateur est connecté
    if (!req.session.userId) {
        return res.status(401).json({
            message: "Accès non autorisé !",
        });
    }

    try {
        // Compter les utilisateurs dans PostgreSQL
        const result = await pool.query(`
            SELECT 
                COUNT(*) AS total_user, 
                COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') 
                AS new_users, 
                (
                   SELECT COUNT(*)
                   FROM user_sessions
                   WHERE expire > CURRENT_TIMESTAMP
                   AND sess::jsonb ? 'userId'
                ) AS active_sessions

            FROM users
            `);

        res.json({
            totalUsers: Number(result.rows[0].total_user),
            newUsers: Number(result.rows[0].new_users),
            activeSessions: Number(result.rows[0].active_sessions)
        });
    } catch (error) {
        console.error("Erreur lors de la récupération des statistiques", error);

        res.status(500).json({
            message: "Impossible de récupérer les statistiques !"
        });
    }
});

// ======================================================================
// ROUTE POUR GRAPHIQUE
// ======================================================================
app.get("/api/dashboard/growth", async (req, res) =>{
    // Vérifier que l'utilisateur est connecté
    if (!req.session.userId) {
        return res.status(401).json({
            message: "Accès non autorisé !"
        });
    }

    // Récupère la période envoyé par javascript
    const period = req.query.period;

    try {
        let result;

        if (period === "months") {
            result = await pool.query(`
            SELECT
                TO_CHAR(month_series.month, 'Mon YYYY') AS month, 
                COUNT(u.id)::INTEGER AS total
            FROM generate_series(
                date_trunc('month', CURRENT_TIMESTAMP) - INTERVAL '11 months',
                date_trunc('month', CURRENT_TIMESTAMP),
                INTERVAL '1 month'
            ) AS month_series(month)

            LEFT JOIN users u
                ON u.created_at >= month_series.month
                AND u.created_at < month_series.month + INTERVAL '1 month'

            GROUP BY month_series.month
            ORDER BY month_series.month;
        `);

        } else if(period === "years") {
            result = await pool.query(`
            SELECT
                TO_CHAR(year_series.year,  'YYYY') AS month, 
                COUNT(u.id)::INTEGER AS total
            FROM generate_series(
                date_trunc('year', CURRENT_TIMESTAMP) - INTERVAL '7 years',
                date_trunc('year', CURRENT_TIMESTAMP),
                INTERVAL '1 year'
            ) AS year_series(year)

            LEFT JOIN users u
                ON u.created_at >= year_series.year
                AND u.created_at < year_series.year + INTERVAL '1 year'

            GROUP BY year_series.year
            ORDER BY year_series.year;
        `);

        } else {
            return res.status(400).json({
                message: "Période invalide."
            });
        }

        res.json({
            growth: result.rows
        });

    } catch(error) {
        console.error("Erreur lors de la récupération de la croissance", error);

        res.status(500).json({
            message: "Impossible de récupérer les données du graphique."
        });
    }

});

// =======================================================================
// ROUTE DE DÉCONNEXION
// =======================================================================
app.post("/logout", (req, res) =>{
    // Détruire la session utilisateur coté serveur 
    req.session.destroy((err) => {
        if (err) {
            console.error("Erreur lors de la déconnexion :", err.message);

            return res.status(500).json({
                message: "Erreur interne du serveur lors de la déconnexion."
            });
        }

        // Demande au navigateur de Supprimer le cookie de session 
        res.clearCookie("connect.sid");

        return res.status(200).json({
            message: "Déconnexion réussie."
        });
    });
});

// =======================================================
// Lancement du serveur
// =======================================================
app.listen(PORT, () =>{
    console.log(`Server running on http://localhost:${PORT}`);
});


