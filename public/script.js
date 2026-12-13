// ======================================================
// 1. SELECTION DES ELEMENTS DU DOM
// ======================================================

// ----- Login -----
// Gestion de la soumission du formulaire (Login)
const loginForm = document.getElementById('loginForm');
const passwordInput = document.getElementById('password');
const passwordToggle = document.getElementById('passwordToggle');
const emailInput = document.getElementById('email');

// Lorsque l'utilisateur est connecté, on va afficher son nom dans la page
const userArea = document.getElementById('userArea');
const userName = document.getElementById('userName');
const lougoutButton = document.getElementById('logoutButton');

// ----- Register -----
const registerForm = document.getElementById('registerForm');
const fullNameInput = document.getElementById('fullName');
const registerEmailInput = document.getElementById('registerEmail');
const registerPasswordInput = document.getElementById('registerPassword');
const confirmPasswordInput = document.getElementById('confirmPassword');
const registerPasswordToggle = document.getElementById('registerPasswordToggle');

// ----- Password Strength -----
// DOM pour le mot de passe fort ou faible
const strengthProgress = document.getElementById('strengthProgress');
const strengthText = document.getElementById('strengthText');

// ----- Message d'erreur -----
// Pour afficher les erreurs s'il y en a
const nameError = document.getElementById('nameError');
const emailError = document.getElementById('emailError');
const passwordError = document.getElementById('passwordError');
const confirmPasswordError = document.getElementById('confirmPasswordError');

// ----- Navigateur -----
// Récupération des éléments du DOM (nos deux boutons et les pages)
const loginPage = document.getElementById('loginPage');
const registerPage = document.getElementById('registerPage');
// Récupération des boutons pour basculer entre les pages
const registerButton = document.getElementById('registerButton');
const backToLogin = document.getElementById('backToLogin');

// ----- Message de succès ou d'erreur -----
const registerMessage = document.getElementById('registerMessage');

// ==============================================================
// FONCTIONS UTILITAIRES
// ==============================================================

/* On va créer une fonction pour nos classes d'erreur et de succès */
function setInputState(input, state) {

    input.classList.remove('input-error');
    input.classList.remove('input-succes');

    if (state === "error"){
        input.classList.add('input-error');
    }

    if (state === "succes"){
        input.classList.add('input-succes');
    }
}


// ======================================================================
// FONCTIONS DE VALIDATION
// ======================================================================
/* On va maintenant utiliser des fonctions pour éviter la répétition de code et par la suite, 
pouvoir réutiliser ces fonctions pour d'autres champs si nécessaire.
*/

// Ajout du paramètre, pour le 'submit'

function validateFullName(showError = false) {
    const fullName = fullNameInput.value.trim();

    if (fullName === ""){
        
        setInputState(fullNameInput, "normal");

        // Si on clique sur le bouton 'submit' sans mettre le nom
        if (showError){
            nameError.textContent = " Please enter your full Name !";
            setInputState(fullNameInput, "error");
        } else {
            nameError.textContent = "";
        }

        return false;
    }
    // Si le nom est valide, on supprime le message d'erreur et la classe d'erreur
    nameError.textContent = "";
    setInputState(fullNameInput, "succes");
    
    return true;
}

function validateEmail(showError = false) {
    const email = registerEmailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Si le champ est vide
    if (email === ""){
        // On met 'registerEmailInput' dans l'état normal.
        setInputState(registerEmailInput, "normal");

        if (showError){
            emailError.textContent = " Entrer votre adresse email SVP ! ";
            // On met 'registerEmailInput' dans l'état 'error'.
            setInputState(registerEmailInput, "error");
        } else {
            emailError.textContent = "";
        }
        return false;
    }

    // Email incorrect
    if (!emailPattern.test(email)) {
        emailError.textContent = "Adresse e-mail invalide !";
        setInputState(registerEmailInput, "error");

        return false;
    }
    // Si l'e-mail est valide, on supprime le message d'erreur et la classe d'erreur
    emailError.textContent = "";
    setInputState(registerEmailInput, "succes");

    return true;
}

