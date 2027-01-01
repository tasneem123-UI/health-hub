const OrganizationMember = require('../models/OrganizationMember');
function requireOrgRole(...roles) {
  return async (req, res, next) => {
    try {
      const organizationId = req.params.organizationId || req.body.organizationId;
      if (!organizationId) return res.status(400).json({ message: 'organizationId required' });

      const member = await OrganizationMember.findOne({ userId: req.user.id, organizationId });
      if (!member) return res.status(403).json({ message: 'Not a member' });
      if (roles.length && !roles.includes(member.role))
        return res.status(403).json({ message: 'Insufficient role' });

      req.member = member;
      next();
    } catch (err) {
      next(err);
    }
  };
}
module.exports = requireOrgRole;
