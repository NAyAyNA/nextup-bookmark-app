import jwt from 'jsonwebtoken';
const JWT_SECRET = process.env.JWT_SECRET || 'yoursecretkey';

const protect = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ msg: 'No token provided' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({ msg: 'Invalid token' });
  }
};

export default protect;
