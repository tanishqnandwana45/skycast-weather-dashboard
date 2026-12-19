# 🌤️ Skycast – Weather Dashboard

A modern, responsive weather dashboard built using HTML, CSS, and JavaScript. It uses the WeatherAPI.com API to display real-time weather information, hourly forecasts, and a 5-day weather forecast for cities around the world.

## 🚀 Live Demo

Coming Soon!

## 📸 Project Preview

Skycast provides a clean, modern dashboard with a gradient background, glassmorphism cards, and interactive weather information.

## ✨ Features

- 🌍 Search weather by city name.
- 📍 Get weather using your current location.
- 🌡️ Real-time temperature information.
- 🌤️ Weather conditions with dynamic icons.
- 💧 Humidity and wind speed.
- 🌡️ Feels-like temperature.
- 🌅 Sunrise and sunset timings.
- 📊 Next 48 hours temperature chart.
- 📅 5-day weather forecast.
- 🔄 Switch between Celsius and Fahrenheit.
- 🕘 Recent city search history.
- 💾 Save weather readings using Local Storage.
- 📱 Responsive user interface.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Webpage structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application logic and interactivity |
| WeatherAPI.com | Real-time weather data |
| Fetch API | Fetching weather information |
| JSON | Handling API responses |
| Local Storage | Saving search history and readings |
| HTML Canvas | Drawing temperature charts |
| Git & GitHub | Version control and project hosting |

## 📂 Project Structure

```text
Skycast/
│
├── index.html       # Main HTML structure
├── style.css        # Styling and responsive design
├── app.js           # JavaScript and API integration
└── README.md        # Project documentation
```

## ⚙️ Installation and Setup

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/skycast-weather-dashboard.git
```

### 2. Open Project Folder

```bash
cd skycast-weather-dashboard
```

### 3. Get an API Key

1. Visit [WeatherAPI.com](https://www.weatherapi.com/).
2. Create a free account.
3. Generate your API key.

### 4. Configure API Key

Open `app.js` and add your API key:

```javascript
const API_KEY = "YOUR_WEATHER_API_KEY";
```

Do not commit your real API key to a public repository.

For public deployment, use a backend server to protect your API credentials.

### 5. Run the Project

Open `index.html` using VS Code Live Server.

Alternatively, open the HTML file directly in your browser.

## 🔑 API Used

**WeatherAPI.com**

The application uses the WeatherAPI Forecast endpoint:

```text
https://api.weatherapi.com/v1/forecast.json
```

The API provides:

- Current weather conditions.
- Temperature and feels-like temperature.
- Humidity and wind information.
- Weather icons and descriptions.
- Hourly weather forecasts.
- Daily weather forecasts.
- Sunrise and sunset timings.

## 📚 Concepts Learned

This project helped me understand and practice:

1. HTML page structure and semantic elements.
2. CSS Flexbox, Grid and responsive design.
3. JavaScript variables, functions and objects.
4. DOM manipulation using `querySelector()`.
5. Event handling using `addEventListener()`.
6. API integration using the Fetch API.
7. Asynchronous JavaScript using `async/await`.
8. Error handling using `try/catch`.
9. JSON data parsing and manipulation.
10. JavaScript Local Storage.
11. Working with arrays and objects.
12. Creating charts using HTML Canvas.
13. Git version control and GitHub deployment.

## 🎯 Future Improvements

- Add automatic weather-based background changes.
- Add weather alerts and notifications.
- Improve loading animations.
- Add weather information for multiple saved cities.
- Improve mobile responsiveness.
- Add a backend to protect API credentials.

## 👨‍💻 Author

**Tanishq Nandwana**

B.Tech – Computer Science Engineering (AI & ML)

GitHub: https://github.com/tanishqnandwana45

## 📄 License

This project is created for educational and learning purposes.