function toggleTheme() {
    document.body.classList.toggle('dark');
}
function ChangeText() {
    document.querySelector("h1").innerText="Перемикач";
}
function RandomColor() {
    document.body.style.backgroundColor = "#" + Math.floor(Math.random()*16777215).toString(16)
}
document.querySelector("button").onclick = randomColor;

function findMax() {
    let a= Number(document.getElementById("num1").value);
     let b= Number(document.getElementById("num2").value);
      let c= Number(document.getElementById("num3").value);
      let max = Math.max(a,b,c);
document.getElementById("result").textContent = "Найбільше число: " + max;
}