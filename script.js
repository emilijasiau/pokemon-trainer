const API_URL = "https://pokeapi.co/api/v2/pokemon/"

let trainer = {
    name: "Pagrindinis treneris",
    level: 1,
    xp: 0
    
};

let canCatch = true;
let randomPokemons = [];
let collection = [];

function saveCollection() {
    localStorage.setItem("pokemonCollection", JSON.stringify(collection));
    updateFavoritesCount();
    updateDashboard();
    updateAchievements();
} 

function loadCollection() {
    const saved = localStorage.getItem("pokemonCollection");
    if (saved) {
        collection = JSON.parse(saved);
    }
    updateFavoritesCount();

}
function updateFavoritesCount() {
    const count = collection.filter(p => p.isFavorite).length;
    document.getElementById("stat-favorites-count").textContent = count;
}

const savedTheme = localStorage.getItem("theme");
if (savedTheme === "light") {
    document.body.classList.add("light-theme");
}

document.getElementById("theme-toggle").addEventListener("click", () => {
    document.body.classList.toggle("light-theme");

    if (document.body.classList.contains("light-theme")) {
        localStorage.setItem("theme", "light");
    } else {
        localStorage.setItem("theme", "dark");
    }
});

async function getPokemon(nameOrId) {
    try {
        const response = await fetch(API_URL + nameOrId);
        if (!response.ok) throw new Error("Pokemon nerastas");
        return await response.json();
    } catch (err) {
        console.error("Klaida gaunant duomenis:", err);
        return null;
    }
}
async function loadRandomPokemons() {
    randomPokemons = [];
     for (let i = 0; i < 10; i++) {
        const id = Math.floor(Math.random() * 898) + 1;
        const pokemon = await getPokemon(id);
        if (pokemon) randomPokemons.push(pokemon);
    }
    renderRandomPokemons();
}

function renderRandomPokemons() {
    const grid = document.getElementById("random-pokemon-grid");
    grid.innerHTML = "";

    randomPokemons.forEach(p => {
        const card = document.createElement("article");
        card.classList.add("pokemon-card");
        card.classList.add(`type-${p.types[0].type.name}`);

        card.innerHTML = `
            <h3>${p.name}</h3>
            <img src="${p.sprites.front_default}">
            <p>Tipas: ${p.types[0].type.name}</p>
            <button class="catch-btn" ${!canCatch ? "disabled" : ""}>Catch</button>
        `;

        card.querySelector(".catch-btn").addEventListener("click", (e) => {
            e.stopPropagation();
            catchPokemon(p);
        });
        
        grid.appendChild(card);
    });
}

document.addEventListener("DOMContentLoaded", () => {
    loadTrainer();                // trenerio XP
    loadCollection(); // kolekciją iš LocalStorage
     updateCaughtCount();   //sugauti pokemonai
    loadRandomPokemons();         //10 atsitiktinių Pokemonų
    renderCollection();           //atvaizduoja kolekciją
    updateDashboard();            // statistiką
    updateAchievements(); //PASIEKIMAI
      loadAllPokemonNames(); //vardai
    spawnFlyingPikachu();  //skraidantys pikaciu

    document.getElementById("btn-refresh-random")
        .addEventListener("click", refreshPokemons);

    document.getElementById("collection-search-input")
        .addEventListener("input", renderCollection);

    document.getElementById("collection-sort")
        .addEventListener("change", renderCollection);

    document.getElementById("btn-clear-collection-search")
        .addEventListener("click", () => {
            document.getElementById("collection-search-input").value = "";
            renderCollection();
        });
});

let allPokemonNames = []; // pokemonu vardai bendrai paieškai

async function loadAllPokemonNames() {
    const res = await fetch("https://pokeapi.co/api/v2/pokemon?limit=10000");
    const data = await res.json();
    allPokemonNames = data.results.map(p => p.name);
}

//  (filter sort map)
function getProcessedCollection() {
    const search = document.getElementById("collection-search-input").value.toLowerCase();
    const sortBy = document.getElementById("collection-sort").value;

    return collection
        .filter(p => p.name.toLowerCase().includes(search))
        .sort((a, b) => sortBy === "level" 
            ? b.level - a.level 
            : a.name.localeCompare(b.name))
        .map(p => p);
}

