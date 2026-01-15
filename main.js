/**
 * =================================================================
 * 1. DÉFINITION DES CLASSES (Programmation Orientée Objet)
 * =================================================================
 * Ici, on utilise l'héritage (extends) pour ne pas répéter le code.
 * "Entity" est le parent. "Pokemon", "Item", etc. sont les enfants.
 */

// Classe Mère : Contient les infos de base (ID, Nom, URL)
class Entity {
    constructor(id, name, url) {
        this.id = id;
        this.name = name;
        this.url = url;
    }
}

// Classe Enfant : Spécifique aux Pokémon (ajoute les mouvements et objets tenus)
class Pokemon extends Entity {
    constructor(id, name, url, customImage = null) {
        super(id, name, url); // Appelle le constructeur du parent
        this.customImage = customImage;
        this.moves = [];     // Tableau pour stocker les attaques
        this.heldItems = []; // Tableau pour stocker les objets tenus
    }
    // Méthodes pour ajouter des données spécifiques
    addMove(name) { this.moves.push({ name }); }
    addItem(name) { this.heldItems.push({ name }); }
}

class Item extends Entity {
    constructor(id, name, url, effect = "Unknown Effect") {
        super(id, name, url);
        this.effect = effect;
    }
}

class Move extends Entity {
    constructor(id, name, url, power = 0, type = "Normal") {
        super(id, name, url);
        this.power = power;
        this.type = type;
    }
}

class Location extends Entity {
    constructor(id, name, url, region = "Kanto") {
        super(id, name, url);
        this.region = region;
    }
}

/**
 * =================================================================
 * 2. ÉTAT DE L'APPLICATION (State Management)
 * =================================================================
 * Cet objet agit comme la "mémoire vive" de l'application.
 * Il stocke la page actuelle, la langue choisie, et les données chargées.
 */
const AppState = { 
    currentUser: null, 
    currentTab: 'dashboard', 
    dataCache: [],       // Données filtrées affichées à l'écran
    originalData: [],    // Copie de sauvegarde de toutes les données (pour la recherche)
    currentPage: 1,      
    itemsPerPage: 10,    
    STORAGE_KEY: 'oaks_lab_final_v4', // Clé pour le LocalStorage
    lang: localStorage.getItem('lang') || 'en' // Charge la langue sauvegardée ou met Anglais par défaut
};

/**
 * =================================================================
 * 3. DICTIONNAIRE DE TRADUCTION (i18n)
 * =================================================================
 * Contient tous les textes de l'interface en EN, FR et AR.
 */
const TRANSLATIONS = {
    en: {
        title: "Oak's Lab Manager",
        dashboard: "📊 Dashboard",
        pokemon: "🦄 Pokémon",
        berries: "🍒 Berries",
        items: "🎒 Items",
        moves: "⚔️ Moves",
        locations: "🗺️ Locations",
        add_new: "+ Add New",
        export: "📄 Export CSV",
        search_placeholder: "Search...",
        table_id: "ID",
        table_visual: "Visual",
        table_name: "Name",
        table_actions: "Actions",
        total_pokemon: "Total Pokémon",
        berry_stock: "Berry Stock",
        researchers: "Researchers",
        login_btn: "Login",
        logout_btn: "Logout",
        save: "Save",
        cancel: "Cancel",
        page: "Page",
        prev: "Prev",
        next: "Next"
    },
    fr: {
        title: "Gestion Labo Chen",
        dashboard: "📊 Tableau de Bord",
        pokemon: "🦄 Pokémon",
        berries: "🍒 Baies",
        items: "🎒 Objets",
        moves: "⚔️ Capacités",
        locations: "🗺️ Lieux",
        add_new: "+ Ajouter",
        export: "📄 Exporter CSV",
        search_placeholder: "Rechercher...",
        table_id: "ID",
        table_visual: "Visuel",
        table_name: "Nom",
        table_actions: "Actions",
        total_pokemon: "Total Pokémon",
        berry_stock: "Stock de Baies",
        researchers: "Chercheurs",
        login_btn: "Connexion",
        logout_btn: "Déconnexion",
        save: "Enregistrer",
        cancel: "Annuler",
        page: "Page",
        prev: "Préc",
        next: "Suiv"
    },
    ar: {
        title: "إدارة مختبر أوك",
        dashboard: "📊 لوحة القيادة",
        pokemon: "🦄 بوكيمون",
        berries: "🍒 توت",
        items: "🎒 عناصر",
        moves: "⚔️ حركات",
        locations: "🗺️ مواقع",
        add_new: "+ إضافة جديد",
        export: "📄 تصدير CSV",
        search_placeholder: "بحث...",
        table_id: "معرف",
        table_visual: "صورة",
        table_name: "اسم",
        table_actions: "إجراءات",
        total_pokemon: "مجموع البوكيمون",
        berry_stock: "مخزون التوت",
        researchers: "باحثون",
        login_btn: "تسجيل الدخول",
        logout_btn: "خروج",
        save: "حفظ",
        cancel: "إلغاء",
        page: "صفحة",
        prev: "سابق",
        next: "تالی"
    }
};

