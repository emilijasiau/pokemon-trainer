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
