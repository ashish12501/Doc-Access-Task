const express = require("express");
const router = express.Router();
const Document = require("../models/Document");
const Workspace = require("../models/Workspace");
const Activity = require("../models/Activity");
const authenticate = require("../middleware/authenticate");

// GET /documents?userId=<id>&workspaceId=<id>
// Returns documents in a workspace — user must be a member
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

    const documents = await Document.find({ workspaceId })
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json({
      workspaceId,
      role: workspace.getMemberRole(req.user._id),
      documents,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /documents
// Only owners and editors can create; viewers get 403
router.post("/", authenticate, async (req, res) => {
  try {
    const { title, content, workspaceId } = req.body;

    if (!title || !workspaceId) {
      return res.status(400).json({ error: "title and workspaceId are required." });
    }

    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return res.status(404).json({ error: "Workspace not found." });
    }

    const role = workspace.getMemberRole(req.user._id);

    if (!role) {
      return res.status(403).json({ error: "You are not a member of this workspace." });
    }

    if (role === "viewer") {
      return res.status(403).json({
        error: "Viewers cannot create documents. Only owners and editors can.",
      });
    }

    const document = await Document.create({
      title,
      content: content || "",
      workspaceId,
      createdBy: req.user._id,
    });

    // Log create activity
    await Activity.create({
      workspaceId,
      userId: req.user._id,
      documentId: document._id,
      action: "created",
    });

    const populated = await document.populate("createdBy", "name email");

    res.status(201).json({ message: "Document created.", document: populated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /documents/:id/view
// Log a view activity for the authenticated user
router.post("/:id/view", authenticate, async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ error: "Document not found." });
    }

    const workspace = await Workspace.findById(document.workspaceId);
    if (!workspace) {
      return res.status(404).json({ error: "Workspace not found." });
    }

    if (!workspace.isMember(req.user._id)) {
      return res.status(403).json({ error: "You are not a member of this workspace." });
    }

    const activity = await Activity.create({
      workspaceId: document.workspaceId,
      userId: req.user._id,
      documentId: document._id,
      action: "viewed",
    });

    res.json({ message: "View logged.", activity });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /documents/:id - get a single document
router.get("/:id", authenticate, async (req, res) => {
  try {
    const document = await Document.findById(req.params.id).populate(
      "createdBy",
      "name email"
    );

    if (!document) return res.status(404).json({ error: "Document not found." });

    const workspace = await Workspace.findById(document.workspaceId);
    if (!workspace.isMember(req.user._id)) {
      return res.status(403).json({ error: "Access denied." });
    }

    res.json({ document });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