function validatePassword(showError = false) {
    const password = registerPasswordInput.value;

    // Si le champ est vide
    if (password === ""){
        // En mode normal
        setInputState(registerPasswordInput, "normal");

        // Lorsqu'on clique sur le bouton 'submit'
        if (showError){
            passwordError.textContent = "Please enter your password !";
            setInputState(registerPasswordInput, "error");
        } else {
            passwordError.textContent = "";
        }

        return false;
    }

    // Mot de passe assez court
    if (password.length < 8) {

        passwordError.textContent = "Le mot de passe doit faire au moins 8 caractères !";
        setInputState(registerPasswordInput, "error");

        return false;
    }

    // Si le mot de passe est valide, on supprime le message d'erreur et la classe d'erreur
    passwordError.textContent = "";
    setInputState(registerPasswordInput, "succes");

    return true;
}

function validateConfirmPassword(showError = false) {
    const password = registerPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (confirmPassword === ""){
        setInputState(confirmPasswordInput, "normal");

        if (showError){
            confirmPasswordError.textContent = "Please confirm your password !";
            setInputState(confirmPasswordInput, "error");
        } else {
            confirmPasswordError.textContent = "";
        }

        return false;
    }

    if (confirmPassword !== password) {
        confirmPasswordError.textContent = "Passwords do not match!";
        setInputState(confirmPasswordInput, "error");

        return false;
    }

    confirmPasswordError.textContent = "";
    setInputState(confirmPasswordInput, "succes");

    return true;
}

// ===================================================================== 
// FORCE DU MOT DE PASSE
// ====================================================================

// Fonction pour vérifier la force du mot de passe
function checkStrengthPassword() {
    const password = registerPasswordInput.value;

    let score = 0;

    // Critère 1 : longueur
    if (password.length >= 8){
        score++;
    }

    // Critère 2 : miniscule
    // .test(password) : test si l'expression correspond au contenu de password
    if (/[a-z]/.test(password)){
        score++;
    }

    // Critère 3 : Majuscule
    if (/[A-Z]/.test(password)){
        score++;
    }

    // Critère 4 : Chiffre
    if (/[0-9]/.test(password)){
        score++;
    }

    // Calcul du pourcentage
    const pourcentage = (score / 4) * 100;

    strengthProgress.style.width = pourcentage + "%";

    // Texte
    if (password === ""){
        strengthText.textContent = "";
    } else if (score <= 1){
        strengthText.textContent = "Weak";
    } else if (score <= 3){
        strengthText.textContent = "Medium";
    } else {
        strengthText.textContent = "Strong";
    }
}

// ==============================================================
// LES EVENEMENTS
// ==============================================================

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault(); // Empêche le rechargement de la page

    // Récupération des infos saisies
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    // Vérification des champs 
    if (email === "" || password === ""){
        alert("Please fill in all fields !");
        return;
    }

    try {
        // Envoi des données au backend avec fetch
        const response = await fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email: email, password: password })
        });

        // Récupération de la réponse du serveur
        const result = await response.json();

        if (!response.ok) {
            console.error('Erreur du serveur :', result.message);
            alert(result.message);
            return;
        }

        // Connexion réussie
        alert(result.message);
        console.log('Utilisateur connecté :', result.user);
    } catch (error) {
        console.error('Erreur de connexion :', error.message);
        alert("Impossible de se connecter au serveur !");
    }
});

passwordToggle.addEventListener('click', () => {
    // Le type 'password' cache le mot de passe, tandis que le type 'text' l'affiche
    if (passwordInput.type === 'password') {
        // Change the input type to text to show the password
        passwordInput.type = 'text';
        // Change the icon to indicate that the password is visible
        passwordToggle.textContent = "🙈";
    } else {
        passwordInput.type = 'password';
        passwordToggle.textContent = "👁️";
    }

});


registerPasswordToggle.addEventListener('click', () => {
    if (registerPasswordInput.type === 'password') {
        registerPasswordInput.type = 'text';
        registerPasswordToggle.textContent = "🙈";
    } else {
        registerPasswordInput.type = 'password';
        registerPasswordToggle.textContent = "👁️";
    }

});

// Validation en temps réel (en tapant, il vérifie si c'est correcte)
/* On a pas mis () : pour dire, exécute la fonction lorsque l'évènement arrivera 
Avec () : on lui aurait dit exécute la fonction maintenant.
*/
registerEmailInput.addEventListener('input', validateEmail);

fullNameInput.addEventListener('input', validateFullName);

registerPasswordInput.addEventListener('input', validatePassword);
registerPasswordInput.addEventListener('input', checkStrengthPassword);
registerPasswordInput.addEventListener('input', validateConfirmPassword);
confirmPasswordInput.addEventListener('input', validateConfirmPassword);


