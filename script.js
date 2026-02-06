
  const openBtn = document.getElementById("openBtn");
  const closeBtn = document.getElementById("closeBtn");
  const modal = document.getElementById("taskModal");

  openBtn.addEventListener("click", () => {
    modal.classList.remove("hidden");
  });

  closeBtn.addEventListener("click", () => {
    modal.classList.add("hidden");
  });


  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.classList.add("hidden");
    }
  });




document.addEventListener("DOMContentLoaded", () => {
  const taskTimeSelect = document.getElementById("taskTime");

  for (let h = 0; h <= 6; h++) {
    for (let m = 0; m < 60; m += 5) {
      if (h === 6 && m > 0) continue;

      const hr = h.toString().padStart(2, "0");
      const min = m.toString().padStart(2, "0");
      const option = document.createElement("option");
      option.value = `${hr}:${min}`;
      option.textContent = `${hr} hr ${min} min`;
      taskTimeSelect.appendChild(option);
    }
  }
});










let tasks = [];


const todoCol = document.getElementById("todoCol");


const savedTasks = localStorage.getItem("tasks");
if (savedTasks) {
  tasks = JSON.parse(savedTasks);
  tasks.forEach(task => renderTaskCard(task));
}


const saveTaskBtn = document.getElementById("saveTaskBtn");
saveTaskBtn.addEventListener("click", () => {
  const title = document.getElementById("taskTitle").value.trim();
  const description = document.getElementById("taskDescription").value.trim();
  const time = document.getElementById("taskTime").value;

  if (!title) return alert("Task title is required!");
  if (time === "00:00") return alert("Time period to complete task is required");
  if (!description) return alert("Task description cannot be empty");


  const [hours, minutes] = time.split(":").map(Number);
  const durationMinutes = hours * 60 + minutes;

  const task = {
    title,
    description,
    time,
    duration: durationMinutes,
    createdAt: new Date().getTime(),
    status: "todo"
  };

  tasks.push(task);
  localStorage.setItem("tasks", JSON.stringify(tasks));


  renderTaskCard(task);

 
  modal.classList.add("hidden");
  document.getElementById("taskTitle").value = "";
  document.getElementById("taskDescription").value = "";
  document.getElementById("taskTime").selectedIndex = 0;
});


function renderTaskCard(task) {
  const taskCard = document.createElement("div");
  taskCard.className = "bg-white p-2 mb-2 rounded shadow cursor-pointer hover:bg-gray-100 inline-flex items-center gap-3";

  const circle = document.createElement("div");
  circle.className = "w-4 h-4 rounded-full bg-green-500";
  task.circleElement = circle;

  const titleSpan = document.createElement("span");
  titleSpan.textContent = task.title;

  taskCard.appendChild(circle);
  taskCard.appendChild(titleSpan);


  taskCard.addEventListener("click", () => openTaskDetails(task));

 
  if (task.status === "todo") todoCol.appendChild(taskCard);
  if (task.status === "inprogress") inProgressCol.appendChild(taskCard);
  if (task.status === "done") doneCol.appendChild(taskCard);

  updateCircle(task);
}



function updateCircle(task) {
  const now = new Date().getTime();
  const elapsedMinutes = (now - task.createdAt) / 60000;
  const remainingPercent = Math.max(0, (task.duration - elapsedMinutes) / task.duration * 100);

  if (remainingPercent > 75) {
    task.circleElement.className = "w-4 h-4 rounded-full bg-green-500";
  } else if (remainingPercent > 50) {
    task.circleElement.className = "w-4 h-4 rounded-full bg-yellow-400";
  } else if (remainingPercent > 0) {
    task.circleElement.className = "w-4 h-4 rounded-full bg-red-500";
  } else {
    task.circleElement.className = "w-4 h-4 rounded-full bg-gray-400"; 
  }
}


setInterval(() => {
  tasks.forEach(task => {
    if (task.status === "todo") updateCircle(task);
  });
}, 10000);


const taskDetailsModal = document.getElementById("taskDetailsModal");
const detailTitle = document.getElementById("detailTitle");
const detailDescription = document.getElementById("detailDescription");
const detailTimeRemaining = document.getElementById("detailTimeRemaining");
const statusSelect = document.getElementById("statusSelect");
const saveStatusBtn = document.getElementById("saveStatusBtn");
const closeDetailsBtn = document.getElementById("closeDetailsBtn");

let currentTask = null;

function openTaskDetails(task) {
  currentTask = task;
  detailTitle.textContent = task.title;
  detailDescription.textContent = task.description;
  statusSelect.value = task.status;

 
  const remainingMinutes = Math.max(0, task.duration - (new Date().getTime() - task.createdAt) / 60000);
  detailTimeRemaining.textContent = `Time Remaining: ${Math.floor(remainingMinutes)} min`;

  taskDetailsModal.classList.remove("hidden");
}



