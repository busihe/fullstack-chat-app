import { query } from "../lib/db.js";

const mapRowToMessage = (row) => {
  if (!row) return null;
  return {
    _id: String(row.id),
    senderId: String(row.sender_id),
    receiverId: String(row.receiver_id),
    text: row.text,
    image: row.image,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const findMessagesBetween = async (myId, userToChatId) => {
  const a = parseInt(myId, 10);
  const b = parseInt(userToChatId, 10);
  const { rows } = await query(
    `SELECT * FROM messages WHERE (sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1) ORDER BY created_at ASC`,
    [a, b]
  );
  return rows.map(mapRowToMessage);
};

export const createMessage = async ({ senderId, receiverId, text = null, image = null }) => {
  const { rows } = await query(
    `INSERT INTO messages (sender_id, receiver_id, text, image) VALUES ($1, $2, $3, $4) RETURNING *`,
    [parseInt(senderId, 10), parseInt(receiverId, 10), text, image]
  );
  return mapRowToMessage(rows[0]);
};

export default {
  findMessagesBetween,
  createMessage,
};