// Fonction Helper : Prend une clé (ex: 'dashboard') et retourne le mot traduit
function t(key) {
    return TRANSLATIONS[AppState.lang][key] || key;
}

/**
 * =================================================================
 * 4. INITIALISATION (Démarrage)
 * =================================================================
 * Ce code s'exécute dès que la page est chargée.
 */
document.addEventListener('DOMContentLoaded', () => {
    // 1. Applique la langue et la direction (RTL/LTR)
    changeLanguage(AppState.lang);

    // 2. Vérifie si l'utilisateur est déjà connecté
    checkLoginStatus();

    // 3. Active la barre de recherche (écoute les touches du clavier)
    const searchInput = document.getElementById('global-search');
    if (searchInput) searchInput.addEventListener('keyup', (e) => filterTable(e.target.value));

    // 4. Gère la soumission du formulaire de Login
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Empêche le rechargement de la page
            // Vérification simple (admin / admin)
            if (document.getElementById('username').value === 'admin' && document.getElementById('password').value === 'admin') {
                localStorage.setItem('user', JSON.stringify({ role: 'admin' })); // Sauvegarde la session
                checkLoginStatus();
            } else {
                document.getElementById('login-error').classList.remove('hidden'); // Affiche l'erreur
            }
        });
    }

    // 5. Gère le bouton Déconnexion
    document.getElementById('logout-btn')?.addEventListener('click', () => {
        localStorage.removeItem('user'); // Supprime la session
        location.reload(); // Rafraîchit la page
    });
});

// Fonction qui cache le login et montre le dashboard si l'utilisateur est connu
function checkLoginStatus() {
    if (localStorage.getItem('user')) {
        document.getElementById('login-section').classList.add('hidden');
        document.getElementById('dashboard-layout').classList.remove('hidden');
        document.getElementById('dashboard-layout').classList.add('flex');
        router('dashboard'); // Redirige vers l'accueil
    }
}

/**
 * =================================================================
 * 5. GESTIONNAIRE DE BASE DE DONNÉES (LocalStorage)
 * =================================================================
 * Simule une base de données en utilisant le navigateur.
 */
const DB = {
    // Charge les données et recrée les Objets (new Pokemon, new Item...)
    load: (entity) => {
        const store = JSON.parse(localStorage.getItem(AppState.STORAGE_KEY) || '{}');
        let items = store[entity] || [];
        
        return items.map(i => {
            // Polymorphisme : On crée la bonne classe selon le type d'entité
            if (entity === 'pokemon') {
                const p = new Pokemon(i.id, i.name, i.url, i.customImage);
                p.moves = i.moves || [];
                p.heldItems = i.heldItems || [];
                return p;
            } else if (entity === 'items' || entity === 'berries') {
                return new Item(i.id, i.name, i.url, i.effect);
            } else if (entity === 'moves') {
                return new Move(i.id, i.name, i.url, i.power, i.type);
            } else if (entity === 'locations') {
                return new Location(i.id, i.name, i.url, i.region);
            }
            return new Entity(i.id, i.name, i.url);
        });
    },
    // Ajoute un nouvel objet au début de la liste (unshift) et sauvegarde
    add: (entity, item) => {
        const store = JSON.parse(localStorage.getItem(AppState.STORAGE_KEY) || '{}');
        if (!store[entity]) store[entity] = [];
        store[entity].unshift(item);
        localStorage.setItem(AppState.STORAGE_KEY, JSON.stringify(store));
    },
    // Supprime un objet par son ID
    delete: (entity, id) => {
        const store = JSON.parse(localStorage.getItem(AppState.STORAGE_KEY) || '{}');
        if (store[entity]) {
            store[entity] = store[entity].filter(i => i.id != id); // Garde tout sauf l'ID ciblé
            localStorage.setItem(AppState.STORAGE_KEY, JSON.stringify(store));
        }
    }
};