function renderCollection() {
    const grid = document.getElementById("collection-grid");
    const emptyMsg = document.getElementById("collection-empty");
    grid.innerHTML = "";
    if (collection.length === 0) {
        emptyMsg.hidden = false;
        return;
    }
    emptyMsg.hidden = true;
    getProcessedCollection().forEach(p => {
        const card = document.createElement("article");
        card.classList.add("pokemon-card");
        card.classList.add(`type-${p.types[0].type.name}`);

        card.innerHTML = `
    <input type="checkbox" class="delete-checkbox" data-id="${p.id}">
    <h3>${p.name} (Lv. ${p.level})</h3>
    <p>XP: ${p.xp}/100</p>
    <img src="${p.sprites.front_default}">
    <p>Tipas: ${p.types[0].type.name}</p>
    <p>Sugauta: ${p.caughtAt}</p>
    <button class="train-btn">Train</button>
    <button class="fav-btn">${p.isFavorite ? "★" : "☆"}</button>
`;
        card.querySelector(".train-btn").addEventListener("click", (e) => {
            e.stopPropagation();
             trainPokemon(p);
            console.log("Train paspaustas:", p.name);
        });
       card.querySelector(".fav-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    p.isFavorite = !p.isFavorite;
    saveCollection();
    renderCollection();
});
         card.addEventListener("click", () => {
    openModal(p, true);
        });
         grid.appendChild(card);
    });
    updateFavoritesCount();
    updateCaughtCount();
    updateDashboard();
    updateAchievements();
}

document.getElementById("btn-delete-selected").addEventListener("click", () => {
    const checkboxes = document.querySelectorAll(".delete-checkbox:checked");

    if (checkboxes.length === 0) {
        alert("Pažymėk bent vieną Pokémoną.");
        return;
    }

    const confirmDelete = confirm(`Ar tikrai nori ištrinti ${checkboxes.length} Pokémonus?`);

    if (!confirmDelete) return;

    const idsToDelete = Array.from(checkboxes).map(cb => Number(cb.dataset.id));

    collection = collection.filter(p => !idsToDelete.includes(p.id));

    saveCollection();
    renderCollection();
    

    alert("Pažymėti Pokemonai ištrinti.");
});

