// =================================================================== 
// RECUPERATION DES ELEMENTS HTML
// ===================================================================
const userName = document.getElementById("userName");
const welcomeName = document.getElementById("welcomeName");
const logoutbutton = document.getElementById("logoutButton");
const growthTitle = document.getElementById("growthTitle");
const growthSubtitle = document.getElementById("growthSubtitle");

const chartTooltip = document.getElementById("chartTooltip");
const tooltipPeriod = document.getElementById("tooltipPeriod");
const tooltipValue = document.getElementById("tooltipValue");

const chartLoading = document.getElementById("chartLoading");
const chartError = document.getElementById("chartError");
const retryChartButton = document.getElementById("retryChartButton");

// ==================================================================
// VERIFICATION DE LA SESSION
// ==================================================================
async function checkDashboardSession() {
    try {
        const response = await fetch("/check-session");

        // Si l'utilisateur n'est pas connecté
        if (!response.ok) {
            window.location.replace("/");
            return;
        }

        // Récupération des infos de l'utilisateur
        const result = await response.json();
        const fullName = result.user.fullName;

        // Affichage du nom dans le Dashboard
        userName.textContent = fullName;
        welcomeName.textContent = fullName;
    } catch (error) {
        console.error("Erreur lors de la vérification de la session :", error);
    }
}

// ==================================================================
// Ajout du nombre d'utilisateur
// ==================================================================
async function loadDashboardStats(){
    const totalUsers = document.getElementById('totalUsers');
    const newUsers = document.getElementById('newUsers');
    const activeSessions = document.getElementById('activeSessions');

    try {
        // fetch() : pour interroger notre route
        const response = await fetch('/api/dashboard/stats');

        if (!response.ok) {
            throw new Error("Impossible de récupérer les statistiques");
        }

        // Pour transformer la réponse en objet Javascript.
        const stats = await response.json();

        // Affiche le total des utilisateurs
        totalUsers.textContent = stats.totalUsers;

        // Affiche le nombre d'inscrits au cours des 30 derniers jours
        newUsers.textContent = stats.newUsers;

        // Affiche le nombre de sessions actives
        activeSessions.textContent = stats.activeSessions;

    } catch (error){
        console.error("Erreur lors du chargement des statistiques", error);
    }
}

// ==================================================================
// POUR LES BOUTONS MOIS ET ANNEE
// ==================================================================
const monthsButton = document.getElementById("monthsButton");
const yearsButton = document.getElementById("yearsButton");

// Gérer le clic sur les boutons
monthsButton.addEventListener("click", () => {
    selectPeriod("months");
});
yearsButton.addEventListener("click", () => {
    selectPeriod("years");
});

// Mettre à jour le bouton sélectionné
function selectPeriod(period) {
    monthsButton.classList.toggle("selected", period === "months");
    yearsButton.classList.toggle("selected", period === "years");

    if (period === "months") {
        growthTitle.textContent = "Monthly User Registrations";
        growthSubtitle.textContent = "Number of registered users per month";
    } else {
        growthTitle.textContent = "Yearly User Registrations";
        growthSubtitle.textContent = "Number of registered users per year";
    }

    loadGrowthChart(period);
}

// Pour relancer après une erreur de chargement du graphique
retryChartButton.addEventListener("click", () => {
    const selectedPeriod = monthsButton.classList.contains("selected") ? "months" : "years";

    loadGrowthChart(selectedPeriod);
});

