const API_URL = "https://pokeapi.co/api/v2/pokemon/"

let canCatch = true;
let randomPokemons = [];
let collection = [];

function saveCollection() {
    localStorage.setItem("pokemonCollection", JSON.stringify(collection));
    updateFavoritesCount();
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
    loadCollection(); 
    loadRandomPokemons();
    renderCollection();

    document.getElementById("btn-refresh-random")
        .addEventListener("click", refreshPokemons);
});

function renderCollection() {
    const grid = document.getElementById("collection-grid");
    const emptyMsg = document.getElementById("collection-empty");
    grid.innerHTML = "";
    if (collection.length === 0) {
        emptyMsg.hidden = false;
        return;
    }
    emptyMsg.hidden = true;
     collection.forEach(p => {
        const card = document.createElement("article");
        card.classList.add("pokemon-card");
        card.classList.add(`type-${p.types[0].type.name}`);

        card.innerHTML = `
    <input type="checkbox" class="delete-checkbox" data-id="${p.id}">
    <h3>${p.name} (Lv. ${p.level})</h3>
    <p>XP: ${p.xp}/100</p>
    <img src="${p.sprites.front_default}">
    <p>Tipas: ${p.types[0].type.name}</p>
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
    openModal(p);
        });
         grid.appendChild(card);
    });
    updateFavoritesCount();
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

function openModal(pokemon) {
    const overlay = document.getElementById("modal-overlay");
    overlay.hidden = false;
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

function catchPokemon(pokemon) {
    if (!canCatch) {
        alert("Gali sugauti tik 1 Pokémoną! Paspausk mygtuką, kad gautum naujus.");
        return;
    }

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
        caughtAt: Date.now(),
        isFavorite: false
    };

collection.push(caught);
saveCollection();
renderCollection();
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