function trainPokemon(pokemon) {
    pokemon.xp += 20;

    if (pokemon.xp >= 100) {
        pokemon.level++;
        pokemon.xp = 0;
        alert(pokemon.name + " pakilo į " + pokemon.level + " lygį!");
    }

    saveCollection();
    renderCollection();
}
//išokstantys lanagi su info
function openModal(pokemon, isFromCollection = false) {
    const overlay = document.getElementById("modal-overlay");
    overlay.hidden = false;

    const deleteBtn = document.getElementById("btn-delete-selected");
    if (deleteBtn) {
        deleteBtn.style.display = isFromCollection ? "block" : "none";
    }
    const modal = document.getElementById("modal");

modal.classList.remove(
    "type-normal","type-fire","type-water","type-electric","type-grass",
    "type-ice","type-fighting","type-poison","type-ground","type-flying",
    "type-psychic","type-bug","type-rock","type-ghost","type-dragon",
    "type-dark","type-steel","type-fairy"
);

     modal.classList.add(`type-${pokemon.types[0].type.name}`);

    document.getElementById("modal-title").textContent = pokemon.name;
    document.getElementById("modal-img").src = pokemon.sprites.front_default;

    const typesList = document.getElementById("modal-types");
    typesList.innerHTML = "";
    pokemon.types.forEach(t => {
        const li = document.createElement("li");
        li.textContent = t.type.name;
        typesList.appendChild(li);
    });

    const abilitiesList = document.getElementById("modal-abilities");
    abilitiesList.innerHTML = "";
    pokemon.abilities.forEach(a => {
        const li = document.createElement("li");
        li.textContent = a.ability.name;
        abilitiesList.appendChild(li);
    });

    document.getElementById("modal-weight-height").textContent =
        pokemon.weight + " kg / " + pokemon.height + " m";

    const statsList = document.getElementById("modal-stats");
    statsList.innerHTML = "";
    pokemon.stats.forEach(s => {
        const li = document.createElement("li");
        li.textContent = `${s.stat.name}: ${s.base_stat}`;
        statsList.appendChild(li);
    });
        modal.hidden = false;
}
//ribojimai pokemonu gaudymui, kolekcijos limitas 50 vnt
function catchPokemon(pokemon) {
    if (!canCatch) {
        alert("Gali sugauti tik 1 Pokémoną! Paspausk mygtuką, kad gautum naujus.");
        return;
    }
 const audio = document.getElementById("catch-sound");
    if (audio) audio.play();

if (collection.length >= 50) {
        alert("Kolekcija pilna! Maksimaliai 50 Pokemonų.");
        return;
    }

    const exists = collection.some(p => p.id === pokemon.id);
    if (exists) {
        alert("Šis Pokémon jau yra kolekcijoje!");
        return;
    }

    const caught = {
        id: pokemon.id,
        name: pokemon.name,
        sprites: pokemon.sprites,
        types: pokemon.types,
        stats: pokemon.stats,
         abilities: pokemon.abilities,
         weight: pokemon.weight,
         height: pokemon.height,     
        level: 1,
        xp: 0, 
      caughtAt: new Date().toLocaleString(),
        isFavorite: false
    };
addTrainerXp(10);
collection.push(caught);
saveCollection();
renderCollection();
updateCaughtCount();
canCatch = false;
}
async function refreshPokemons() {
    const btn = document.getElementById("btn-refresh-random");

    if (canCatch) {
        alert("Pirmiausia sugauk vieną Pokémoną!");
        return;
    }

    btn.disabled = true;
    btn.textContent = "Laukiama 10s...";

    let timeLeft = 10;
    const timer = setInterval(() => {
        timeLeft--;
        btn.textContent = `Laukiama ${timeLeft}s...`;
        if (timeLeft <= 0) clearInterval(timer);
    }, 1000);

    await new Promise(resolve => setTimeout(resolve, 10000));
    canCatch = true;
    await loadRandomPokemons();

    btn.disabled = false;
    btn.textContent = "Gauti naujus 10";
}

document.getElementById("modal-close").addEventListener("click", () => {
    document.getElementById("modal-overlay").hidden = true;
});

document.getElementById("modal-overlay").addEventListener("click", (e) => {
    if (e.target.id === "modal-overlay") {
        document.getElementById("modal-overlay").hidden = true;
    }
});

function saveTrainer() {
    localStorage.setItem("trainerData", JSON.stringify(trainer));
}

function loadTrainer() {
    const saved = localStorage.getItem("trainerData");
    if (saved) trainer = JSON.parse(saved);
    updateTrainerUI();
}
function addTrainerXp(amount) {
    trainer.xp += amount;

    while (trainer.xp >= 100) {
        trainer.xp -= 100;
        trainer.level++;
        alert("Treneris pakilo į " + trainer.level + " lygį!");
    }

    saveTrainer();
    updateTrainerUI();
}
function updateTrainerUI() {
    document.getElementById("trainer-level").textContent = trainer.level;
    document.getElementById("trainer-xp").textContent = trainer.xp;

    document.getElementById("xp-progress").value = trainer.xp;
    document.getElementById("xp-label").textContent =
        `${trainer.xp} / 100 XP iki kito lygio`;
}
//ATNAUJINTI SUGAUTUS POKEMNONUS
function updateCaughtCount() {
    document.getElementById("trainer-caught-count").textContent = collection.length;
}

