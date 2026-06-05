const express = require("express");
const router = express.Router();
const Workspace = require("../models/Workspace");
const User = require("../models/User");
const authenticate = require("../middleware/authenticate");

// POST /workspaces - create workspace (creator becomes owner)
router.post("/", authenticate, async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: "Workspace name is required." });
    }

    const workspace = await Workspace.create({
      name,
      description,
      members: [{ userId: req.user._id, role: "owner" }],
    });

    res.status(201).json({ message: "Workspace created.", workspace });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /workspaces - list workspaces the authenticated user is a member of
router.get("/", authenticate, async (req, res) => {
  try {
    const workspaces = await Workspace.find({
      "members.userId": req.user._id,
    });

    res.json({ workspaces });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /workspaces/:id - get single workspace
router.get("/:id", authenticate, async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.id).populate(
      "members.userId",
      "name email"
    );

    if (!workspace) {
      return res.status(404).json({ error: "Workspace not found." });
    }

    if (!workspace.isMember(req.user._id)) {
      return res.status(403).json({ error: "You are not a member of this workspace." });
    }

    res.json({ workspace });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /workspaces/:id/members - add a member (only owners can do this)
router.post("/:id/members", authenticate, async (req, res) => {
  try {
    const { email, role } = req.body;

    if (!email || !role) {
      return res.status(400).json({ error: "email and role are required." });
    }

    if (!["owner", "editor", "viewer"].includes(role)) {
      return res.status(400).json({ error: "role must be owner, editor, or viewer." });
    }

    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) {
      return res.status(404).json({ error: "Workspace not found." });
    }

    const callerRole = workspace.getMemberRole(req.user._id);
    if (callerRole !== "owner") {
      return res.status(403).json({ error: "Only owners can add members." });
    }

    const targetUser = await User.findOne({ email });
    if (!targetUser) {
      return res.status(404).json({ error: "User with that email not found." });
    }

    const alreadyMember = workspace.isMember(targetUser._id);
    if (alreadyMember) {
      return res.status(409).json({ error: "User is already a member." });
    }

    workspace.members.push({ userId: targetUser._id, role });
    await workspace.save();

    res.json({
      message: `${targetUser.name} added as ${role}.`,
      workspace,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /workspaces/:id/members/:userId - update member role (owner only)
router.patch("/:id/members/:userId", authenticate, async (req, res) => {
  try {
    const { role } = req.body;

    if (!["owner", "editor", "viewer"].includes(role)) {
      return res.status(400).json({ error: "role must be owner, editor, or viewer." });
    }

    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) return res.status(404).json({ error: "Workspace not found." });

    if (workspace.getMemberRole(req.user._id) !== "owner") {
      return res.status(403).json({ error: "Only owners can change roles." });
    }

    const member = workspace.members.find(
      (m) => m.userId.toString() === req.params.userId
    );
    if (!member) return res.status(404).json({ error: "Member not found." });

    member.role = role;
    await workspace.save();

    res.json({ message: "Role updated.", workspace });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
