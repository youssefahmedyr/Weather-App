let HTML = {
  key: "bf339e8a9f1e41e5896114839251109",
  searchInput: document.getElementById("searchInput"),
  searchBtn: document.getElementById("searchBtn"),

  cityEl: document.querySelector(".col-md-7 .info .d-flex h2"),
  dateEl: document.querySelector(".col-md-7 .info p span"),
  tempEl: document.querySelector(".col-md-7 .display-1"),
  iconEl: document.querySelector(
    ".col-md-7 .d-flex.justify-content-between img"
  ),
  condEl: document.querySelector(".col-md-7 .condition"),
  smallEls: document.querySelectorAll(".col-md-7 .row .info p"),

  nextEls: document.querySelectorAll(".col-md-5 .inner .info"),
};

let notyf = new Notyf({ position: { x: "right", y: "top" } });

function deleteInput() {
  HTML.searchInput.value = "";
}

function getLocalIcon(condition) {
  let src = "";
  condition = condition.toLowerCase();

  if (condition.includes("sun")) {
    src = "images/sun.png";
  } else if (condition.includes("partly")) {
    src = "images/half-sun.png";
  } else if (condition.includes("cloud")) {
    src = "images/cloud.png";
  } else if (condition.includes("rain")) {
    src = "images/rain.png";
  }
    else if (condition.includes("moon")) {
    src = "images/moon.png";
  } else {
    src = "images/half-sun.png";
  }

  return src;
}

function showToday(data) {
  let today = data.forecast.forecastday[0];

  HTML.cityEl.innerHTML = data.location.name;
  HTML.dateEl.innerHTML = today.date;

  HTML.tempEl.innerHTML = data.current.temp_c + "°C";
  HTML.condEl.innerHTML = data.current.condition.text;
  HTML.iconEl.src = getLocalIcon(data.current.condition.text);

  if (HTML.smallEls.length >= 3) {
    HTML.smallEls[0].innerHTML = data.current.humidity + "%";
    HTML.smallEls[1].innerHTML = data.current.wind_kph + " km/h";
    HTML.smallEls[2].innerHTML = data.current.wind_dir;
  }
}

function showNextDays(data) {
  let forecast = data.forecast.forecastday;
  let maxDays = forecast.length > 2 ? 2 : forecast.length - 1;

  for (let i = 1; i <= maxDays; i++) {
    let day = forecast[i];
    let box = HTML.nextEls[i - 1];
    if (!box) continue;

    let h3 = box.querySelector("h3");
    let img = box.querySelector("img");
    let h5 = box.querySelector("h5");
    let h6 = box.querySelector("h6");
    let pCond = box.querySelector(".condition");

    h3.innerHTML = day.date;
    img.src = getLocalIcon(day.day.condition.text);
    h5.innerHTML = day.day.maxtemp_c + "°C";
    h6.innerHTML = day.day.mintemp_c + "°C";
    pCond.innerHTML = day.day.condition.text;
  }
}

async function getWeather(place, days) {
  let res = await fetch(
    `https://api.weatherapi.com/v1/forecast.json?key=${HTML.key}&q=${place}&days=${days}`
  );
  let data = await res.json();

  if (!data) {
    notyf.error("Could not load weather data.");
    return;
  }

  showToday(data);
  showNextDays(data);
}

async function searchWeather() {
  let q = HTML.searchInput.value.trim();

  if (!q) {
    notyf.error("Please enter a city or country name.");
    HTML.searchInput.classList.add("is-invalid");
    return;
  }

  let res = await fetch(
    `https://api.weatherapi.com/v1/search.json?key=${HTML.key}&q=${q}`
  );
  let array = await res.json();

  if (!array) {
    notyf.error("No results found.");
    HTML.searchInput.classList.add("is-invalid");
    return;
  }

  if (array.length > 1) {
    notyf.error("Multiple results found. Please add more details.");
    HTML.searchInput.classList.add("is-invalid");
    return;
  } else {
    let name = array[0].name;
    HTML.searchInput.classList.remove("is-invalid");
    HTML.searchInput.classList.add("is-valid");
    notyf.success("Loading weather...");
    deleteInput();

    await getWeather(name, 3);
  }
}

HTML.searchBtn.addEventListener("click", searchWeather);

getWeather("Cairo", 3);
