import User from "../models/User.model.js";
import { aiPersonalizedMatch } from "../services/aiService.js";

export const matchUsers = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id);

    const users = await User.find({ _id: { $ne: req.user.id } });

    if (!currentUser || users.length === 0) {
      return res.json({ success: true, data: [] });
    }

    // Prepare AI input
    const aiInputUsers = users.map((u) => ({
      id: String(u._id),
      offers: u.offers || [],
      needs: u.needs || [],
      availability: u.availability || [],
    }));

    let aiResults = [];

    try {
      aiResults = await aiPersonalizedMatch(
        {
          offers: currentUser.offers || [],
          needs: currentUser.needs || [],
          availability: currentUser.availability || [],
        },
        aiInputUsers
      );
    } catch (err) {
      console.log("AI failed → fallback used");
    }

    // Merge AI + fallback
    const finalMatches = users.map((user) => {
      const aiMatch = aiResults.find(
        (m) => String(m.userId) === String(user._id)
      );

      let matchScore = aiMatch?.match || 0;
      let reason = aiMatch?.reason || "";

      // fallback logic
      if (matchScore === 0) {
        let score = 0;

        const skillMatch =
          user.offers?.some((s) =>
            currentUser.needs?.includes(s)
          ) ||
          user.needs?.some((s) =>
            currentUser.offers?.includes(s)
          );

        if (skillMatch) score += 50;

        if (
          JSON.stringify(user.availability) ===
          JSON.stringify(currentUser.availability)
        ) {
          score += 20;
        }

        if (user.rating > 4) {
          score += 10;
        }

        matchScore = score;
        reason = "Basic skill/availability match";
      }

      return {
        id: user._id,
        match: Math.min(matchScore, 100),
        reason,
      };
    });

    finalMatches.sort((a, b) => b.match - a.match);

    res.json({
      success: true,
      data: finalMatches,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};