// ==================================================================
// CONNECTER LES DONNEES AU GRAPHIQUE
// ==================================================================
async function loadGrowthChart(period = "years") {
    // Affiche le message dès le chargement de la page
    chartLoading.style.display = "block";

    // Pour le message d'erreur
    chartError.style.display = "none";

    const growthPath = document.getElementById("growthPath");
    const chartYears = document.getElementById("chartYears");

    try {
        const response = await fetch(`/api/dashboard/growth?period=${period}`);

        if (!response.ok) {
            throw new Error("Impossible de récupérer les données du Graphique.");
        }

        const result = await response.json();

        const growthData = result.growth;

        // Dimension du graphique SVG
        const width = 700;
        const height = 190;
        const maxValue = Math.max(...growthData.map(item => item.total), 1);

        // Déterminer une échelle verticale adaptée
        const axisMax = Math.max(4, Math.ceil(maxValue / 4) * 4);

        //Dimensions du graphique
        const chartTop = 20;
        const chartBottom = 170;
        const chartHeight = chartBottom - chartTop;

        // Récupérer le groupe SVG
        const chartGrid = document.getElementById("growthGrid");

        // Supprimer les anciennes lignes 
        chartGrid.innerHTML = "";

        // Créer 5 lignes horizontales
        for (let i = 0; i <= 4; i++) {
            const value = axisMax - (i * axisMax) / 4;

            const y = chartTop + (i * chartHeight) / 4;

            // Créer une lign SVG
            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");

            line.setAttribute("x1", 10);
            line.setAttribute("x2", 690);
            line.setAttribute("y1", y);
            line.setAttribute("y2", y);
            line.setAttribute("stroke", "#e5e8f2");
            line.setAttribute("stroke-width", "1");

            chartGrid.appendChild(line);

            // Créer le texte de l'échelle verticale
            const label = document.createElementNS("http://www.w3.org/2000/svg", "text");

            label.setAttribute("x", 5);
            label.setAttribute("y", y - 5);
            label.setAttribute("fill", "#8991a8");
            label.setAttribute("font-size", "10");
            label.textContent = value;

            chartGrid.appendChild(label);

        }

        // Calculer les coordonnées des points
        const points = growthData.map((item, index) =>{
            const x = 10 + (index * 680) / (growthData.length - 1);
            const y = chartBottom - (item.total / axisMax) * chartHeight;
            return {x, y};
        });

        // Construire la courbe SVG lisée
        let pathData = `M ${points[0].x} ${points[0].y}`;
        
        for (let i = 0; i < points.length - 1; i++) {
            const current = points[i];
            const next = points[i + 1];

            // Calculer le point central(milieu) entre deux points
            const middleX = (current.x + next.x) / 2;

            // Créer une transition arrondie
            pathData += `
                C ${middleX} ${current.y},
                  ${middleX} ${next.y},
                  ${next.x} ${next.y}
            `;
        }

        growthPath.setAttribute("d", pathData);

        // Réinitialise l'animation
        growthPath.style.animation = "none";

        // Forcer le navigateur à appliquer la réinitialisation
        void growthPath.getBoundingClientRect();

        // Relancer l'animation
        growthPath.style.animation = "";

        // Récupérer le groupe destiné aux points
        const growthPoints = document.getElementById("growthPoints");

        // Supprimer les anciens points
        growthPoints.innerHTML = "";

        // Générer un cercle pour chaque mois
        points.forEach((point, index) => {

            const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");

            // Position du cercle
            circle.setAttribute("cx", point.x);
            circle.setAttribute("cy", point.y);

            // Apparence du cercle
            circle.setAttribute("r", 4);
            circle.setAttribute("fill", "#ffffff");
            circle.setAttribute("stroke", "#6478c8");
            circle.setAttribute("stroke-width", "2");

            // Curseur interactif
            circle.style.cursor = "pointer";

            // Afficher les informations du mois au survol du cercle
            circle.addEventListener("mouseenter", () => {
                const tooltip = document.querySelector(".chart-tooltip");
                const chart = document.querySelector(".growth-chart");

                tooltipPeriod.textContent = growthData[index].month;

                const periodLabel = period === "months" ? "inscriptions ce mois" : "inscriptions cette année";
                tooltipValue.textContent = `${growthData[index].total} ${periodLabel}`;

                // Calculer la position du point
                const circleRect = circle.getBoundingClientRect();
                const chartRect = chart.getBoundingClientRect();

                tooltip.style.left = `${circleRect.left - chartRect.left + circleRect.width / 2}px`;
                tooltip.style.top = `${circleRect.top - chartRect.top}px`;

                tooltip.style.display = "block";
            });

            // Masquer l'infobulle lorsque la souris quitte le point
            circle.addEventListener("mouseleave", () => {
                const tooltip = document.querySelector(".chart-tooltip");

                tooltip.style.display = "none";
            });

            // Ajouter le cercle au graphique
            growthPoints.appendChild(circle);
        });

        // Afficher les mois sous le graphique
        chartYears.innerHTML = "";

        growthData.forEach(item => {
            const span = document.createElement("span");
            span.textContent = item.month;
            chartYears.appendChild(span);
        });

    } catch (error) {
        console.error("Erreur lors du chargement du graphique", error);

        // Afficher le message d'erreur
        chartError.style.display = "block";
    } finally {
        chartLoading.style.display = "none"; // Masquer le message de chargement
    }
}

// ===================================================================
// GESTION DE LA DECONNEXION
// ===================================================================
logoutbutton.addEventListener('click', async () => {
    try {
        logoutbutton.disabled = true;
        const response = await fetch("/logout", {
            method: "POST"
        });

        const result = await response.json();
        if (response.ok) {
            alert(result.message);
            window.location.replace("/");
        } else {
            alert(result.message);
            logoutbutton.disabled = false;
        }
    } catch (error) {
        console.error("Erreur lors de la déconnexion", error);
        logoutbutton.disabled = false;
    }
});

// ==================================================================
// INITIALISATION DU DASHBOARD
// ==================================================================
checkDashboardSession();
loadDashboardStats();
loadGrowthChart();

