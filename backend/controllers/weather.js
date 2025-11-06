import axios from "axios";

const WEATHER_API_KEY = process.env.WEATHER_API_KEY;

//fetch weather data 
const fetchWeatherData = async (cityCode) => {
    try {
        const response = await axios.get(
            `https://api.openweathermap.org/data/2.5/weather`,
            {
                params: {
                    id: cityCode,
                    appid: WEATHER_API_KEY,
                },
            }
        );
        return response.data;
    } catch (error) {
        console.error(`Error fetching weather data for ${cityCode}:`, error.message);
        return null;
    }
};


const CACHE_DURATION = 5 * 60 * 1000; // update 5 minutes
let lastUpdatedTime = 0;
let cacheData = [];


const data_list = [
    { "CityCode": "1248991", "CityName": "Colombo" },
    { "CityCode": "1850147", "CityName": "Tokyo" },
    { "CityCode": "2644210", "CityName": "Liverpool" },
    { "CityCode": "2988507", "CityName": "Paris" },
    { "CityCode": "2147714", "CityName": "Sydney" },
    { "CityCode": "4930956", "CityName": "Boston" },
    { "CityCode": "1796236", "CityName": "Shanghai" },
    { "CityCode": "3143244", "CityName": "Oslo" }
];


const getWeatherData = async () => {
    const newCache = [];

    for (const city of data_list) {
        const data = await fetchWeatherData(city.CityCode);
        if (data) {
            newCache.push({
                cityName: city.CityName,
                cityCode: city.CityCode,
                data: data,
            });
        }
    }

    cacheData = newCache;
    lastUpdatedTime = Date.now();
};


export const getALLCityCode = async (req, res) => {
    const currentTime = Date.now();

    
    if (currentTime - lastUpdatedTime > CACHE_DURATION || cacheData.length === 0) {
        await getWeatherData();
    }

    return res.status(200).json({
        message: "Weather Data",
        data: cacheData,
    });
};

