// Appointment records are stored in this array while the page is open.
let appointments = [
  { name: "Hassan Raza", phone: "03001234567", doctor: "Dr. Sarah Ahmed", date: todayDate(), time: "09:30", reason: "General check-up", status: "Scheduled" },
  { name: "Mariam Khan", phone: "03111234567", doctor: "Dr. Usman Ali", date: todayDate(), time: "10:30", reason: "Heart consultation", status: "Completed" },
  { name: "Ali Ahmed", phone: "03221234567", doctor: "Dr. Ayesha Noor", date: todayDate(), time: "11:00", reason: "Skin consultation", status: "Scheduled" }
];

function todayDate() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return today.getFullYear() + "-" + month + "-" + day;
}

const form = document.getElementById("appointmentForm");
const formSection = document.getElementById("appointmentFormSection");

document.getElementById("appointmentDate").min = todayDate();

document.getElementById("showFormButton").addEventListener("click", function () {
  formSection.style.display = "block";
  formSection.scrollIntoView({ behavior: "smooth" });
});

document.getElementById("hideFormButton").addEventListener("click", function () {
  formSection.style.display = "none";
});

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const newAppointment = {
    name: document.getElementById("patientName").value.trim(),
    phone: document.getElementById("patientPhone").value.trim(),
    doctor: document.getElementById("doctorName").value,
    date: document.getElementById("appointmentDate").value,
    time: document.getElementById("appointmentTime").value,
    reason: document.getElementById("reason").value.trim(),
    status: "Scheduled"
  };

  appointments.push(newAppointment);
  form.reset();
  document.getElementById("appointmentDate").min = todayDate();
  document.getElementById("formMessage").textContent = "Appointment saved successfully!";
  showAppointments();
});

function showAppointments() {
  const table = document.getElementById("appointmentTable");
  const searchText = document.getElementById("searchInput").value.toLowerCase();
  table.innerHTML = "";

  const filteredAppointments = appointments.filter(function (appointment) {
    return appointment.name.toLowerCase().includes(searchText) ||
           appointment.doctor.toLowerCase().includes(searchText) ||
           appointment.phone.includes(searchText);
  });

  document.getElementById("emptyMessage").style.display =
    filteredAppointments.length === 0 ? "block" : "none";

  filteredAppointments.forEach(function (appointment) {
    const originalIndex = appointments.indexOf(appointment);
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${escapeHTML(appointment.name)}</td>
      <td>${escapeHTML(appointment.phone)}</td>
      <td>${escapeHTML(appointment.doctor)}</td>
      <td>${appointment.date} • ${appointment.time}</td>
      <td>${escapeHTML(appointment.reason)}</td>
      <td><span class="status ${appointment.status}">${appointment.status}</span></td>
      <td>
        <select class="action-select" data-index="${originalIndex}" aria-label="Change appointment status">
          <option value="Scheduled" ${appointment.status === "Scheduled" ? "selected" : ""}>Scheduled</option>
          <option value="Completed" ${appointment.status === "Completed" ? "selected" : ""}>Completed</option>
          <option value="Cancelled" ${appointment.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
        </select>
      </td>`;
    table.appendChild(row);
  });

  document.querySelectorAll(".action-select").forEach(function (select) {
    select.addEventListener("change", function () {
      const index = Number(this.dataset.index);
      appointments[index].status = this.value;
      showAppointments();
    });
  });

  updateDashboard();
  showPatients();
}

function updateDashboard() {
  const total = appointments.length;
  const scheduled = appointments.filter(item => item.status === "Scheduled").length;
  const completed = appointments.filter(item => item.status === "Completed").length;
  const cancelled = appointments.filter(item => item.status === "Cancelled").length;

  document.getElementById("totalCount").textContent = total;
  document.getElementById("scheduledCount").textContent = scheduled;
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("cancelledCount").textContent = cancelled;
}

function showPatients() {
  const patientList = document.getElementById("patientList");
  patientList.innerHTML = "";
  const uniquePatients = [];

  appointments.forEach(function (appointment) {
    const alreadyAdded = uniquePatients.some(patient => patient.phone === appointment.phone);
    if (!alreadyAdded) uniquePatients.push(appointment);
  });

  uniquePatients.forEach(function (patient) {
    const initials = patient.name.split(" ").map(part => part[0]).slice(0, 2).join("").toUpperCase();
    const item = document.createElement("div");
    item.className = "patient-row";
    item.innerHTML = `<div class="patient-avatar">${escapeHTML(initials)}</div>
      <div><strong>${escapeHTML(patient.name)}</strong><p>${escapeHTML(patient.phone)}</p></div>`;
    patientList.appendChild(item);
  });
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, function (character) {
    const characters = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
    return characters[character];
  });
}

document.getElementById("searchInput").addEventListener("input", showAppointments);

document.querySelectorAll('nav a').forEach(function (link) {
  link.addEventListener("click", function () {
    // The navigation links move to the matching section of the page.
  });
});

showAppointments();
