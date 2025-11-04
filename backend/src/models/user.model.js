import bcrypt from "bcryptjs";
import { query } from "../lib/db.js";

const mapRowToUser = (row) => {
  if (!row) return null;
  return {
    _id: String(row.id),
    email: row.email,
    fullName: row.full_name,
    password: row.password,
    profilePic: row.profile_pic,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const findByEmail = async (email) => {
  const { rows } = await query("SELECT * FROM users WHERE email = $1", [email]);
  return mapRowToUser(rows[0]);
};

export const createUser = async ({ fullName, email, password, profilePic = "" }) => {
  const { rows } = await query(
    `INSERT INTO users (full_name, email, password, profile_pic) VALUES ($1, $2, $3, $4) RETURNING *`,
    [fullName, email, password, profilePic]
  );
  return mapRowToUser(rows[0]);
};

export const findById = async (id) => {
  const { rows } = await query("SELECT * FROM users WHERE id = $1", [parseInt(id, 10)]);
  return mapRowToUser(rows[0]);
};

export const updateProfile = async (id, profilePic) => {
  const { rows } = await query(
    `UPDATE users SET profile_pic = $1, updated_at = now() WHERE id = $2 RETURNING *`,
    [profilePic, parseInt(id, 10)]
  );
  return mapRowToUser(rows[0]);
};

export const findAllExcept = async (id) => {
  const { rows } = await query("SELECT * FROM users WHERE id <> $1", [parseInt(id, 10)]);
  return rows.map(mapRowToUser).map((u) => {
    // strip password for safety
    const { password, ...rest } = u;
    return rest;
  });
};

export const insertMany = async (users) => {
  // ensure passwords are hashed
  for (const u of users) {
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(u.password, salt);
    await query(
      `INSERT INTO users (full_name, email, password, profile_pic) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING`,
      [u.fullName || u.full_name || u.fullName, u.email, hashed, u.profilePic || u.profile_pic || ""]
    );
  }
};

export default {
  findByEmail,
  createUser,
  findById,
  updateProfile,
  findAllExcept,
  insertMany,
};
