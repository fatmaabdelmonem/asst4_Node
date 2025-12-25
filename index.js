const express = require('express');
const fs = require('fs');
const app = express();
app.use(express.json());


const USERS_FILE = 'users.json';

// Helper function to read users.json
const readUsers = () => {
  const data = fs.readFileSync(USERS_FILE, 'utf8');
  return JSON.parse(data || '[]');
};

// Helper function to write users.json
const writeUsers = (data) => {
  fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2));
};

// GET all users
app.get('/user', (req, res) => {
  const users = readUsers();
  res.json(users);
});

// GET user by ID
app.get('/user/:id', (req, res) => {
  const users = readUsers();
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

// POST new user
app.post('/user', (req, res) => {
  const users = readUsers();
  const newUser = req.body;
  if (users.find(u => u.email === newUser.email))
    return res.status(400).json({ message: 'Email already exists' });

  newUser.id = users.length ? users[users.length - 1].id + 1 : 1;
  users.push(newUser);
  writeUsers(users);
  res.json({ message: 'User added successfully', user: newUser });
});

// PATCH update user
app.patch('/user/:id', (req, res) => {
  const users = readUsers();
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ message: 'User not found' });

  const { name, age, email } = req.body;
  if (name) user.name = name;
  if (age) user.age = age;
  if (email) user.email = email;
  writeUsers(users);
  res.json({ message: 'User updated successfully', user });
});

// DELETE user
app.delete('/user/:id', (req, res) => {
  let users = readUsers();
  const id = parseInt(req.params.id);
  if (!users.find(u => u.id === id)) return res.status(404).json({ message: 'User not found' });

  users = users.filter(u => u.id !== id);
  writeUsers(users);
  res.json({ message: 'User deleted successfully' });
});

// GET user by name (query)
app.get('/user/getByName', (req, res) => {
  const users = readUsers(); // اقرأ users.json
  const name = req.query.name; // الاسم من query
  if (!name) return res.status(400).json({ message: "Name query is required" });

  const filtered = users.filter(u => u.name.toLowerCase() === name.toLowerCase());

  if (filtered.length === 0) return res.status(404).json({ message: "User not found" });

  res.json(filtered);
});



// Filter users by minAge
app.get('/user/filter', (req, res) => {
  const users = readUsers(); 
  const minAge = parseInt(req.query.minAge);
  if (!minAge) return res.status(400).json({ message: "minAge query is required" });

  const filtered = users.filter(u => parseInt(u.age) >= minAge);

  res.json(filtered);
});