/**
 * =================================================================
 * 6. ROUTEUR (Navigation)
 * =================================================================
 * Gère le changement de "page" sans recharger le navigateur (SPA).
 */
window.router = function(tabName, action = null) {
    AppState.currentTab = tabName;
    AppState.currentPage = 1; // Remet la pagination à 1
    
    const content = document.getElementById('app-content');
    const title = document.getElementById('page-title');
    const searchInput = document.getElementById('global-search');
    
    // Vide la barre de recherche et met à jour le placeholder (i18n)
    if(searchInput) {
        searchInput.value = ''; 
        searchInput.placeholder = t('search_placeholder');
    }

    // Affiche un spinner de chargement
    content.innerHTML = '<div class="p-10 text-center"><div class="animate-spin inline-block w-10 h-10 border-4 border-blue-500 rounded-full border-t-transparent"></div></div>';

    // Cas 1 : Dashboard
    if (tabName === 'dashboard') {
        title.textContent = t('dashboard');
        renderDashboard(content);
        return;
    } 
    
    // Cas 2 : Page de Création (Formulaire)
    if (tabName === 'create') {
        title.textContent = `${t('add_new')} ${action}`;
        renderCreatePage(content, action);
        return;
    }

    // Cas 3 : Liste de données (Appel API)
    const endpoints = {
        'pokemon': 'https://pokeapi.co/api/v2/pokemon?limit=150',
        'berries': 'https://pokeapi.co/api/v2/berry?limit=50',
        'items': 'https://pokeapi.co/api/v2/item?limit=50',
        'moves': 'https://pokeapi.co/api/v2/move?limit=50',
        'locations': 'https://pokeapi.co/api/v2/location?limit=50'
    };
    
    title.textContent = t(tabName) || tabName;
    // Lance la récupération des données
    fetchAndRenderEntity(content, tabName, endpoints[tabName]);
}

/**
 * =================================================================
 * 7. AFFICHAGE DU DASHBOARD
 * =================================================================
 * Génère le HTML des KPIs et initialise les graphiques Chart.js.
 */
