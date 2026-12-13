// L'objectif de ce fichier est de tester une mauvaise requète avec un mot de passe trop court.

async function testRegistration() {
    try {
        // fecth : envoie une requête HTTP au backend
        const response = await fetch('http://localhost:3000/register', {
            // pour appeller la route 'app.post('/register', ...);'
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            // pour transformer les données JS en JSON
            body: JSON.stringify({
                fullName: 'Jean Dupont',
                email: 'jean@gmail.com',
                password: '123',
                confirmPassword: '123'
            })
        });

        const result = await response.json();

        console.log("Status HTTP:", response.status);
        console.log("Réponse du serveur :", result);

    } catch (error) {
        console.error('Erreur de connexion :', error.message);
    }
}

testRegistration();

