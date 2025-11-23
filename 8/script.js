// Завантаження існуючих подарунків із LocalStorage
document.addEventListener("DOMContentLoaded", () => {
    const gifts = JSON.parse(localStorage.getItem("gifts")) || [];
    gifts.forEach(renderGift);
});

// Додавання подарунка
document.getElementById("addBtn").onclick = () => {
    const input = document.getElementById("giftInput");
    const name = input.value.trim();

    if (!name) {
        alert("Введіть подарунок!");
        return;
    }

    const gifts = JSON.parse(localStorage.getItem("gifts")) || [];
    gifts.push(name);
    localStorage.setItem("gifts", JSON.stringify(gifts));

    renderGift(name);
    input.value = "";
};

// Функція відображення подарунка
function renderGift(name) {
    const list = document.getElementById("giftList");

    const li = document.createElement("li");
    li.textContent = name;

    const del = document.createElement("button");
    del.textContent = "✖";
    del.classList.add("delete-btn");

    del.onclick = () => deleteGift(name, li);

    li.appendChild(del);
    list.appendChild(li);
}

// Видалення подарунка
function deleteGift(name, li) {
    let gifts = JSON.parse(localStorage.getItem("gifts")) || [];
    gifts = gifts.filter(g => g !== name);
    localStorage.setItem("gifts", JSON.stringify(gifts));

    li.remove();
}
