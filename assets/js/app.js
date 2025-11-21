
document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.querySelectorAll(".nav-link");
  const views = document.querySelectorAll(".view");
  const jumpButtons = document.querySelectorAll("[data-jump]");
  const themeToggle = document.getElementById("themeToggle");

  function setActiveView(name) {
    views.forEach(v => v.classList.toggle("view-active", v.dataset.view === name));
    navLinks.forEach(l => l.classList.toggle("nav-link-active", l.dataset.view === name));
    window.location.hash = name;
  }

  navLinks.forEach(link => link.addEventListener("click", () => setActiveView(link.dataset.view)));
  jumpButtons.forEach(btn => btn.addEventListener("click", () => setActiveView(btn.dataset.jump)));

  const initial = window.location.hash.replace("#", "");
  if (initial) setActiveView(initial);

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("iqueue-theme", theme);
    if (!themeToggle) return;
    const icon = themeToggle.querySelector(".chip-icon");
    const label = themeToggle.querySelector(".chip-label");
    if (theme === "light") {
      icon.textContent = "☀️"; label.textContent = "Light";
    } else {
      icon.textContent = "🌙"; label.textContent = "Dark";
    }
  }
  applyTheme(localStorage.getItem("iqueue-theme") || "dark");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "dark";
      applyTheme(cur === "dark" ? "light" : "dark");
    });
  }

  // Ops chart
  const ctx = document.getElementById("opsWaitChart");
  if (ctx && window.Chart) {
    const chart = new Chart(ctx.getContext("2d"), {
      type: "line",
      data: {
        labels: ["-25","-20","-15","-10","-5","Now"],
        datasets: [
          { label:"Avg wait (min)", data:[8,9,11,14,12,10], borderWidth:2, tension:0.3 },
          { label:"Throughput (pax/min)", data:[18,19,21,24,23,22], borderWidth:2, tension:0.3 }
        ]
      },
      options: { responsive:true, maintainAspectRatio:false }
    });
    setInterval(() => {
      const ds1 = chart.data.datasets[0];
      const ds2 = chart.data.datasets[1];
      ds1.data.shift(); ds2.data.shift();
      const lastWait = ds1.data[ds1.data.length-1] || 10;
      const lastThr = ds2.data[ds2.data.length-1] || 22;
      const newWait = Math.max(4, Math.min(18, lastWait + (Math.random()*4-2)));
      const newThr = Math.max(10, Math.min(30, lastThr + (Math.random()*4-2)));
      ds1.data.push(newWait);
      ds2.data.push(newThr);
      chart.update("quiet");
    }, 6000);
  }

  // Sensor status
  const sensorList = document.getElementById("sensorList");
  if (sensorList) {
    const sensors = [
      { id:"LiDAR S1 · North Concourse", status:"good" },
      { id:"LiDAR S2 · Security A", status:"good" },
      { id:"Radar R1 · Parking Deck A", status:"warn" },
      { id:"LiDAR S3 · Food Court", status:"good" }
    ];
    function renderSensors() {
      sensorList.innerHTML = "";
      sensors.forEach(s => {
        const li = document.createElement("li");
        const left = document.createElement("span");
        const right = document.createElement("span");
        const dot = document.createElement("span");
        dot.className = "dot " + (s.status === "good" ? "dot-good" : s.status === "warn" ? "dot-warn" : "dot-danger");
        left.append(dot, s.id);
        right.textContent = s.status === "good" ? "Online" : s.status === "warn" ? "Intermittent" : "Offline";
        li.append(left, right);
        sensorList.appendChild(li);
      });
    }
    renderSensors();
    setInterval(() => {
      const idx = Math.floor(Math.random()*sensors.length);
      sensors[idx].status = Math.random() < 0.7 ? "good" : "warn";
      renderSensors();
    }, 15000);
  }

  const cap = document.getElementById("capacityValue");
  if (cap) {
    setInterval(() => {
      cap.textContent = (60 + Math.round(Math.random()*25)) + "%";
    }, 8000);
  }

  const suggestionList = document.getElementById("suggestionList");
  const suggestionCountdown = document.getElementById("suggestionCountdown");
  if (suggestionList && suggestionCountdown) {
    const templates = [
      "Open TSA lane 3 in {min} minutes to keep max wait under 12 minutes.",
      "Redirect 1 agent from Check-in South to Security North in {min} minutes.",
      "Enable overflow queue for bag drop if arrivals continue for {min} minutes."
    ];
    let nextIn = 10;
    function newSuggestion() {
      suggestionList.innerHTML = "";
      const min = 3 + Math.floor(Math.random()*4);
      const text = templates[Math.floor(Math.random()*templates.length)].replace("{min}", min);
      const li = document.createElement("li");
      li.textContent = "• " + text;
      suggestionList.appendChild(li);
      nextIn = 15;
    }
    newSuggestion();
    setInterval(() => {
      nextIn -= 1;
      if (nextIn <= 0) newSuggestion();
      suggestionCountdown.textContent = "Next update in " + String(nextIn).padStart(2,"0") + "s";
    }, 1000);
  }

  // Employee view
  const countdownEl = document.getElementById("employeeCountdown");
  const pressureFill = document.getElementById("pressureFill");
  const pressureLabel = document.getElementById("pressureLabel");
  if (countdownEl && pressureFill && pressureLabel) {
    let remaining = 7*60;
    setInterval(() => {
      remaining = Math.max(0, remaining-1);
      const m = String(Math.floor(remaining/60)).padStart(2,"0");
      const s = String(remaining%60).padStart(2,"0");
      countdownEl.textContent = m+":"+s;
      const pct = 50 + Math.sin(Date.now()/30000)*30;
      pressureFill.style.width = pct + "%";
      if (pct < 40) pressureLabel.textContent = "Zone C · Low pressure";
      else if (pct < 70) pressureLabel.textContent = "Zone C · Medium pressure";
      else pressureLabel.textContent = "Zone C · High pressure";
    }, 1000);
  }

  // Parking
  const grid = document.getElementById("parkingGrid");
  const lotFilter = document.getElementById("lotFilter");
  if (grid && lotFilter) {
    const spots = [];
    const lots = ["A","B","C"];
    for (let i=0;i<24;i++){
      const lot = lots[Math.floor(i/8)];
      const num = (i%8)+1;
      spots.push({ id:lot+num, lot, free: Math.random()>0.3 });
    }
    function renderSpots(filter) {
      grid.innerHTML = "";
      spots.filter(s => filter==="all"||s.lot===filter).forEach(s=>{
        const div = document.createElement("div");
        div.className = "parking-spot " + (s.free ? "free":"busy");
        const label = document.createElement("div");
        label.className = "parking-spot-label";
        label.textContent = s.id;
        div.appendChild(label);
        grid.appendChild(div);
      });
    }
    renderSpots("all");
    lotFilter.addEventListener("change", ()=>renderSpots(lotFilter.value));
    setInterval(()=>{
      const idx = Math.floor(Math.random()*spots.length);
      spots[idx].free = !spots[idx].free;
      renderSpots(lotFilter.value);
    },7000);
  }

  const occupancyList = document.getElementById("occupancyList");
  if (occupancyList) {
    const venues = [
      { name:"Campus Gym", load:78 },
      { name:"Main Library", load:63 },
      { name:"Food Court", load:88 }
    ];
    function renderOcc() {
      occupancyList.innerHTML = "";
      venues.forEach(v=>{
        const li = document.createElement("li");
        const left = document.createElement("span");
        const right = document.createElement("span");
        left.textContent = v.name;
        right.textContent = v.load + "% busy";
        li.append(left,right);
        occupancyList.appendChild(li);
      });
    }
    renderOcc();
    setInterval(()=>{
      venues.forEach(v=>{
        v.load = Math.max(10, Math.min(100, v.load + (Math.random()*10-5)));
      });
      renderOcc();
    },9000);
  }
});
