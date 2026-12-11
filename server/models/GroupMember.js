import mongoose from "mongoose";

const groupMemberSchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trip",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["Organizer", "Member"],
      default: "Member",
    },
    preferences: {
      interests: [{ type: String }],
      avoid: [{ type: String }],
      dietary: [{ type: String }],
      budgetStyle: { type: String, default: "Moderate" },
    },
    votes: [
      {
        itemId: String,
        vote: { type: String, enum: ["up", "down"] },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const GroupMember = mongoose.model("GroupMember", groupMemberSchema);

export default GroupMember;