function renderDashboard(container) {
    // Injection du HTML (avec traductions t())
    container.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div class="bg-blue-600 text-white p-6 rounded-xl shadow-lg">
                <h3 class="text-sm font-bold opacity-75 uppercase">${t('total_pokemon')}</h3>
                <p class="text-4xl font-extrabold mt-2">1,025</p>
            </div>
            <div class="bg-green-600 text-white p-6 rounded-xl shadow-lg">
                <h3 class="text-sm font-bold opacity-75 uppercase">${t('berry_stock')}</h3>
                <p class="text-4xl font-extrabold mt-2">8,430</p>
            </div>
            <div class="bg-purple-600 text-white p-6 rounded-xl shadow-lg">
                <h3 class="text-sm font-bold opacity-75 uppercase">${t('researchers')}</h3>
                <p class="text-4xl font-extrabold mt-2">142</p>
            </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div class="bg-white p-4 rounded shadow"><h4 class="font-bold mb-2 text-center text-sm">Type Dist.</h4><canvas id="c1"></canvas></div>
            <div class="bg-white p-4 rounded shadow"><h4 class="font-bold mb-2 text-center text-sm">Catch Rate</h4><canvas id="c2"></canvas></div>
            <div class="bg-white p-4 rounded shadow"><h4 class="font-bold mb-2 text-center text-sm">Trends</h4><canvas id="c3"></canvas></div>
            <div class="bg-white p-4 rounded shadow"><h4 class="font-bold mb-2 text-center text-sm">Base Stats</h4><canvas id="c4"></canvas></div>
            <div class="bg-white p-4 rounded shadow"><h4 class="font-bold mb-2 text-center text-sm">Habitats</h4><canvas id="c5"></canvas></div>
        </div>
    `;
    // setTimeout pour attendre que le HTML soit prêt avant de dessiner les graphiques
    setTimeout(() => {
        new Chart(document.getElementById('c1'), { type: 'doughnut', data: { labels: ['Fire', 'Water', 'Grass'], datasets: [{ data: [30, 50, 20], backgroundColor: ['#EF4444', '#3B82F6', '#10B981'] }] } });
        new Chart(document.getElementById('c2'), { type: 'bar', data: { labels: ['Gen 1', 'Gen 2', 'Gen 3'], datasets: [{ label: 'Captured', data: [150, 100, 135], backgroundColor: '#6366F1' }] } });
        new Chart(document.getElementById('c3'), { type: 'line', data: { labels: ['Jan', 'Feb', 'Mar'], datasets: [{ label: 'New', data: [10, 25, 15], borderColor: '#F59E0B' }] } });
        new Chart(document.getElementById('c4'), { type: 'radar', data: { labels: ['HP', 'Atk', 'Def', 'Spd'], datasets: [{ label: 'Stats', data: [65, 59, 80, 81], backgroundColor: 'rgba(255, 99, 132, 0.2)' }] } });
        new Chart(document.getElementById('c5'), { type: 'polarArea', data: { labels: ['Cave', 'Forest', 'Sea'], datasets: [{ data: [11, 16, 7], backgroundColor: ['#4B5563', '#10B981', '#3B82F6'] }] } });
    }, 100);
}

/**
 * =================================================================
 * 8. PAGE DE CRÉATION (Formulaire Dynamique)
 * =================================================================
 * Affiche un formulaire qui s'adapte selon ce qu'on crée (Pokemon, Item...)
 */
function renderCreatePage(container, entity) {
    // Rendu Conditionnel (Ternaire) : Affiche des champs différents selon l'entité
    container.innerHTML = `
        <div class="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-lg border border-gray-200">
            <h2 class="text-2xl font-bold mb-6 text-gray-800 capitalize">${t('add_new')} ${entity}</h2>
            <form id="create-form" class="space-y-6">
                <div><label class="block text-sm font-medium text-gray-700">${t('table_name')}</label><input type="text" id="new-name" required class="w-full p-3 border rounded"></div>
                ${entity === 'pokemon' ? '<div><label class="block text-sm font-medium text-gray-700">Starting Move</label><input type="text" id="new-move" class="w-full p-3 border rounded" placeholder="e.g. Thunderbolt"></div>' : ''}
                ${entity === 'pokemon' ? '<div><label class="block text-sm font-medium text-gray-700">Starting Item</label><input type="text" id="new-item" class="w-full p-3 border rounded" placeholder="e.g. Potion"></div>' : ''}
                ${entity === 'moves' ? '<div><label class="block text-sm font-medium text-gray-700">Power</label><input type="number" id="new-power" class="w-full p-3 border rounded" value="50"></div>' : ''}
                ${entity === 'items' ? '<div><label class="block text-sm font-medium text-gray-700">Effect</label><input type="text" id="new-effect" class="w-full p-3 border rounded" placeholder="Description"></div>' : ''}
                <div><label class="block text-sm font-medium text-gray-700">Image URL</label><input type="text" id="new-img" class="w-full p-3 border rounded" placeholder="https://..."></div>
                
                <div class="flex gap-4 pt-4">
                    <button type="button" onclick="router('${entity}')" class="flex-1 bg-gray-200 p-3 rounded">${t('cancel')}</button>
                    <button type="submit" class="flex-1 bg-blue-600 text-white p-3 rounded font-bold">${t('save')}</button>
                </div>
            </form>
        </div>
    `;

    // Gestion de la soumission du formulaire
    document.getElementById('create-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('new-name').value;
        const img = document.getElementById('new-img').value;
        const id = Date.now(); // Génération d'ID unique basée sur le temps
        let newItem;

        // Instanciation de la bonne Classe
        if (entity === 'pokemon') {
            newItem = new Pokemon(id, name, 'local', img);
            const moveVal = document.getElementById('new-move').value;
            const itemVal = document.getElementById('new-item').value;
            if(moveVal) newItem.addMove(moveVal);
            if(itemVal) newItem.addItem(itemVal);
        }
        else if (entity === 'moves') newItem = new Move(id, name, 'local', document.getElementById('new-power').value);
        else if (entity === 'items') newItem = new Item(id, name, 'local', document.getElementById('new-effect').value);
        else if (entity === 'locations') newItem = new Location(id, name, 'local');
        else newItem = new Entity(id, name, 'local');

        DB.add(entity, newItem); // Sauvegarde
        alert('Saved!');
        router(entity); // Retour à la liste
    });
}

/**
 * =================================================================
 * 9. RÉCUPÉRATION DES DONNÉES (API + Local)
 * =================================================================
 * Utilise 'async/await' pour attendre la réponse de PokeAPI.
 */
async function fetchAndRenderEntity(container, entity, url) {
    try {
        const res = await fetch(url); // Requête réseau
        const json = await res.json(); // Conversion JSON
        
        // Transformation des données API en Objets Classes
        const apiItems = json.results.map((item, i) => {
            const id = i + 1;
            
            // On enrichit les données (simulation) pour que ce soit plus joli
            if (entity === 'pokemon') {
                const p = new Pokemon(id, item.name, item.url);
                p.addMove(['Tackle', 'Scratch', 'Ember', 'Water Gun', 'Thunder Shock'][Math.floor(Math.random()*5)]);
                p.addMove(['Growl', 'Tail Whip', 'Defense Curl'][Math.floor(Math.random()*3)]);
                p.addMove(['Hyper Beam', 'Solar Beam', 'Quick Attack'][Math.floor(Math.random()*3)]);
                p.addItem(['Oran Berry', 'Potion', 'Sitrus Berry'][Math.floor(Math.random()*3)]);
                return p;
            } 
            else if (entity === 'items' || entity === 'berries') {
                const effects = ["Heals 20HP", "Cures Poison", "Boosts Attack", "Revives Pokemon"];
                return new Item(id, item.name, item.url, effects[Math.floor(Math.random() * effects.length)]);
            }
            else if (entity === 'moves') {
                const types = ["Normal", "Fire", "Water", "Electric", "Grass"];
                return new Move(id, item.name, item.url, Math.floor(Math.random() * 100) + 10, types[Math.floor(Math.random() * 5)]);
            }
            else if (entity === 'locations') {
                const regions = ["Kanto", "Johto", "Hoenn", "Sinnoh"];
                return new Location(id, item.name, item.url, regions[Math.floor(Math.random() * 4)]);
            }
            return new Entity(id, item.name, item.url);
        });

        // Fusion des données API et des données Locales
        const localItems = DB.load(entity);
        AppState.originalData = [...localItems, ...apiItems]; // Spread operator pour fusionner
        AppState.dataCache = [...AppState.originalData]; 
        AppState.currentPage = 1;
        
        // Affichage du tableau
        renderTable(container, entity);
    } catch (e) {
        container.innerHTML = `<p class="text-red-500">Error: ${e.message}</p>`;
    }
}

/**
 * =================================================================
 * 10. AFFICHAGE DU TABLEAU (Rendu UI)
 * =================================================================
 * Génère le tableau HTML avec pagination et colonnes dynamiques.
 */
function renderTable(container, entity) {
    const showImages = (entity === 'pokemon' || entity === 'items' || entity === 'berries');
    // Calcul de la pagination
    const totalPages = Math.ceil(AppState.dataCache.length / AppState.itemsPerPage);
    const start = (AppState.currentPage - 1) * AppState.itemsPerPage;
    const visibleItems = AppState.dataCache.slice(start, start + AppState.itemsPerPage);

    // Choix du titre de la colonne "Relations" selon le type
    let relationHeader = "Relations"; // Default
    if (entity === 'items' || entity === 'berries') relationHeader = "Effect";
    if (entity === 'moves') relationHeader = "Stats";
    if (entity === 'locations') relationHeader = "Region";

    let html = `
        <div class="bg-white rounded-xl shadow border border-gray-200 overflow-hidden flex flex-col h-full">
            <div class="p-4 bg-gray-50 border-b flex justify-between items-center">
                <button onclick="exportToCSV()" class="bg-green-600 text-white px-4 py-2 rounded text-sm">${t('export')}</button>
                <button onclick="router('create', '${entity}')" class="bg-blue-600 text-white px-4 py-2 rounded text-sm">${t('add_new')}</button>
            </div>
            <div class="overflow-x-auto flex-1">
                <table class="w-full text-left border-collapse">
                    <thead class="bg-gray-100 text-gray-500 uppercase text-xs sticky top-0 z-10">
                        <tr>
                            <th class="p-4 text-start">${t('table_id')}</th>
                            ${showImages ? `<th class="p-4 text-start">${t('table_visual')}</th>` : ''}
                            <th class="p-4 text-start">${t('table_name')}</th>
                            <th class="p-4 text-start">${relationHeader}</th>
                            <th class="p-4 text-end">${t('table_actions')}</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100">
    `;

    visibleItems.forEach(item => {
        // Logique d'image : Si pas d'image custom, on utilise l'URL officielle GitHub
        let imgUrl = item.customImage || '';
        if (!imgUrl) {
            if (entity === 'pokemon') imgUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${item.id}.png`;
            else if (entity === 'items') imgUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${item.name}.png`;
            else if (entity === 'berries') imgUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${item.name}-berry.png`;
        }
        const imageCell = showImages ? `<td class="p-4"><img src="${imgUrl}" class="w-12 h-12 bg-gray-100 rounded-full" onerror="this.src='https://via.placeholder.com/48?text=?'"></td>` : '';

        // Contenu polymorphique de la colonne Relations (Badges, Texte rouge, Texte vert...)
        let relationsHtml = '-';
        if (entity === 'pokemon') {
            relationsHtml = '';
            if (item.moves?.length) relationsHtml += `<span class="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded mr-1">Moves: ${item.moves.length}</span>`;
            if (item.heldItems?.length) relationsHtml += `<span class="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">Items: ${item.heldItems.length}</span>`;
        }
        else if (item instanceof Item) relationsHtml = `<span class="text-xs font-mono text-blue-600 bg-blue-50 px-2 py-1 rounded">${item.effect}</span>`;
        else if (item instanceof Move) relationsHtml = `<span class="font-bold text-red-500">${item.power} BP</span> <span class="text-xs text-gray-500">(${item.type})</span>`;
        else if (item instanceof Location) relationsHtml = `<span class="text-xs font-bold text-green-700 uppercase">${item.region}</span>`;

        html += `
            <tr class="hover:bg-blue-50 transition">
                <td class="p-4 text-gray-500 font-mono text-xs">#${item.id}</td>
                ${imageCell}
                <td class="p-4 font-bold text-gray-700 capitalize">${item.name}</td>
                <td class="p-4">${relationsHtml}</td>
                <td class="p-4 text-end space-x-2">
                    <button onclick="openModal('${item.name}', '${imgUrl}')" class="text-blue-500 hover:underline text-sm">Details</button>
                    <button onclick="handleDelete('${entity}', ${item.id})" class="text-red-400 hover:text-red-600 transition">🗑️</button>
                </td>
            </tr>
        `;
    });

    html += `</tbody></table></div>`;
    // Boutons Précédent / Suivant
    html += `<div class="p-4 border-t border-gray-200 bg-gray-50 flex justify-between items-center"><p class="text-xs text-gray-500">${t('page')} ${AppState.currentPage} / ${totalPages}</p><div class="flex gap-2"><button onclick="changePage(-1)" ${AppState.currentPage === 1 ? 'disabled' : ''} class="px-3 py-1 bg-white border rounded hover:bg-gray-100 disabled:opacity-50">${t('prev')}</button><button onclick="changePage(1)" ${AppState.currentPage >= totalPages ? 'disabled' : ''} class="px-3 py-1 bg-white border rounded hover:bg-gray-100 disabled:opacity-50">${t('next')}</button></div></div></div>`;
    container.innerHTML = html;
}

