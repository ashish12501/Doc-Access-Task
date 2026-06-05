const express = require("express");
const router = express.Router();
const Activity = require("../models/Activity");
const Workspace = require("../models/Workspace");
const authenticate = require("../middleware/authenticate");

// GET /activities?workspaceId=<id>
// Returns recent activity logs for a workspace (must be a member)
router.get("/", authenticate, async (req, res) => {
  try {
    const { workspaceId } = req.query;

    if (!workspaceId) {
      return res.status(400).json({ error: "workspaceId query param is required." });
    }

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return res.status(404).json({ error: "Workspace not found." });
    }

    if (!workspace.isMember(req.user._id)) {
      return res.status(403).json({ error: "You are not a member of this workspace." });
    }

    const activities = await Activity.find({ workspaceId })
      .populate("userId", "name email")
      .populate("documentId", "title")
      .sort({ createdAt: -1 })
      .limit(50); // last 50 activities

    res.json({ workspaceId, activities });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
