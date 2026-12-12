import jwt from 'jsonwebtoken'

const PLACEHOLDER_SECRET = 'replace_with_a_long_random_secret'

export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET
  if (!secret || secret === PLACEHOLDER_SECRET || secret.length < 16) {
    throw new Error(
      'JWT_SECRET is missing or insecure. Set a strong secret (16+ chars) in backend/.env.',
    )
  }
  return secret
}

export const generateToken = (user) =>
  jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
    },
    getJwtSecret(),
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    },
  )

export const verifyToken = (token) => jwt.verify(token, getJwtSecret())
