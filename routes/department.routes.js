const router = require("express").Router();
const auth = require("../middlewares/auth");
const requireOrgRole = require("../middlewares/requireOrgRole");
const Department = require("../models/Department");

// POST /api/organizations/:organizationId/departments
router.post(
  "/:organizationId/departments",
  auth,
  requireOrgRole("ADMIN"),
  async (req, res) => {
    try {
      const d = await Department.create({
        ...req.body,
        organizationId: req.params.organizationId,
      });
      res.status(201).json(d);
    } catch (e) {
      res.status(400).json({ message: e.message });
    }
  }
);

// GET /api/organizations/:organizationId/departments
router.get(
  "/:organizationId/departments",
  auth,
  requireOrgRole(),
  async (req, res) => {
    const list = await Department.find({
      organizationId: req.params.organizationId,
    }).sort({ createdAt: -1 });
    res.json(list);
  }
);

module.exports = router;