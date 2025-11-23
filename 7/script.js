let index = 0;
const slides = document.querySelector(".slides");
const images = document.querySelectorAll(".slides img");

// Слайдер
document.querySelector(".left").onclick = () => {
  index = (index - 1 + images.length) % images.length;
  slides.style.transform = `translateX(${-index * 100}%)`;
};

document.querySelector(".right").onclick = () => {
  index = (index + 1) % images.length;
  slides.style.transform = `translateX(${-index * 100}%)`;
};

// Таби
document.querySelectorAll(".tab-buttons button").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-item").forEach(i => i.classList.remove("active"));
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

// Форма
document.getElementById("form").addEventListener("submit", e => {
  e.preventDefault();
  document.getElementById("status").textContent = "Повідомлення успішно надіслано!";
});

// Теми
document.getElementById("themeToggle").onclick = () => {
  document.body.classList.toggle("dark");
};

// Рік
document.getElementById("year").textContent = new Date().getFullYear();