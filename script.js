const API_URL = "https://pokeapi.co/api/v2/pokemon/"

let canCatch = true;
let randomPokemons = [];
let collection = [];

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
            <h3>${p.name} (Lv. ${p.level})</h3>
            <img src="${p.sprites.front_default}">
            <p>Tipas: ${p.types[0].type.name}</p>
            <button class="train-btn">Train</button>
            <button class="fav-btn">${p.isFavorite ? "★" : "☆"}</button>
        `;
        card.querySelector(".train-btn").addEventListener("click", (e) => {
            e.stopPropagation();
            console.log("Train paspaustas:", p.name);
        });
        card.querySelector(".fav-btn").addEventListener("click", (e) => {
            e.stopPropagation();
            console.log("Favorite paspaustas:", p.name);
        });
         card.addEventListener("click", () => {
            console.log("Modal atidarymas:", p.name);
        });
         grid.appendChild(card);
    });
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
        level: 1,
        caughtAt: Date.now(),
        isFavorite: false
    };

    collection.push(caught);
    console.log("Kolekcija:", collection);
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
//////info sau - pokemonu gaudymo logika, 10 rendom generavimas kolekcija iki 50 kas 10 sec, veikia

