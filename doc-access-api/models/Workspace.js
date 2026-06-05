const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      enum: ["owner", "editor", "viewer"],
      required: true,
    },
  },
  { _id: false },
);

const workspaceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    members: [memberSchema],
  },
  { timestamps: true },
);

// Safely extract the id string whether userId is a raw ObjectId or a populated User object
const resolveId = (userId) => {
  if (!userId) return null;
  return (userId._id ?? userId).toString();
};

// Helper: get a user's role in this workspace
workspaceSchema.methods.getMemberRole = function (userId) {
  const id = resolveId(userId);
  const member = this.members.find((m) => resolveId(m.userId) === id);
  return member ? member.role : null;
};

// Helper: check if user is a member
workspaceSchema.methods.isMember = function (userId) {
  const id = resolveId(userId);
  return this.members.some((m) => resolveId(m.userId) === id);
};

module.exports = mongoose.model("Workspace", workspaceSchema);
