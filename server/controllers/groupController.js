import GroupMember from "../models/GroupMember.js";
import Trip from "../models/Trip.js";

export const getGroupDetails = async (req, res) => {
  try {
    const { tripId } = req.params;
    const members = await GroupMember.find({ trip: tripId });

    // Calculate group preference consensus
    const categoryCounts = { Adventure: 0, Food: 0, Culture: 0, Relaxation: 0, Sightseeing: 0 };
    const avoidSet = new Set();

    members.forEach((m) => {
      (m.preferences?.interests || []).forEach((int) => {
        const key = Object.keys(categoryCounts).find((k) => k.toLowerCase() === int.toLowerCase());
        if (key) categoryCounts[key] = (categoryCounts[key] || 0) + 1;
      });
      (m.preferences?.avoid || []).forEach((av) => avoidSet.add(av));
    });

    const totalMembers = Math.max(1, members.length);
    const consensus = Object.entries(categoryCounts).map(([name, count]) => ({
      name,
      percentage: Math.min(100, Math.round((count / totalMembers) * 100) + 20), // baseline interest
    }));

    // Detect conflicts (e.g. if one member avoids something that another loves)
    const conflicts = [];
    if (avoidSet.has("seafood")) {
      conflicts.push("Conflict: One member has excluded seafood restaurants.");
    }
    if (avoidSet.has("museums")) {
      conflicts.push("Note: One member prefers minimal museum visits.");
    }

    res.json({
      members,
      consensus,
      conflicts,
    });
  } catch (error) {
    console.error("Get group details error:", error);
    res.status(500).json({ message: "Failed to fetch group details" });
  }
};

export const addGroupMember = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { name, email, role, interests, avoid } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: "Name and email are required" });
    }

    const member = await GroupMember.create({
      trip: tripId,
      name,
      email,
      role: role || "Member",
      preferences: {
        interests: interests || ["Sightseeing", "Food"],
        avoid: avoid || [],
      },
    });

    res.status(201).json({ message: "Group member added", member });
  } catch (error) {
    console.error("Add group member error:", error);
    res.status(500).json({ message: "Failed to add member" });
  }
};

export const castVote = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { memberId, itemId, vote } = req.body;

    const member = await GroupMember.findById(memberId);
    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    // Update or add vote
    const existingVoteIdx = member.votes.findIndex((v) => v.itemId === itemId);
    if (existingVoteIdx !== -1) {
      member.votes[existingVoteIdx].vote = vote;
    } else {
      member.votes.push({ itemId, vote });
    }

    await member.save();
    res.json({ message: "Vote recorded", member });
  } catch (error) {
    console.error("Cast vote error:", error);
    res.status(500).json({ message: "Failed to cast vote" });
  }
};
