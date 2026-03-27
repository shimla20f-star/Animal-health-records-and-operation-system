// ================= THEME =================
function toggleTheme() {
  document.body.classList.toggle("dark-mode");
  let icon = document.getElementById("themeIcon");
  if (icon) {
    icon.innerText = document.body.classList.contains("dark-mode")
      ? "light_mode"
      : "dark_mode";
  }
}

// ================= DATE + TIME =================
function loadDateTime() {
  let now = new Date();
  let date = now.toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric"
  });
  let time = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  const dateEl = document.getElementById("date");
  if (dateEl) {
    dateEl.innerText = date + " | " + time;
  }
}
setInterval(loadDateTime, 1000);
loadDateTime();

// ================= APPOINTMENTS =================
let undoStack = [];
let redoStack = [];
let appointments = JSON.parse(localStorage.getItem("appointments")) || [];
const form = document.getElementById("appointmentForm");




if (form) {
  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const conSelect = document.getElementById("appointmentConsultant");

    const data = {
      owner: document.getElementById("ownerName")?.value || "",
      pet: document.getElementById("petName")?.value || "",
      petType: document.getElementById("petsType")?.value || "",
      consultant: conSelect.options[conSelect.selectedIndex].text,
      date: document.getElementById("appointmentDate")?.value || "",
      time: document.getElementById("appointmentTime")?.value || "",
      reason: document.getElementById("reason")?.value || "",
      status: document.getElementById("status")?.value || "",
      notes: document.getElementById("notes")?.value || ""
    };

    

    appointments.push(data);
    localStorage.setItem("appointments", JSON.stringify(appointments));
    renderTable();
    alert("Appointment Saved Successfully ✅");
    form.reset();
    closePopup();
  });
}

// Safe elements
const tableBody = document.getElementById("appointmentTableBody");
const searchStatus = document.getElementById("searchStatus");
const statusFilter = document.getElementById("statusFilter");

