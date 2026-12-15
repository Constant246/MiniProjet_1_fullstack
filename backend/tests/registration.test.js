// node:test = pour définir et exécuter des tests
const test = require("node:test");
// node:assert/strict = Comparer le résultat obtenu et celui attendu
const assert = require("node:assert/strict");

const validateRegistration = require("../validators/registration");

// Données utilisées comme base pour nos tests
const validData = {
    fullName: "Demo User", 
    email: "demo@example.com", 
    password: "StrongPass_2026!", 
    confirmPassword: "StrongPass_2026!"
};

// Test 1: inscription avec des données valides
test("Une inscription valide doit être acceptée", () => {
    assert.equal(validateRegistration(validData), null);
});

// Test 2: nom manquant
test("Un nom manquant doit être refusé", () => {
    const data = {...validData, fullName: ""};

    assert.equal(validateRegistration(data), "Le nom est obligatoire.");
});

// Test 3: adresse email invalide
test("Une adresse e-mail invalide doit être refusée", () => {
    const data = {...validData, email: "adresse-invalide"};

    assert.equal(validateRegistration(data), "L'email est invalide.");
});

// Test 4: Mot de passe trop court
test("Un mot de passe trop court doit être refusé", () => {
    const data = {...validData, password: "123", confirmPassword: "123"};

    assert.equal(validateRegistration(data), 
                 "Le mot de passe doit contenir au moins 8 caractères."
    );
});

// Test 5: mots de passe différents
test("Deux mots de passe différents doivent être refusés", () => {
    const data = {...validData, confirmPassword: "DifferentPass_2026!"};

    assert.equal(validateRegistration(data), "Les mots de passe ne correspondent pas.");
});

// Test 6: nom trop long
test("Un nom de plus de 100 caractères doit être refusé", () => {
    const data = {...validData, fullName: "A".repeat(101)};

    assert.equal(validateRegistration(data), "Le nom ne doit pas dépasser 100 caractères.");
});

// Test 7: données absentes
test("Des données absentes doivent être refusées", () => {
    assert.equal(validateRegistration(null), "Données d'inscription invalides.");
});

