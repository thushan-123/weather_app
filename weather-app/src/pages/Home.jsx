import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { weatherDataFetch } from "../ApiEndpoint/ApiCall.js";
import { message, Spin } from "antd";
import Search from "antd/es/input/Search.js";
import LogoutButton from "../component/LogoutButton.jsx";
import "./Home.css";

const Home = () => {
    const [weatherData, setWeatherData] = useState([]);
    const [searchValue, setSearchValue] = useState(null);
    const [notFound, setNotFound] = useState(false);
    const [loading, setLoading] = useState(false);
    const [searchParams] = useSearchParams();

    useEffect(() => {
        const token = searchParams.get("token");
        if (token) {
            sessionStorage.setItem("token", token);
            window.history.replaceState({}, document.title, "/home");
        }
    }, [searchParams]);

    const fetchWeather = async () => {
        setLoading(true);
        try {
            const token = sessionStorage.getItem("token");
            if (!token) {
                message.error("No authentication token found");
                return;
            }

            const response = await weatherDataFetch(token);
            if (response && response.data && Array.isArray(response.data)) {
                setWeatherData(response.data);
            } else {
                message.error("Failed to fetch weather data");
            }
        } catch (err) {
            console.error(err);
            message.error("Error fetching weather data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWeather();
        const interval = setInterval(fetchWeather, 300000); 
        return () => clearInterval(interval);
    }, []);

    const onSearch = (value) => {
        const trimmed = value.trim();

        
        if (!trimmed) {
            setSearchValue(null);
            setNotFound(false);
            return;
        }

        const found = weatherData.find(
            (d) => d.cityName.toLowerCase() === trimmed.toLowerCase()
        );

        if (found) {
            setSearchValue(found);
            setNotFound(false);
        } else {
            setSearchValue(null);
            setNotFound(true);
        }
    };

    const getCurrentDateTime = () => {
        const now = new Date();
        const time = now.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        });
        const date = now.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
        });
        return `${time}, ${date}`;
    };

    return (
        <div className="weather-app-container">
            <div className="clouds-decoration">
                <div className="cloud cloud1"></div>
                <div className="cloud cloud2"></div>
                <div className="cloud cloud3"></div>
                <div className="cloud cloud4"></div>
            </div>

            <div className="app-header">
                <div className="header-title">
                    <span className="header-icon">☁️</span>
                    <span>Weather App</span>
                </div>
                <LogoutButton />
            </div>

            <div className="search-container">
                <Search
                    placeholder="Enter a City"
                    allowClear
                    enterButton="Search"
                    size="large"
                    style={{ width: 400 }}
                    onSearch={onSearch}
                />
            </div>

            {loading ? (
                <div className="loading-container">
                    <Spin size="large" />
                </div>
            ) : notFound ? (
                <p className="not-found-text">City not found</p>
            ) : searchValue ? (
                <div className="single-card-container">
                    <WeatherCard
                        data={searchValue}
                        currentTime={getCurrentDateTime()}
                    />
                </div>
            ) : (
                <div className="cards-grid">
                    {weatherData.map((d) => (
                        <WeatherCard
                            key={d.cityCode}
                            data={d}
                            currentTime={getCurrentDateTime()}
                        />
                    ))}
                </div>
            )}

            <div className="app-footer">2025 Fidenz Technologies</div>
        </div>
    );
};

const WeatherCard = ({ data, currentTime }) => {
    const weather = data.data?.weather?.[0] || {};
    const main = data.data?.main || {};
    const wind = data.data?.wind || {};
    const sys = data.data?.sys || {};
    const visibility = (data.data?.visibility || 0) / 1000; 

    const getWeatherIcon = (description) => {
        const desc = description?.toLowerCase() || "";
        if (desc.includes("clear")) return "☀️";
        if (desc.includes("cloud")) return "☁️";
        if (desc.includes("rain")) return "🌧️";
        if (desc.includes("storm")) return "⛈️";
        if (desc.includes("snow")) return "❄️";
        return "🌤️";
    };

    //kelvin -> celsius
    const toCelsius = (k) => (k ? (k - 273.15).toFixed(1) : "--");

    const formatTime = (timestamp, timezone) => {
        if (!timestamp) return "--";
        const date = new Date((timestamp + timezone) * 1000);
        return date.toUTCString().split(" ")[4]; 
    };

    return (
        <div className="weather-card">
            <div className="weather-card-main">
                <div className="city-name">{data.cityName}</div>
                <div className="date-time">{currentTime}</div>

                <div className="weather-info-container">
                    <div className="weather-icon-section">
                        <div className="weather-icon-large">
                            {getWeatherIcon(weather.description)}
                        </div>
                        <div className="weather-description">
                            {weather.description || "Few Clouds"}
                        </div>
                    </div>

                    <div className="vertical-divider" />

                    <div className="temperature-section">
                        <div className="temperature-main">
                            {toCelsius(main.temp)}°C
                        </div>
                        <div className="temperature-details">
                            <div>Min: {toCelsius(main.temp_min)}°C</div>
                            <div>Max: {toCelsius(main.temp_max)}°C</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="weather-card-details">
                <div className="detail-group">
                    <div className="detail-item">
                        <span className="detail-label">Pressure:</span>
                        {main.pressure} hPa
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Humidity:</span>
                        {main.humidity}%
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Visibility:</span>
                        {visibility} km
                    </div>
                </div>

                <div className="wind-info">
                    <div className="wind-icon">➤</div>
                    <div className="wind-speed">
                        {wind.speed} m/s {wind.deg}°
                    </div>
                </div>

                <div className="sun-times">
                    <div className="sun-item">
                        <span className="sun-label">Sunrise:</span>
                        {formatTime(sys.sunrise, data.data.timezone)}
                    </div>
                    <div className="sun-item">
                        <span className="sun-label">Sunset:</span>
                        {formatTime(sys.sunset, data.data.timezone)}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
