// Exploring the Cosmos — Milestone 3 JavaScript
// All page interactions are registered with addEventListener (no inline handlers).

const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector("#main-nav");
const factButton = document.querySelector("#fact-button");
const randomFact = document.querySelector("#random-fact");
const contactForm = document.querySelector("#contact-form");
const loadProfileButton = document.querySelector("#load-profile");
const profileResult = document.querySelector("#profile-result");

// Required DOM interaction: accessible mobile navigation toggle.
menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  mainNav.classList.toggle("is-open", !isExpanded);
  menuToggle.querySelector(".menu-label").textContent = isExpanded ? "Menu" : "Close";
});

// Close the mobile menu after a navigation link is selected.
mainNav.querySelectorAll("a").forEach((navLink) => {
  navLink.addEventListener("click", () => {
    mainNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.querySelector(".menu-label").textContent = "Menu";
  });
});

// Another DOM interaction: update the visible fact text on each button press.
const spaceFacts = [
  "A day on Venus is longer than its year.",
  "Saturn's average density is lower than the density of water.",
  "The footprints left by Apollo astronauts can remain on the Moon for millions of years.",
  "Jupiter has the shortest day of all the planets in our solar system."
];
let nextFactIndex = 0;

factButton.addEventListener("click", () => {
  randomFact.textContent = spaceFacts[nextFactIndex];
  nextFactIndex = (nextFactIndex + 1) % spaceFacts.length;
});

// Required form validation: errors appear in the page, clear when corrected,
// and prevent submission while any required field is invalid.
const formFields = [
  {
    input: document.querySelector("#contact-name"),
    error: document.querySelector("#name-error"),
    message: "Please enter your name."
  },
  {
    input: document.querySelector("#contact-email"),
    error: document.querySelector("#email-error"),
    message: "Please enter a valid email address."
  },
  {
    input: document.querySelector("#contact-message"),
    error: document.querySelector("#message-error"),
    message: "Please enter a message."
  }
];
const formStatus = document.querySelector("#form-status");

function validateField(field) {
  const value = field.input.value.trim();
  let errorMessage = "";

  if (value === "") {
    errorMessage = field.message;
  } else if (field.input.type === "email" && !field.input.validity.valid) {
    errorMessage = "Please enter an email in a valid format (example: name@example.com).";
  }

  field.error.textContent = errorMessage;
  field.input.setAttribute("aria-invalid", String(errorMessage !== ""));
  return errorMessage === "";
}

formFields.forEach((field) => {
  field.input.addEventListener("input", () => {
    validateField(field);
    formStatus.textContent = "Your changes have been checked.";
    formStatus.classList.remove("success");
  });
  field.input.addEventListener("blur", () => validateField(field));
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const results = formFields.map((field) => validateField(field));
  const firstInvalidField = formFields.find((field, index) => !results[index]);

  if (firstInvalidField) {
    formStatus.textContent = "Please correct the highlighted fields before submitting.";
    formStatus.classList.remove("success");
    firstInvalidField.input.focus();
    return;
  }

  formStatus.textContent = "Thank you! The form passed validation. This demo does not send or store your message.";
  formStatus.classList.add("success");
  contactForm.reset();
  formFields.forEach((field) => {
    field.error.textContent = "";
    field.input.setAttribute("aria-invalid", "false");
  });
});

// Optional bonus: fetch live public profile information from GitHub's API.
loadProfileButton.addEventListener("click", async () => {
  loadProfileButton.disabled = true;
  loadProfileButton.textContent = "Loading profile...";
  profileResult.textContent = "Contacting the GitHub API. Please wait.";

  try {
    const response = await fetch("https://api.github.com/users/octocat", {
      headers: { Accept: "application/vnd.github+json" }
    });

    if (!response.ok) {
      throw new Error(`The API returned status ${response.status}.`);
    }

    const profile = await response.json();
    const card = document.createElement("div");
    card.className = "profile-card";

    const avatar = document.createElement("img");
    avatar.src = profile.avatar_url;
    avatar.alt = `${profile.login} profile avatar`;

    const details = document.createElement("div");
    const name = document.createElement("h3");
    name.textContent = profile.name || profile.login;
    const username = document.createElement("p");
    username.textContent = `@${profile.login}`;
    const bio = document.createElement("p");
    bio.textContent = profile.bio || "No public bio provided.";
    const link = document.createElement("a");
    link.href = profile.html_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "View GitHub profile";

    details.append(name, username, bio, link);
    card.append(avatar, details);
    profileResult.replaceChildren(card);
  } catch (error) {
    profileResult.textContent = `Unable to load the profile right now. ${error.message} Please try again later.`;
  } finally {
    loadProfileButton.disabled = false;
    loadProfileButton.textContent = "Load sample profile";
  }
});
