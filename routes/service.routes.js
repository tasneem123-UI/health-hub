const router = require("express").Router();
const auth = require("../middlewares/auth");
const requireOrgRole = require("../middlewares/requireOrgRole");
const Service = require("../models/Service");

// Admin يضيف خدمة
router.post(
  "/:organizationId/services",
  auth,
  requireOrgRole("ADMIN"),
  async (req, res) => {
    try {
      const service = await Service.create({
        ...req.body,
        organizationId: req.params.organizationId,
      });
      res.status(201).json(service);
    } catch (e) {
      res.status(400).json({ message: e.message });
    }
  }
);

// أي عضو في المنشأة يشوف الخدمات
router.get(
  "/:organizationId/services",
  auth,
  requireOrgRole(),
  async (req, res) => {
    const list = await Service.find({
      organizationId: req.params.organizationId,
    });
    res.json(list);
  }
);

module.exports = router;