registerForm.addEventListener('submit', async (event) => {
    event.preventDefault(); // Empêche le rechargement de la page

    const validName = validateFullName(true);
    const validEmail = validateEmail(true);
    const validPassword = validatePassword(true);
    const validConfirmPassword = validateConfirmPassword(true);

    if (validName && validEmail && validPassword && validConfirmPassword) {
        // On va récupérer les valeurs avec un objet JS
        const userData = {
            fullName: fullNameInput.value.trim(),
            email: registerEmailInput.value.trim(),
            password: registerPasswordInput.value, 
            confirmPassword: confirmPasswordInput.value
        };

        try {
            // On va envoyer les données du navigateur au serveur avec fetch
            const response = await fetch('/register', {
            // On va envoyer les données au serveur avec la méthode POST
            method: 'POST',
                
            headers: {
                'Content-Type': 'application/json'
            },
            // Pour envoyer les données, on doit les convertir en JSON avec JSON.stringify()
            body: JSON.stringify(userData)
            });

            const result = await response.json();

            if (!response.ok) {
                console.error('Erreur du serveur :', result.message);
                registerMessage.className = "register-error";
                return;
            }
            registerMessage.textContent = result.message;
            registerMessage.className = "register-success";

        } catch (error) {
            registerMessage.textContent = "Impossible de se connecter au serveur !";
            registerMessage.className = "register-error";
        }
        
    }
});

/*
registerButton.addEventListener('click', () => {
    loginPage.style.display = 'none'; // Cache la page de connexion
    registerPage.style.display = 'block'; // Affiche la page d'inscription
});

// Gestion du bouton "Back to Login"
backToLogin.addEventListener('click', () => {
    registerPage.style.display = 'none'; // Cache la page d'inscription
    loginPage.style.display = 'block'; // Affiche la page de connexion
});
*/

// =================================================================
// NAVIGATION
// =================================================================

registerButton.addEventListener('click', () => {
    loginPage.classList.add('hidden'); // Cache la page de connexion
    registerPage.classList.remove('hidden'); // Affiche la page d'inscription
    registerPage.classList.remove('fade'); // Ajout de l'animation
    // Pour plus de certitude pour que l'animation se déclenche.
    void registerPage.offsetWidth; // Force le reflow pour que l'animation se déclenche
    registerPage.classList.add('fade'); // Ajout de l'animation
});

backToLogin.addEventListener('click', () => {
    registerPage.classList.add('hidden'); // Cache la page d'inscription
    loginPage.classList.remove('hidden'); // Affiche la page de connexion
    loginPage.classList.remove('fade'); // Ajout de l'animation
    void loginPage.offsetWidth; // Force le reflow pour que l'animation se déclenche
    loginPage.classList.add('fade'); // Ajout de l'animation
});

// On vérifie si un utilisateur est déjà connecté 
async function checkSession() {
    try {
        const response = await fetch("/check-session");

        if (!response.ok) {
            userArea.classList.add('hidden'); // Si pas connecté, on cache la div
            loginPage.classList.remove('hidden'); // Affiche la page de connexion
            registerPage.classList.add('hidden'); // Cache la page d'inscription
            return;
        }
        const result = await response.json();

        userName.textContent = result.user.fullName; // Affiche le nom de l'utilisateur
        
        // Afficher l'espace Utilisateur
        userArea.classList.remove('hidden'); // Affiche la div de l'utilisateur
        loginPage.classList.add('hidden'); // Cache la page de connexion
        registerPage.classList.add('hidden'); // Cache la page d'inscription

    } catch (error) {
        console.error("Erreur lors de la vérification de la session :", error);
    }
}

// Gestion de la déconnexion
logoutButton.addEventListener('click', async () => {
    try {
        const response = await fetch("/logout", {
            method: "POST",
        });

        const result = await response.json();

        if (response.ok) {
            alert(result.message);
            // Masquer l'espace utilisateur
            userArea.classList.add('hidden');

            // Afficher la page de connexion
            loginPage.classList.remove('hidden');
            registerPage.classList.add('hidden');
            
        } else {
            alert(result.message);
        }

    } catch (error) {
        console.error("Erreur lors de la déconnexion :", error);
    }
});

// Vérification de la session au chargement de la page
checkSession();


