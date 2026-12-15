// On veut vérifier les données du formulaire
function validateRegistration(data) {
  if (!data || typeof data !== "object") {
    return "Données d'inscription invalides.";
  }

  const {fullName, email, password, confirmPassword} = data;

  if (typeof fullName !== "string" || !fullName.trim()) {
    return "Le nom est obligatoire.";
  }

  if (fullName.trim().length > 100) {
    return "Le nom ne doit pas dépasser 100 caractères.";
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (typeof email !== "string" || 
      !emailRegex.test(email.trim()) || 
      email.trim().length > 255
  ) {
    return "L'email est invalide.";
  }

  if (typeof password !== "string" || password.length < 8) {
    return "Le mot de passe doit contenir au moins 8 caractères.";
  }

  if (typeof confirmPassword !== "string" || confirmPassword !== password) {
    return "Les mots de passe ne correspondent pas.";
  }

  // Pour dire que toutes les validations ont réussies
  return null;
}

// permet à "server.js" et aux futurs tests d'utiliser cette fonction
module.exports = validateRegistration;

