import express from "express";
import { getALLCityCode } from "../controllers/weather.js";


const router = express.Router();

router.get("/getAllWeather", getALLCityCode);

export default router