/**
 * =================================================================
 * 11. MODAL (Fenêtre Pop-up) & HELPERS
 * =================================================================
 */

// Ouvre la fenêtre de détails
window.openModal = function(name, imgUrl) {
    const m = document.getElementById('details-modal');
    document.getElementById('modal-title').textContent = name.toUpperCase();
    
    const item = AppState.dataCache.find(i => i.name === name);
    let extra = '';

    // Affiche les détails complets si c'est un Pokémon
    if (item instanceof Pokemon) {
        if (item.moves && item.moves.length > 0) {
            extra += `<div class="mt-4"><h4 class="font-bold text-sm text-purple-700 mb-1">Known Moves:</h4><div class="flex flex-wrap gap-2">`;
            item.moves.forEach(m => {
                const mName = typeof m === 'string' ? m : m.name;
                extra += `<span class="bg-purple-50 text-purple-700 border border-purple-200 text-xs px-2 py-1 rounded">${mName}</span>`;
            });
            extra += `</div></div>`;
        }
        if (item.heldItems && item.heldItems.length > 0) {
            extra += `<div class="mt-4"><h4 class="font-bold text-sm text-yellow-700 mb-1">Held Items:</h4><div class="flex flex-wrap gap-2">`;
            item.heldItems.forEach(i => {
                const iName = typeof i === 'string' ? i : i.name;
                extra += `<span class="bg-yellow-50 text-yellow-700 border border-yellow-200 text-xs px-2 py-1 rounded">${iName}</span>`;
            });
            extra += `</div></div>`;
        }
    }
    // Autres types
    else if (item instanceof Item) extra = `<p class="mt-2"><strong>Effect:</strong> ${item.effect}</p>`;
    else if (item instanceof Move) extra = `<p class="mt-2"><strong>Power:</strong> ${item.power}</p><p><strong>Type:</strong> ${item.type}</p>`;
    else if (item instanceof Location) extra = `<p class="mt-2"><strong>Region:</strong> ${item.region}</p>`;

    const img = (imgUrl && imgUrl.length > 5) ? `<img src="${imgUrl}" class="w-32 h-32 mx-auto object-contain">` : `<div class="w-32 h-32 bg-gray-200 mx-auto flex items-center justify-center text-2xl">📦</div>`;
    document.getElementById('modal-content').innerHTML = `<div class="text-center">${img}<div class="text-left mt-4 bg-gray-50 p-4 rounded">${extra}<p class="mt-2 text-xs text-gray-400 uppercase">Database ID: #${item.id}</p></div></div>`;
    m.classList.remove('hidden');
}

