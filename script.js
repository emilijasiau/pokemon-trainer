const API_URL = "https://pokeapi.co/api/v2/pokemon/"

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
            <p>Tipas: ${p.types[0].type.name}</p>`;
        grid.appendChild(card); });
}

document.addEventListener("DOMContentLoaded", () => {
    loadRandomPokemons();
});