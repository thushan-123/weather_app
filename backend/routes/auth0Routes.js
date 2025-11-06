import express from "express";
import fs from "fs";
import path from "path";
import jwt from "jsonwebtoken";
import axios from "axios";
import { genAccessToken } from "../utils/token.js";
import { fileURLToPath } from "url"; 
import dotenv from "dotenv";
dotenv.config();


const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, "../data.json");


if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}

const readUsers = () => JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
const writeUsers = (data) =>
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

const AUTH0_DOMAIN = process.env.AUTH0_DOMAIN || 'dev-dmuv0u4n8bskpt22.us.auth0.com';
const AUTH0_CLIENT_ID = process.env.AUTH0_CLIENT_ID;
const AUTH0_CALLBACK_URL = process.env.AUTH0_CALLBACK_URL;
const AUTH0_CLIENT_SECRET = process.env.AUTH0_CLIENT_SECRET;
const AUTH0_SCOPE = "openid profile email";
const AUTH0_RESPONSE_TYPE = "code";

//redir to Auth0 login page
router.get("/login", (req, res) => {
  const redir_url =
    `https://${AUTH0_DOMAIN}/authorize?` +
    `response_type=${encodeURIComponent(AUTH0_RESPONSE_TYPE)}` +
    `&client_id=${encodeURIComponent(AUTH0_CLIENT_ID)}` +
    `&redirect_uri=${encodeURIComponent(AUTH0_CALLBACK_URL)}` +
    `&scope=${encodeURIComponent(AUTH0_SCOPE)}` +
    `&state=${encodeURIComponent("xyz123")}`;

  res.redirect(redir_url);
});

router.get("/callback", async (req, res) => {
  const code = req.query.code;

  try {

    const tokenResponse = await axios.post(
      `https://${AUTH0_DOMAIN}/oauth/token`,
      {
        grant_type: "authorization_code",
        client_id: AUTH0_CLIENT_ID,
        client_secret: AUTH0_CLIENT_SECRET,
        code: code,
        redirect_uri: AUTH0_CALLBACK_URL,
      },
      {
        headers: { "Content-Type": "application/json" },
      }
    );

    const { id_token, access_token } = tokenResponse.data;

    
    const decoded = jwt.decode(id_token);

    
    const userResponse = await axios.get(
      `https://${AUTH0_DOMAIN}/userinfo`,
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      }
    );

    const user = userResponse.data;

    
    const firstName = user.given_name || decoded.given_name || "";
    const lastName = user.family_name || decoded.family_name || "";
    const email = user.email || decoded.email || "";
    const auth0Id = user.sub;

    
    const users = readUsers();
    let user_ = users.find((u) => u.auth0Id === auth0Id);

    // create user not exists
    if (!user_) {
      user_ = {
        id: Date.now(),
        first_name: firstName,
        last_name: lastName,
        email,
        auth0Id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      users.push(user_);
      writeUsers(users);
    }

    // create JWT
    const payload = {
      first_name: user_.first_name,
      last_name: user_.last_name,
      email: user_.email,
    };

    const token = genAccessToken(payload);
    const redirectUrl = `http://localhost:5173/redir?token=${token}&auth0=1`;

    res.redirect(redirectUrl);
  } catch (err) {
    console.error("Auth0 Callback Error:", err.message);
    res.status(500).json({ error: "Authentication failed" });
  }
});


router.get("/logout", (req, res) => {
  try {
    const returnTo = "http://localhost:5173/";
    const logoutURL = `https://${AUTH0_DOMAIN}/v2/logout?client_id=${AUTH0_CLIENT_ID}&returnTo=${encodeURIComponent(returnTo)}`;
    res.redirect(logoutURL);
  } catch (err) {
    console.error("Logout error:", err.message);
    res.status(500).json({ error: "Logout failed" });
  }
});

export default router;