// Change la page (Pagination)
window.changePage = function(d) {
    const max = Math.ceil(AppState.dataCache.length / AppState.itemsPerPage);
    const next = AppState.currentPage + d;
    if (next >= 1 && next <= max) { AppState.currentPage = next; renderTable(document.getElementById('app-content'), AppState.currentTab); }
}

// Filtre le tableau en temps réel (Recherche)
window.filterTable = function(q) {
    if (!q) AppState.dataCache = [...AppState.originalData];
    else AppState.dataCache = AppState.originalData.filter(i => i.name.toLowerCase().includes(q.toLowerCase()));
    AppState.currentPage = 1;
    renderTable(document.getElementById('app-content'), AppState.currentTab);
}

// Génère un fichier CSV pour le téléchargement
window.exportToCSV = function() {
    let csv = "data:text/csv;charset=utf-8,ID,Name\n";
    AppState.dataCache.forEach(r => csv += `${r.id},${r.name}\n`);
    const link = document.createElement("a");
    link.href = encodeURI(csv);
    link.download = "export.csv";
    document.body.appendChild(link);
    link.click();
}

// Supprime un élément après confirmation
window.handleDelete = function(e, id) {
    if(confirm('Delete?')) { DB.delete(e, id); AppState.dataCache = AppState.dataCache.filter(i => i.id != id); renderTable(document.getElementById('app-content'), e); }
}

