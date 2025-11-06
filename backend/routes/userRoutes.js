import express from "express";
import fs from "fs";


module.exports = (dataFilePath) => {
  const router = express.Router();

  const readUsers = () => JSON.parse(fs.readFileSync(dataFilePath, 'utf8'));
  const writeUsers = (data) =>
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));

  // create user
  router.post('/', (req, res) => {
    const { first_name, last_name, email, auth0Id } = req.body;

    if (!auth0Id) {
      return res.status(400).json({ error: 'auth0Id is required' });
    }

    const users = readUsers();

    if (users.find((u) => u.auth0Id === auth0Id)) {
      return res.status(400).json({ error: 'user already exists' });
    }

    const newUser = {
      id: Date.now(),
      first_name: first_name?.trim() || '',
      last_name: last_name?.trim() || '',
      email: email?.toLowerCase().trim() || '',
      auth0Id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    users.push(newUser);
    writeUsers(users);

    res.status(201).json({ message: 'user add', user: newUser });
  });


  router.get('/', (req, res) => {
    const users = readUsers();
    res.json(users);
  });

  //find user
  router.get('/:auth0Id', (req, res) => {
    const users = readUsers();
    const user = users.find((u) => u.auth0Id === req.params.auth0Id);

    if (!user) return res.status(404).json({ error: 'user not found' });
    res.json(user);
  });

  //update user
  router.put('/:auth0Id', (req, res) => {
    const { first_name, last_name, email } = req.body;
    const users = readUsers();
    const index = users.findIndex((u) => u.auth0Id === req.params.auth0Id);

    if (index === -1) return res.status(404).json({ error: 'user not found' });

    users[index] = {
      ...users[index],
      first_name: first_name?.trim() || users[index].first_name,
      last_name: last_name?.trim() || users[index].last_name,
      email: email?.toLowerCase().trim() || users[index].email,
      updatedAt: new Date().toISOString(),
    };

    writeUsers(users);
    res.json({ message: 'User updated', user: users[index] });
  });

  //delete user
  router.delete('/:auth0Id', (req, res) => {
    const users = readUsers();
    const filtered = users.filter((u) => u.auth0Id !== req.params.auth0Id);

    if (filtered.length === users.length)
      return res.status(404).json({ error: 'user not found' });

    writeUsers(filtered);
    res.json({ message: 'user deleted' });
  });

  return router;
};
