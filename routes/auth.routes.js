const router = require("express").Router();
const authService = require("../services/auth.service");

router.post("/register", async (req, res) => {
  try { res.status(201).json(await authService.register(req.body)); }
  catch (e) { res.status(400).json({ message: e.message }); }
});

router.post("/login", async (req, res) => {
  try { res.json(await authService.login(req.body)); }
  catch (e) { res.status(400).json({ message: e.message }); }
});

module.exports = router;