window.closeModal = function() { document.getElementById('details-modal').classList.add('hidden'); }
window.printPDF = function() { window.print(); }

/**
 * =================================================================
 * 12. SÉLECTEUR DE LANGUE (i18n Logic)
 * =================================================================
 */
window.changeLanguage = function(lang) {
    // 1. Sauvegarde la préférence
    localStorage.setItem('lang', lang);
    AppState.lang = lang;

    // 2. Gère le sens de lecture pour l'Arabe (RTL)
    if (lang === 'ar') {
        document.documentElement.dir = "rtl";
        document.documentElement.lang = "ar";
    } else {
        document.documentElement.dir = "ltr";
        document.documentElement.lang = lang;
    }

    // 3. Met à jour les textes statiques (Menu, Titres...)
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (TRANSLATIONS[lang][key]) {
            el.textContent = TRANSLATIONS[lang][key];
        }
    });

    // 4. Met à jour les placeholders (champs de saisie)
    const searchInput = document.getElementById('global-search');
    if (searchInput && TRANSLATIONS[lang]['search_placeholder']) {
        searchInput.placeholder = TRANSLATIONS[lang]['search_placeholder'];
    }
    
    // 5. Met à jour la valeur du sélecteur
    const selector = document.querySelector('select');
    if (selector) selector.value = lang;

    // 6. Recharge la vue actuelle pour appliquer les traductions au contenu dynamique
    router(AppState.currentTab);
}