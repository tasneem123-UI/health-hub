const router = require('express').Router();
const auth = require('../middlewares/auth');
const requireOrgRole = require('../middlewares/requireOrgRole');
const Organization = require('../models/Organization');
const OrganizationMember = require('../models/OrganizationMember');
const User = require('../models/User');

async function protectOwner(req, res, next) {
  const org = await Organization.findById(req.params.organizationId);
  const member = await OrganizationMember.findOne({
    _id: req.params.memberId,
    organizationId: req.params.organizationId,
  });
  if (!member) return res.status(404).json({ message: 'Member not found' });
  if (
    String(member.userId) === String(org?.ownerId) ||
    String(member.userId) === String(req.user.id)
  ) {
    return res
      .status(400)
      .json({ message: 'Cannot remove or change the owner or your own membership' });
  }
  next();
}

// 1) Create organization (موجود)
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.accountType !== 'PROVIDER')
      return res.status(403).json({ message: 'Only providers' });

    const org = await Organization.create({
      ...req.body,
      ownerId: req.user.id,
    });

    await OrganizationMember.create({
      userId: req.user.id,
      organizationId: org._id,
      role: 'ADMIN',
    });

    res.status(201).json(org);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// 2) GET /api/organizations (بحث) — موجود
router.get('/', auth, async (req, res) => {
  try {
    const { type, name } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (name) filter.name = { $regex: name, $options: 'i' };

    const list = await Organization.find(filter).sort({ createdAt: -1 });
    res.json(list);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// 3) GET /api/organizations/:organizationId — عرض بيانات المنشأة
router.get('/:organizationId', auth, requireOrgRole(), async (req, res) => {
  const org = await Organization.findById(req.params.organizationId);
  if (!org) return res.status(404).json({ message: 'Organization not found' });
  res.json(org);
});

// 4) PATCH /api/organizations/:organizationId — تعديل بيانات المنشأة
router.patch('/:organizationId', auth, requireOrgRole('ADMIN'), async (req, res) => {
  try {
    const org = await Organization.findByIdAndUpdate(
      req.params.organizationId,
      { $set: { name: req.body.name, type: req.body.type } },
      { returnDocument: 'after', runValidators: true },
    );
    if (!org) return res.status(404).json({ message: 'Organization not found' });
    res.json(org);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// 5) POST /api/organizations/:organizationId/members — إضافة عضو (موجود)
router.post('/:organizationId/members', auth, requireOrgRole('ADMIN'), async (req, res) => {
  try {
    if (!(await User.exists({ _id: req.body.userId })))
      return res.status(400).json({ message: 'User not found' });
    const m = await OrganizationMember.create({
      userId: req.body.userId,
      organizationId: req.params.organizationId,
      role: req.body.role,
    });
    res.status(201).json(m);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

// 6) POST /api/organizations/:organizationId/invitations — دعوة (أسهل طريقة: إضافة عضو مباشرة)
// 7) GET /api/organizations/:organizationId/members — عرض الأعضاء
router.get('/:organizationId/members', auth, requireOrgRole('ADMIN'), async (req, res) => {
  const list = await OrganizationMember.find({
    organizationId: req.params.organizationId,
  }).populate('userId', 'name email phone accountType');
  res.json(list);
});

// 8) PATCH /api/organizations/:organizationId/members/:memberId — تعديل دور العضو
router.patch(
  '/:organizationId/members/:memberId',
  auth,
  requireOrgRole('ADMIN'),
  protectOwner,
  async (req, res) => {
    try {
      const m = await OrganizationMember.findOneAndUpdate(
        { _id: req.params.memberId, organizationId: req.params.organizationId },
        { $set: { role: req.body.role } },
        { returnDocument: 'after', runValidators: true },
      );
      if (!m) return res.status(404).json({ message: 'Member not found' });
      res.json(m);
    } catch (e) {
      res.status(400).json({ message: e.message });
    }
  },
);

// 9) DELETE /api/organizations/:organizationId/members/:memberId — إزالة عضو
router.delete(
  '/:organizationId/members/:memberId',
  auth,
  requireOrgRole('ADMIN'),
  protectOwner,
  async (req, res) => {
    try {
      const m = await OrganizationMember.findOneAndDelete({
        _id: req.params.memberId,
        organizationId: req.params.organizationId,
      });
      if (!m) return res.status(404).json({ message: 'Member not found' });
      res.json({ message: 'Member removed' });
    } catch (e) {
      res.status(400).json({ message: e.message });
    }
  },
);

module.exports = router;