// Render Appointment Table
function renderTable() {
  const tableBody = document.getElementById("appointmentTableBody");
  if (!tableBody) return;

  tableBody.innerHTML = "";

  const searchText = document.getElementById("searchStatus")?.value.toLowerCase() || "";
  const statusVal = document.getElementById("statusFilter")?.value || "";

  appointments.forEach((app, index) => {
    if (
      app.owner.toLowerCase().includes(searchText) &&
      (statusVal === "" || app.status === statusVal)
    ) {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${app.owner}</td>
        <td>${app.pet}</td>
        <td>${app.consultant}</td>
        <td>${app.date}</td>
        <td>${app.time}</td>
        <td>${app.reason}</td>
        <td>${app.status}</td>
        <td>${app.notes}</td>
        <td>
          <button class="edit-btn" data-index="${index}">Edit</button>
          <button class="delete-btn" data-index="${index}">Delete</button>
        </td>
      `;
      tableBody.appendChild(row);
    }

    
  });


  
  // ================= EDIT APPOINTMENT =================
function editAppointment(index) {
  const app = appointments[index];
  if (!app) return;

  openPopup();

  document.getElementById("ownerName").value = app.owner;
  document.getElementById("petName").value = app.pet;
  document.getElementById("petsType").value = app.petType;
  document.getElementById("consultant").value = app.consultant;
  document.getElementById("appointmentDate").value = app.date;
  document.getElementById("appointmentTime").value = app.time;
  document.getElementById("reason").value = app.reason;
  document.getElementById("status").value = app.status;
  document.getElementById("notes").value = app.notes;

  // REMOVE old data
  appointments.splice(index, 1);

  // Save updated data when form submits again
  localStorage.setItem("appointments", JSON.stringify(appointments));
  renderTable();
}

// ================= DELETE APPOINTMENT =================
function deleteAppointment(index) {
  if (confirm("Delete this appointment?")) {

    const deleted = {
      data: appointments[index],
      index: index
    };

    appointments.splice(index, 1);
    localStorage.setItem("appointments", JSON.stringify(appointments));
    renderTable();

    // Show undo message
    showUndoToast(deleted);
  }
}

function showUndoToast(deletedItem) {
  const toast = document.createElement("div");
  toast.className = "undo-toast";
  toast.innerHTML = `
    Appointment deleted 
    <button id="undoBtn">UNDO</button>
  `;

  document.body.appendChild(toast);

  document.getElementById("undoBtn").onclick = function () {
    appointments.splice(deletedItem.index, 0, deletedItem.data);
    localStorage.setItem("appointments", JSON.stringify(appointments));
    renderTable();
    toast.remove();
  };

  // Auto disappear after 5 seconds
  setTimeout(() => {
    toast.remove();
  }, 1000);
}
function undoDelete() {
  if (undoStack.length === 0) {
    alert("Nothing to undo ❗");
    return;
  }

  const lastDeleted = undoStack.pop();

  // Restore item
  appointments.splice(lastDeleted.index, 0, lastDeleted.data);

  // Save for redo
  redoStack.push(lastDeleted);

  localStorage.setItem("appointments", JSON.stringify(appointments));
  renderTable();
}
function redoDelete() {
  if (redoStack.length === 0) {
    alert("Nothing to redo ❗");
    return;
  }

  const item = redoStack.pop();

  // Remove again
  appointments.splice(item.index, 1);

  // Save back to undo
  undoStack.push(item);

  localStorage.setItem("appointments", JSON.stringify(appointments));
  renderTable();
}

  // Add event listeners to buttons dynamically
  document.querySelectorAll(".edit-btn").forEach(btn => {
    btn.style.backgroundColor = "green";
    btn.style.color = "white";
    btn.style.border = "none";
    btn.style.padding = "4px 8px";
    btn.style.marginRight = "4px";
    btn.style.cursor = "pointer";

    btn.onclick = () => editAppointment(Number(btn.dataset.index));
  });

  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.style.backgroundColor = "red";
    btn.style.color = "white";
    btn.style.border = "none";
    btn.style.padding = "4px 8px";
    btn.style.cursor = "pointer";

    btn.onclick = () => deleteAppointment(Number(btn.dataset.index));
  });
}

// Events
if (searchStatus) {
  searchStatus.addEventListener("input", renderTable);
}
if (statusFilter) {
  statusFilter.addEventListener("change", renderTable);
}

// Popup
function openPopup() {
  const el = document.getElementById("appointmentPopup");
  if (el) el.style.display = "flex";
}

function closePopup() {
  const el = document.getElementById("appointmentPopup");
  if (el) el.style.display = "none";
}

// Prevent past date
const appointmentDateInput = document.getElementById("appointmentDate");
if (appointmentDateInput) {
  appointmentDateInput.min = new Date().toISOString().split("T")[0];
}

document.addEventListener("DOMContentLoaded", function () {
    renderTable(); // this will populate table with all appointments from localStorage
});

// ================= PETS =================
let pets = JSON.parse(localStorage.getItem("pets")) || [];
let editIndex = null;

const petForm = document.getElementById("petForm");

// Popup
function openPetPopup() {
  const el = document.getElementById("petPopup");
  if (el) el.style.display = "flex";
}

function closePetPopup() {
  const el = document.getElementById("petPopup");
  if (el) el.style.display = "none";

  if (petForm) petForm.reset();
  editIndex = null;
}

// Save Pet
if (petForm) {
  petForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const ageInput = document.getElementById("age");
    const weightInput = document.getElementById("weight");
    const age = parseFloat(ageInput.value);
    const weight = parseFloat(weightInput.value);

// ❌ Check empty or invalid
if (isNaN(age) || isNaN(weight)) {
  alert("Please enter valid age and weight ❗");
  return;
}

// ❌ Strict negative check
if (age < 0 || weight < 0) {
  alert("Age and Weight cannot be negative ❌");

  ageInput.value = "";
  weightInput.value = "";

  return;
}

    const pet = {
      petName: document.getElementById("petName")?.value || "",
      species: document.getElementById("species")?.value || "",
      breed: document.getElementById("breed")?.value || "",
      gender: document.getElementById("gender")?.value || "",
      age: document.getElementById("age")?.value || "",
      weight: document.getElementById("weight")?.value || "",
      color: document.getElementById("color")?.value || "",
      ownerName: document.getElementById("ownerName")?.value || "",
      phone: document.getElementById("phone")?.value || "",
      email: document.getElementById("email")?.value || "",
      address: document.getElementById("address")?.value || ""
    };

    if (editIndex !== null) {
      pets[editIndex] = pet;
    } else {
      pets.push(pet);
    }

    localStorage.setItem("pets", JSON.stringify(pets));

    renderPets();
    loadOwnersToAppointments();

    closePetPopup();
    alert("Pet saved successfully ✅");
    
  });
}


// Render Pets
function renderPets() {
  const container = document.getElementById("petCards");
  if (!container) return;

  container.innerHTML = "";

  pets.forEach((pet, index) => {
    const card = document.createElement("div");
    card.className = "pet-card";

    card.innerHTML = `
      <h3>${pet.petName}</h3>
      <p>${pet.species} - ${pet.breed}</p>
      <p><strong>Owner:</strong> ${pet.ownerName}</p>
      <button onclick="editPet(${index})">Edit</button>
      <button onclick="deletePet(${index})">Delete</button>
    `;
    card.addEventListener("click", (e) => {
  if (e.target.tagName === "BUTTON") return;

  alert(`🐾 Pet Details

Name: ${pet.petName}
Species: ${pet.species}
Breed: ${pet.breed}
Gender: ${pet.gender}
Age: ${pet.age}
Weight: ${pet.weight}
Color: ${pet.color}
Owner: ${pet.ownerName}
Phone: ${pet.phone}
Email: ${pet.email || "-"}
Address: ${pet.address || "-"}`);
});

    container.appendChild(card);
  });
}



// Edit / Delete
function editPet(index) {
  const pet = pets[index];
  editIndex = index;

  openPetPopup();

  document.getElementById("petName").value = pet.petName;
  document.getElementById("species").value = pet.species;
  document.getElementById("breed").value = pet.breed;
  document.getElementById("gender").value = pet.gender;
  document.getElementById("age").value = pet.age;
  document.getElementById("weight").value = pet.weight;
  document.getElementById("color").value = pet.color;
  document.getElementById("ownerName").value = pet.ownerName;
  document.getElementById("phone").value = pet.phone;
  document.getElementById("email").value = pet.email;
  document.getElementById("address").value = pet.address;
}

function deletePet(index) {
  if (confirm("Delete this pet?")) {
    pets.splice(index, 1);
    localStorage.setItem("pets", JSON.stringify(pets));
    renderPets();
    loadOwnersToAppointments();
  }
}

// Load Owners
function loadOwnersToAppointments() {
  const ownerDropdown = document.getElementById("ownerName");
  const petDropdown = document.getElementById("petName");
  const petTypeInput = document.getElementById("petsType");

  if (!ownerDropdown || !petDropdown) return;

  // Clear
  ownerDropdown.innerHTML = "<option value=''>Select Owner</option>";

  // Unique owners
  const owners = [...new Set(pets.map(p => p.ownerName))];

  owners.forEach(owner => {
    const option = document.createElement("option");
    option.value = owner;
    option.textContent = owner;
    ownerDropdown.appendChild(option);
  });

  // When owner changes → filter pets
  ownerDropdown.onchange = function () {
    const selectedOwner = this.value;

    petDropdown.innerHTML = "<option value=''>Select Pet</option>";

    pets
      .filter(p => p.ownerName === selectedOwner)
      .forEach(p => {
        const option = document.createElement("option");
        option.value = p.petName;
        option.textContent = p.petName;
        option.dataset.type = p.species;

        petDropdown.appendChild(option);
      });

    petTypeInput.value = "";
  };

  // When pet changes → auto-fill type
  petDropdown.onchange = function () {
    const selected = this.options[this.selectedIndex];
    petTypeInput.value = selected.dataset.type || "";
  };
}

// Initial Load
renderPets();
loadOwnersToAppointments();


function openPetDetail(pet) {
  const popup = document.getElementById("petDetailPopup");
  const content = document.getElementById("petDetailContent");

  content.innerHTML = `
    <h2>${pet.petName}</h2>
    <p><strong>Species:</strong> ${pet.species}</p>
    <p><strong>Breed:</strong> ${pet.breed}</p>
    <p><strong>Gender:</strong> ${pet.gender}</p>
    <p><strong>Age:</strong> ${pet.age}</p>
    <p><strong>Weight:</strong> ${pet.weight}</p>
    <p><strong>Color:</strong> ${pet.color}</p>
    <p><strong>Owner:</strong> ${pet.ownerName}</p>
    <p><strong>Phone:</strong> ${pet.phone}</p>
    <p><strong>Email:</strong> ${pet.email || "-"}</p>
    <p><strong>Address:</strong> ${pet.address || "-"}</p>
  `;

  // Show the popup
  popup.style.display = "flex";

  // Optional: close when clicking outside the content
  popup.addEventListener("click", function(e) {
    if (e.target === popup) closePetDetail();
  });
}

function closePetDetail() {
  const popup = document.getElementById("petDetailPopup");
  if (popup) popup.style.display = "none";
}


function searchPet() {
  const input = document.getElementById("searchPet");
  if (!input) return;

  const term = input.value.toLowerCase();

  document.querySelectorAll(".pet-card").forEach(card => {
    card.style.display = card.innerText.toLowerCase().includes(term)
      ? "block"
      : "none";
  });
}



// ================= CHATBOT =================
// ================= CHATBOT =================
function toggleChatbot() {
  const bot = document.getElementById("chatbot");
  bot.style.display = bot.style.display === "flex" ? "none" : "flex";
}

function handleKey(e) {
  if (e.key === "Enter") sendMessage();
}

function sendMessage() {
  const input = document.getElementById("userInput");
  const message = input.value.trim();
  if (!message) return;

  addMessage(message, "user-msg");

  const response = getBotResponse(message.toLowerCase());
  setTimeout(() => addMessage(response, "bot-msg"), 500);

  input.value = "";
}

function addMessage(text, className) {
  const chatBody = document.getElementById("chatBody");
  const msg = document.createElement("p");
  msg.className = className;
  msg.innerText = text;
  chatBody.appendChild(msg);
  chatBody.scrollTop = chatBody.scrollHeight;
}

// ================= Chatbot Responses =================
function getBotResponse(msg) {
  msg = msg.toLowerCase().replace(/[^\w\s]/gi, "").trim();

  // Greetings
  if (msg.includes("hi") || msg.includes("hello") || msg.includes("hey")) {
    return "Hello! 👋 How can I assist you with your pets or veterinary needs today?";
  }

  if (msg.includes("thanks") || msg.includes("thank you")) {
    return "You're welcome! 😊";
  }

  // Pet Care
  if (msg.includes("dog") || msg.includes("cat") || msg.includes("animal") || msg.includes("pet")) {
    return "🐾 Pets need proper nutrition, vaccination, regular checkups, grooming, and exercise to stay healthy. Do you want tips for a specific pet?";
  }

  // Medicine / Treatment
  if (msg.includes("medicine") || msg.includes("drug") || msg.includes("treatment")) {
    return "💊 Medicines should always follow a veterinarian's instructions. Never give human medicine to pets. I can give general guidance for common veterinary treatments.";
  }

  // Injections / Vaccinations
  if (msg.includes("injection") || msg.includes("vaccine") || msg.includes("vaccination")) {
    return "💉 Vaccinations are essential for preventing diseases. Common injections include rabies, distemper, parvo, and kennel cough for dogs, and rabies, FVRCP for cats. Always consult a veterinarian for the correct schedule and dosage.";
  }

  // Dog Vaccination by Age
  if (msg.includes("dog") && msg.includes("vaccination")) {
    return `💉 Dog Vaccination Guide by Age:

🐶 Puppy (6–8 weeks):
- DHPP (Distemper, Hepatitis, Parvovirus, Parainfluenza) – 1st dose
- Bordetella (optional)

🐶 Puppy (10–12 weeks):
- DHPP – 2nd dose
- Leptospirosis (optional, region-specific)

🐶 Puppy (14–16 weeks):
- DHPP – 3rd dose
- Rabies – 1st dose

🐶 Adult Dog (>1 year):
- DHPP – booster annually
- Rabies – booster annually
- Bordetella – every 6–12 months
- Leptospirosis – annually if needed

⚠️ Note: Always consult a veterinarian for exact timing and dosage.`;
  }

  // Dog Symptoms / Sick
  if (msg.includes("dog") && (msg.includes("sick") || msg.includes("not well") || msg.includes("symptom"))) {
    return `⚠️ Signs that a dog may be unwell:
- Lethargy or unusual tiredness
- Loss of appetite
- Vomiting or diarrhea
- Persistent coughing or sneezing
- Difficulty breathing or wheezing
- Excessive thirst or urination
- Swelling, lumps, or sores
- Itching, rashes, or hair loss
- Behavioral changes (aggression, anxiety, hiding)
- Pale gums or bleeding

If you notice any of these, contact a veterinarian immediately.`;
  }

  // Default
  return "Sorry, I can assist with veterinary topics like pet care, injections, food, medicines, allergies, appointments, inventory, billing, and emergency advice. Could you rephrase your question?";
}
 




//SETTINGS
// LOAD SETTINGS
window.onload = function () {
  const s = JSON.parse(localStorage.getItem("settings")) || {};

  document.getElementById("language").value = s.language || "English";
  document.getElementById("clinicName").value = s.name || "";
  document.getElementById("clinicAddress").value = s.address || "";
  document.getElementById("clinicPhone").value = s.phone || "";
  document.getElementById("clinicEmail").value = s.email || "";
  document.getElementById("themeColor").value = s.color || "#2196f3";

  applyTheme(s.color);
};

// CONFIRM SAVE
function confirmSave() {
  let confirmAction = confirm("Do you want to save settings?");
  if (confirmAction) {
    saveSettings();
    alert("Settings saved successfully ✅");
  }
}

// SAVE SETTINGS
function saveSettings() {
  const settings = {
    language: document.getElementById("language").value,
    name: document.getElementById("clinicName").value,
    address: document.getElementById("clinicAddress").value,
    phone: document.getElementById("clinicPhone").value,
    email: document.getElementById("clinicEmail").value,
    color: document.getElementById("themeColor").value
  };

  localStorage.setItem("settings", JSON.stringify(settings));

  applyTheme(settings.color);
}

// APPLY THEME COLOR
function applyTheme(color) {
  document.documentElement.style.setProperty("--main-color", color);
}

// EXPORT DATA
function exportData() {
  const data = {
    pets: JSON.parse(localStorage.getItem("pets")),
    appointments: JSON.parse(localStorage.getItem("appointments")),
    medical: JSON.parse(localStorage.getItem("medRecords")),
    settings: JSON.parse(localStorage.getItem("settings"))
  };

  const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "backup.json";
  a.click();
}

// IMPORT DATA
document.getElementById("importFile").addEventListener("change", function(e){
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(event){
    const data = JSON.parse(event.target.result);

    if (data.pets) localStorage.setItem("pets", JSON.stringify(data.pets));
    if (data.appointments) localStorage.setItem("appointments", JSON.stringify(data.appointments));
    if (data.medical) localStorage.setItem("medRecords", JSON.stringify(data.medical));
    if (data.settings) localStorage.setItem("settings", JSON.stringify(data.settings));

    alert("Data imported successfully ✅");
  };
  reader.readAsText(file);
});


//CONSULT
// ================= CONSULTANTS =================
// ================= CONSULTANTS =================
let consultants = JSON.parse(localStorage.getItem("consultants")) || [];
let consultantEditIndex = null;

const consultantForm = document.getElementById("consultantForm");
const consultantCards = document.getElementById("consultantCards");

// OPEN POPUP
function openConsultantPopup() {
  const el = document.getElementById("consultantPopup");
  if (el) el.style.display = "flex";

  // Attach click listeners for days
  document.querySelectorAll(".day-btn").forEach(btn => {
    btn.onclick = () => btn.classList.toggle("active");
  });

  // Attach click listeners for times
  document.querySelectorAll(".time-btn").forEach(btn => {
    btn.onclick = () => btn.classList.toggle("active");
  });
}

// CLOSE POPUP
function closeConsultantPopup() {
  const el = document.getElementById("consultantPopup");
  if (el) el.style.display = "none";
  if (consultantForm) consultantForm.reset();
  consultantEditIndex = null;
  document.getElementById("preview").style.display = "none";
  // Remove active buttons
  document.querySelectorAll(".day-btn, .time-btn").forEach(btn => btn.classList.remove("active"));
}

// IMAGE PREVIEW
function previewImage(event) {
  const output = document.getElementById("preview");
  output.src = URL.createObjectURL(event.target.files[0]);
  output.style.display = "block";
}

// TOGGLE ACTIVE DAY/TIME BUTTONS
document.querySelectorAll(".day-btn").forEach(btn => {
  btn.addEventListener("click", () => btn.classList.toggle("active"));
});
document.querySelectorAll(".time-btn").forEach(btn => {
  btn.addEventListener("click", () => btn.classList.toggle("active"));
});

// SAVE CONSULTANT
if (consultantForm) {
  consultantForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("conName").value.trim();
    const id = document.getElementById("conId").value.trim();

    // 🚫 Duplicate Full Name or ID
    if (
      consultantEditIndex === null &&
      (consultants.some(c => c.id === id) || consultants.some(c => c.name.toLowerCase() === name.toLowerCase()))
    ) {
      alert("Consultant ID or Full Name already exists!");
      return;
    }

    const photoEl = document.getElementById("preview");
    const photo = photoEl.style.display === "block" ? photoEl.src : "";

    // Selected days & times
    const selectedDays = Array.from(document.querySelectorAll(".day-btn.active")).map(btn => btn.textContent);
    const selectedTimes = Array.from(document.querySelectorAll(".time-btn.active")).map(btn => btn.textContent);

    if (selectedDays.length === 0) { alert("Please select available days"); return; }
    if (selectedTimes.length === 0) { alert("Please select available times"); return; }
    if (!photo) { alert("Profile photo is mandatory"); return; }

    const consultant = {
      name: name,
      id: id,
      qualification: document.getElementById("conQualification").value,
      specialization: document.getElementById("conSpecialization").value,
      phone: document.getElementById("conPhone").value,
      email: document.getElementById("conEmail").value,
      address: document.getElementById("conAddress").value,
      experience: document.getElementById("conExperience").value,
      days: selectedDays,
      times: selectedTimes,
      type: document.getElementById("conType").value,
      photo: photo
    };

    if (consultantEditIndex !== null) {
      consultants[consultantEditIndex] = consultant;
    } else {
      consultants.push(consultant);
    }

    localStorage.setItem("consultants", JSON.stringify(consultants));
    renderConsultants();
    closeConsultantPopup();
    alert("Consultant saved successfully ✅");
    updateAppointmentsDropdown();
  });
}

// RENDER CONSULTANT CARDS
function renderConsultants() {
  if (!consultantCards) return;
  consultantCards.innerHTML = "";

  consultants.forEach((con, index) => {
    const card = document.createElement("div");
    card.className = "consultant-card";

    card.innerHTML = `
      <img src="${con.photo || 'https://via.placeholder.com/80'}">
      <h3>${con.name}</h3>
      <p>${con.specialization}</p>
      <button class="edit-btn" onclick="editConsultant(${index}); event.stopPropagation()">Edit</button>
      <button class="delete-btn" onclick="deleteConsultant(${index}); event.stopPropagation()">Delete</button>
    `;

    card.addEventListener("click", () => showConsultantDetails(con));
    consultantCards.appendChild(card);
  });
}

// EDIT CONSULTANT
function editConsultant(index) {
  const con = consultants[index];
  consultantEditIndex = index;
  openConsultantPopup();

  document.getElementById("conName").value = con.name;
  document.getElementById("conId").value = con.id;
  document.getElementById("conQualification").value = con.qualification;
  document.getElementById("conSpecialization").value = con.specialization;
  document.getElementById("conPhone").value = con.phone;
  document.getElementById("conEmail").value = con.email;
  document.getElementById("conAddress").value = con.address;
  document.getElementById("conExperience").value = con.experience;
  document.getElementById("conType").value = con.type;

  if (con.photo) {
    const preview = document.getElementById("preview");
    preview.src = con.photo;
    preview.style.display = "block";
  }

  // Restore active buttons
  document.querySelectorAll(".day-btn, .time-btn").forEach(btn => btn.classList.remove("active"));
  con.days.forEach(day => {
    Array.from(document.querySelectorAll(".day-btn")).find(b => b.textContent === day)?.classList.add("active");
  });
  con.times.forEach(time => {
    Array.from(document.querySelectorAll(".time-btn")).find(b => b.textContent === time)?.classList.add("active");
  });
}

// DELETE CONSULTANT
function deleteConsultant(index) {
  if (confirm("Delete this consultant?")) {
    consultants.splice(index, 1);
    localStorage.setItem("consultants", JSON.stringify(consultants));
    renderConsultants();
    updateAppointmentsDropdown();
  }
}

// DETAILS POPUP
function showConsultantDetails(con) {
  const popup = document.getElementById("consultantDetailPopup");
  const content = document.getElementById("consultantDetailContent");

  content.innerHTML = `
    <h2>${con.name}</h2>
    <p><strong>ID:</strong> ${con.id}</p>
    <p><strong>Qualification:</strong> ${con.qualification}</p>
    <p><strong>Specialization:</strong> ${con.specialization}</p>
    <p><strong>Phone:</strong> ${con.phone}</p>
    <p><strong>Email:</strong> ${con.email || "-"}</p>
    <p><strong>Address:</strong> ${con.address || "-"}</p>
    <p><strong>Experience:</strong> ${con.experience || "-"}</p>
    <p><strong>Available Days:</strong> ${con.days.join(", ")}</p>
    <p><strong>Available Times:</strong> ${con.times.join(", ")}</p>
    <p><strong>Consultation Type:</strong> ${con.type}</p>
    <img src="${con.photo || 'https://via.placeholder.com/80'}" style="width:80px; border-radius:50%; margin-top:10px;">
    <br><br>
    <button class="ok-btn" onclick="document.getElementById('consultantDetailPopup').style.display='none'">OK</button>
  `;

  popup.style.display = "flex";
}

// SEARCH CONSULTANTS
function searchConsultant() {
  const term = document.getElementById("searchConsultant").value.toLowerCase();
  document.querySelectorAll(".consultant-card").forEach(card => {
    card.style.display = card.innerText.toLowerCase().includes(term) ? "block" : "none";
  });
}

// INITIAL LOAD
renderConsultants();

// =================== APPOINTMENTS UPDATE ===================
// This function updates the consultant dropdown in your appointments page automatically
function updateAppointmentsDropdown() {
  if (localStorage.getItem("appointmentsConsultants")) {
    localStorage.setItem("appointmentsConsultants", JSON.stringify(consultants.map(c => c.name)));
  } else {
    localStorage.setItem("appointmentsConsultants", JSON.stringify(consultants.map(c => c.name)));
  }
}
// RENDER CARDS
function renderConsultants() {
  if (!consultantCards) return;

  consultantCards.innerHTML = "";

  consultants.forEach((con, index) => {
    const card = document.createElement("div");
    card.className = "consultant-card";

    card.innerHTML = `
      <img src="${con.photo || 'https://via.placeholder.com/80'}">
      <h3>${con.name}</h3>
      <p>${con.specialization}</p>

      <button class="edit-btn" onclick="editConsultant(${index}); event.stopPropagation()">Edit</button>
      <button class="delete-btn" onclick="deleteConsultant(${index}); event.stopPropagation()">Delete</button>
    `;

    card.addEventListener("click", () => showConsultantDetails(con));

    consultantCards.appendChild(card);
  });
}

// EDIT
function editConsultant(index) {
  const con = consultants[index];
  consultantEditIndex = index;

  openConsultantPopup();

  document.getElementById("conName").value = con.name;
  document.getElementById("conId").value = con.id;
  document.getElementById("conSpecialization").value = con.specialization;
  document.getElementById("conPhone").value = con.phone;
  document.getElementById("conEmail").value = con.email;
  document.getElementById("conExperience").value = con.experience;

  if (con.photo) {
    const preview = document.getElementById("preview");
    preview.src = con.photo;
    preview.style.display = "block";
  }
}

// DELETE
function deleteConsultant(index) {
  if (confirm("Delete this consultant?")) {
    consultants.splice(index, 1);
    localStorage.setItem("consultants", JSON.stringify(consultants));
    renderConsultants();
  }
}

// DETAILS POPUP
function showConsultantDetails(con) {
  const popup = document.getElementById("consultantDetailPopup");
  const content = document.getElementById("consultantDetailContent");

  content.innerHTML = `
    <h2>${con.name}</h2>
    <p><strong>ID:</strong> ${con.id}</p>
    <p><strong>Specialization:</strong> ${con.specialization}</p>
    <p><strong>Phone:</strong> ${con.phone}</p>
    <p><strong>Email:</strong> ${con.email || "-"}</p>
    <p><strong>Experience:</strong> ${con.experience || "-"}</p>
    <img src="${con.photo || 'https://via.placeholder.com/80'}" style="width:80px; border-radius:50%; margin-top:10px;">
    <br><br>
    <button class="ok-btn" onclick="document.getElementById('consultantDetailPopup').style.display='none'">OK</button>
  `;

  popup.style.display = "flex";
}

// SEARCH
function searchConsultant() {
  const input = document.getElementById("searchConsultant");
  if (!input) return;

  const term = input.value.toLowerCase();

  document.querySelectorAll(".consultant-card").forEach(card => {
    card.style.display = card.innerText.toLowerCase().includes(term)
      ? "block"
      : "none";
  });
}

// INITIAL LOAD
renderConsultants();

// ===== SIDEBAR SEARCH =====
document.addEventListener("DOMContentLoaded", function () {

  const searchInput = document.getElementById("menuSearch");
  const menuItems = document.querySelectorAll(".links li");

  searchInput.addEventListener("keyup", function () {
    const filter = searchInput.value.toLowerCase();

    menuItems.forEach(item => {
      const text = item.textContent.toLowerCase();

      // Ignore hr lines
      if (item.querySelector("hr")) return;

      if (text.includes(filter)) {
        item.style.display = "flex";
      } else {
        item.style.display = "none";
      }
    });
  });

});


// SIDEBAR SEARCH FILTER
const searchInput = document.getElementById("sidebarSearch");
const sidebarItems = document.querySelectorAll(".sidebar .links li");

// listen for input changes
searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase().trim();

  sidebarItems.forEach(li => {
    // get the link text only (ignores icon)
    const text = li.querySelector("a")?.textContent.toLowerCase() || "";

    if (text.includes(query)) {
      li.style.display = "flex"; // show matching items
    } else {
      li.style.display = "none"; // hide non-matching items
    }
  });
});





