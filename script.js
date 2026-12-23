const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  siteNav.classList.toggle("is-open", !isOpen);
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    siteNav.classList.remove("is-open");
  });
});

document.querySelector("#current-year").textContent = new Date().getFullYear();

const typingDialog = document.querySelector("#typing-dialog");
const typingInput = document.querySelector("#typing-input");
const promptElement = document.querySelector("#test-prompt");
const timeElement = document.querySelector("#typing-time");
const wpmElement = document.querySelector("#typing-wpm");
const accuracyElement = document.querySelector("#typing-accuracy");
const typingMessage = document.querySelector("#typing-message");
const sentences = [
  "Small steps every day lead to big ideas.",
  "Curiosity turns ordinary questions into new discoveries.",
  "Build a little, learn a lot, and keep going.",
  "Great ideas get better when you bring them to life."
];
let countdown;
let secondsLeft = 30;
let startedAt;

function resetTypingTest() {
  window.clearInterval(countdown);
  secondsLeft = 30;
  startedAt = null;
  promptElement.textContent = sentences[Math.floor(Math.random() * sentences.length)];
  typingInput.value = "";
  typingInput.disabled = false;
  timeElement.textContent = secondsLeft;
  wpmElement.textContent = "0";
  accuracyElement.textContent = "100%";
  typingMessage.textContent = "";
}

function updateTypingStats() {
  const typed = typingInput.value;
  const target = promptElement.textContent;
  let correct = 0;
  for (let index = 0; index < typed.length; index += 1) {
    if (typed[index] === target[index]) correct += 1;
  }
  const accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 100;
  const elapsedMinutes = Math.max((30 - secondsLeft) / 60, 1 / 60);
  wpmElement.textContent = String(Math.round((typed.trim().length / 5) / elapsedMinutes));
  accuracyElement.textContent = `${accuracy}%`;
  promptElement.classList.toggle("is-complete", typed === target);
  if (typed === target) {
    window.clearInterval(countdown);
    typingInput.disabled = true;
    typingMessage.textContent = "Sentence complete — lovely work!";
  }
}

document.querySelectorAll("[data-open-demo='typing']").forEach((button) => {
  button.addEventListener("click", () => {
    resetTypingTest();
    typingDialog.showModal();
    document.body.classList.add("dialog-open");
    typingInput.focus();
  });
});

typingInput.addEventListener("input", () => {
  if (!startedAt) {
    startedAt = Date.now();
    countdown = window.setInterval(() => {
      secondsLeft -= 1;
      timeElement.textContent = String(secondsLeft);
      updateTypingStats();
      if (secondsLeft <= 0) {
        window.clearInterval(countdown);
        typingInput.disabled = true;
        typingMessage.textContent = "Time! Start a new sentence to try again.";
      }
    }, 1000);
  }
  updateTypingStats();
});

document.querySelector("#typing-restart").addEventListener("click", () => {
  resetTypingTest();
  typingInput.focus();
});

typingDialog.addEventListener("close", () => {
  window.clearInterval(countdown);
  document.body.classList.remove("dialog-open");
});

const sortButton = document.querySelector("[data-sort-start]");
const sortBars = Array.from(document.querySelectorAll(".bar-chart i"));
const initialBarHeights = sortBars.map((bar) => Number.parseInt(bar.style.getPropertyValue("--bar-height"), 10));
let sorting = false;

sortButton.addEventListener("click", async () => {
  if (sorting) return;
  sorting = true;
  sortButton.disabled = true;
  sortButton.innerHTML = "Sorting in progress <span>…</span>";
  sortBars.forEach((bar, index) => {
    bar.style.height = `${initialBarHeights[(index + 3) % initialBarHeights.length]}%`;
    bar.classList.remove("is-sorted", "is-comparing");
  });

  const values = sortBars.map((bar) => Number.parseInt(bar.style.height, 10));
  for (let end = values.length - 1; end > 0; end -= 1) {
    for (let index = 0; index < end; index += 1) {
      sortBars[index].classList.add("is-comparing");
      sortBars[index + 1].classList.add("is-comparing");
      await new Promise((resolve) => window.setTimeout(resolve, 150));
      if (values[index] > values[index + 1]) {
        [values[index], values[index + 1]] = [values[index + 1], values[index]];
        sortBars[index].style.height = `${values[index]}%`;
        sortBars[index + 1].style.height = `${values[index + 1]}%`;
      }
      sortBars[index].classList.remove("is-comparing");
      sortBars[index + 1].classList.remove("is-comparing");
    }
    sortBars[end].classList.add("is-sorted");
  }
  sortBars[0].classList.add("is-sorted");
  sortButton.innerHTML = "Run it again <span>↻</span>";
  sortButton.disabled = false;
  sorting = false;
});
