const { admin, userFromRequest } = require('./_lib');

// Deletes the signed-in player's account (and, through the database, their wallet, purchases and favourites).
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const user = await userFromRequest(req);
    if (!user) return res.status(401).json({ error: 'Log in first.' });
    const { error } = await admin.auth.admin.deleteUser(user.id);
    if (error) throw error;
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('delete-account error', e);
    return res.status(500).json({ error: 'Could not delete the account.' });
  }
};