function updateDashboard() {
    const totalCaught = collection.length;
    document.getElementById("stat-total-caught").textContent = totalCaught;

    if (totalCaught === 0) {
        document.getElementById("stat-strongest").textContent = "-";
        document.getElementById("stat-highest-level").textContent = "-";
        document.getElementById("stat-most-common-type").textContent = "-";
        document.getElementById("stat-total-xp").textContent = trainer.xp;
        return;
    }

    const strongest = collection
        .map(p => ({
            name: p.name,
            power: p.stats.reduce((sum, s) => sum + s.base_stat, 0)
        }))
        .sort((a, b) => b.power - a.power)[0];

    document.getElementById("stat-strongest").textContent = strongest.name;

    const highestLevel = Math.max(...collection.map(p => p.level));
    document.getElementById("stat-highest-level").textContent = highestLevel;

    const typeCounts = {};
    collection.forEach(p => {
        p.types.forEach(t => {
            const type = t.type.name;
            typeCounts[type] = (typeCounts[type] || 0) + 1;
        });
    });

    const mostCommonType = Object.entries(typeCounts)
        .sort((a, b) => b[1] - a[1])[0][0];

    document.getElementById("stat-most-common-type").textContent = mostCommonType;

    document.getElementById("stat-total-xp").textContent = trainer.xp;
}
function updateAchievements() {
    const totalCaught = collection.length;

    document.getElementById("ach-10-caught-icon").textContent =
        totalCaught >= 10 ? "✅" : "⬜";

    document.getElementById("ach-25-caught-icon").textContent =
        totalCaught >= 25 ? "✅" : "⬜";

    document.getElementById("ach-level-5-icon").textContent =
        trainer.level >= 5 ? "✅" : "⬜";
}

document.getElementById("search-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const value = document.getElementById("search-input").value.trim().toLowerCase();
    if (!value) return;

    const pokemon = await getPokemon(value);

    if (!pokemon) {
        alert("Pokemon nerastas");
        return;
    }
    openModal(pokemon, false);
});

document.getElementById("btn-random-encounter").addEventListener("click", async () => {
    const id = Math.floor(Math.random() * 898) + 1;
    const pokemon = await getPokemon(id);
    if (pokemon) openModal(pokemon, false);
});

document.getElementById("search-input").addEventListener("input", () => {
    const value = document.getElementById("search-input").value.toLowerCase();
    const box = document.getElementById("search-suggestions");

    box.innerHTML = "";

    if (value.length === 0) return;

    const matches = allPokemonNames.filter(name => name.startsWith(value)).slice(0, 10);

    matches.forEach(name => {
        const li = document.createElement("li");
        li.textContent = name;

        li.addEventListener("click", async () => {
            const pokemon = await getPokemon(name);
            if (pokemon) openModal(pokemon, false);

            box.innerHTML = "";
            document.getElementById("search-input").value = name;
        });

        box.appendChild(li);
    });
});

//IŠVALYTI VISĄ ŽAIDIMO PROGRESĄ
document.getElementById("btn-clear-storage").addEventListener("click", () => {
    const confirmDelete = confirm("Ar tikrai norite ištrinti VISĄ žaidimo progresą ir pradėti iš naujo?");

    if (!confirmDelete) return;

    localStorage.clear();
    location.reload();
});

function spawnFlyingPikachu() {
    const container = document.getElementById("flying-pikachu-container");

    for (let i = 0; i < 10; i++) {
        const img = document.createElement("img");
        img.src = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png";
        img.classList.add("flying-pikachu");


        img.style.top = Math.random() * 90 + "vh";

        img.style.left = (Math.random() * -40 - 10) + "vw";

        const flySpeed = 8 + Math.random() * 12;

        const floatSpeed = 2 + Math.random() * 3;

        img.style.animationDuration = `${flySpeed}s, ${floatSpeed}s`;

        container.appendChild(img);
    }
}

const searchInput = document.getElementById("collection-search-input");
const suggestionsBox = document.getElementById("collection-search-suggestions");

searchInput.addEventListener("input", () => {
    const q = searchInput.value.toLowerCase();

    if (q.length === 0) {
        suggestionsBox.innerHTML = "";
        suggestionsBox.style.display = "none";
        renderCollection();
        return;
    }

    const matches = collection.filter(p =>
        p.name.toLowerCase().includes(q)
    );

    suggestionsBox.innerHTML = "";
    suggestionsBox.style.display = "block";

    matches.forEach(p => {
        const item = document.createElement("div");
        item.textContent = p.name;
        item.addEventListener("click", () => {
            searchInput.value = p.name;
            suggestionsBox.style.display = "none";
            renderFilteredCollection([p]);
        });
        suggestionsBox.appendChild(item);
    });

    if (matches.length === 0) {
        suggestionsBox.innerHTML = "<div>Nerasta</div>";
    }
    renderFilteredCollection(matches);
});