saveStatusBtn.addEventListener("click", () => {
  if (!currentTask) return;

  const oldStatus = currentTask.status;
  const newStatus = statusSelect.value;
  if (oldStatus === newStatus) {
    taskDetailsModal.classList.add("hidden");
    return;
  }


  currentTask.status = newStatus;

 
  localStorage.setItem("tasks", JSON.stringify(tasks));

 
  moveTaskCard(currentTask, oldStatus, newStatus);

  taskDetailsModal.classList.add("hidden");
});



function moveTaskCard(task, oldStatus, newStatus) {
  let oldCol, newCol;
  if (oldStatus === "todo") oldCol = todoCol;
  if (oldStatus === "inprogress") oldCol = inProgressCol;
  if (oldStatus === "done") oldCol = doneCol;

  if (newStatus === "todo") newCol = todoCol;
  if (newStatus === "inprogress") newCol = inProgressCol;
  if (newStatus === "done") newCol = doneCol;

  
  const cards = Array.from(oldCol.children);
  const card = cards.find(c => c.textContent.includes(task.title));
  if (card) oldCol.removeChild(card);
  if (card) newCol.appendChild(card);
}


closeDetailsBtn.addEventListener("click", () => {
  taskDetailsModal.classList.add("hidden");
});



const deleteTaskBtn = document.getElementById("deleteTaskBtn");

deleteTaskBtn.addEventListener("click", () => {
  if (!currentTask) return;

 
  tasks = tasks.filter(t => t !== currentTask);


  localStorage.setItem("tasks", JSON.stringify(tasks));

 
  let col;
  if (currentTask.status === "todo") col = todoCol;
  if (currentTask.status === "inprogress") col = inProgressCol;
  if (currentTask.status === "done") col = doneCol;

  const cards = Array.from(col.children);
  const card = cards.find(c => c.textContent.includes(currentTask.title));
  if (card) col.removeChild(card);


  taskDetailsModal.classList.add("hidden");
  currentTask = null;
});



function getWeather(lat, lon, callback) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;

  fetch(url)
    .then(res => res.json())
    .then(data => {
      callback(null, data);
    })
    .catch(err => {
      callback(err, null);
    });
}

const latitude = 13.0827;
const longitude = 80.2707;

function displayWeather() {
  getWeather(latitude, longitude, (error, data) => {
    if (error) {
      console.error("Error fetching weather:", error);
      return;
    }

    const w = data.current_weather;

    const container = document.getElementById("weather-container");

    container.innerHTML = `
      <h2>Weather - Chennai</h2>
      <table border="1" cellpadding="5">
        <tr><th>Temperature</th><td>${w.temperature} °C</td></tr>
        <tr><th>Wind Speed</th><td>${w.windspeed} km/h</td></tr>
        <tr><th>Wind Direction</th><td>${w.winddirection}°</td></tr>
        <tr><th>Time</th><td>${w.time}</td></tr>
      </table>
    `;
  });
}









const cities = [
  { name: "Pune", latitude: 18.5204, longitude: 73.8567 },
  { name: "Mumbai", latitude: 19.0760, longitude: 72.8777 },
  { name: "Aurangabad", latitude: 19.8762, longitude: 75.3433 },
];

async function displayWeatherForCities() {
  const container = document.getElementById('city-weather-list');
  
 
  container.innerHTML = '';

  for (const city of cities) {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current_weather=true`;
      const res = await fetch(url);
      const data = await res.json();
      const w = data.current_weather;

     
      const cityDiv = document.createElement('div');
      cityDiv.className = "bg-white p-4 rounded-lg shadow-md border-l-4 border-black flex justify-between items-center";
      
      cityDiv.innerHTML = `
        <div>
          <h2 class="text-xl font-bold">${city.name}</h2>
          <p class="text-gray-500 text-sm">${w.time}</p>
        </div>
        <div class="text-right">
          <div class="text-2xl font-semibold">${w.temperature}°C</div>
          <div class="text-xs text-gray-400">Wind: ${w.windspeed} km/h</div>
        </div>
      `;

      container.appendChild(cityDiv);
    } catch (error) {
      console.error(`Failed to fetch weather for ${city.name}:`, error);
    }
  }
}










async function fetchGithubProfile(username) {
  const url = `https://api.github.com/users/${username}`;
  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`GitHub user not found: ${username}`);
  }

  return res.json();
}

async function displayGithubProfile(username) {
  try {
    const profile = await fetchGithubProfile(username);

    console.log("\n GitHub Profile");
    

    console.table({
      Username: profile.login,
      PublicRepos: profile.public_repos,
      Followers: profile.followers,
      Following: profile.following,
      ProfileURL: profile.html_url,
      CreatedAt: new Date(profile.created_at).toLocaleDateString()
    });
  } catch (err) {
    console.error("Error fetching GitHub profile:", err.message);
  }
}

 



async function main() {

  await displayWeather();
  await displayWeatherForCities();
  await displayGithubProfile("yashhhh18-bounteous"); 
}

main();