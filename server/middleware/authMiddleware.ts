import { NextFunction, Request, Response } from "express";

import { User } from "../models";
import jwt from "jsonwebtoken";

interface UserRequest extends Request {
  user?: any;
}

export const authenticateUser = async (
  req: UserRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];

      // Decode token
      const decoded: any = jwt.verify(token, process.env.JWT_SECRET as string);

      // Find user in database
      req.user = await User.findById(decoded._id).select("-password");

      if (!req.user) {
        res.status(401).json({ 
          message: "Not authorized, user not found",
          tokenExpired: false 
        });
        return;
      }

      next();
    } catch (error) {
      console.error("🚨 Token Verification Error:", error);
      
      // FIX: Better error handling for different token errors
      if (error.name === 'TokenExpiredError') {
        res.status(401).json({ 
          message: "Token expired, please log in again",
          tokenExpired: true 
        });
      } else if (error.name === 'JsonWebTokenError') {
        res.status(401).json({ 
          message: "Invalid token format",
          tokenExpired: false 
        });
      } else {
        res.status(401).json({ 
          message: "Not authorized, token verification failed",
          tokenExpired: false 
        });
      }
      return;
    }
  } else {
    res.status(401).json({ 
      message: "Not authorized, no token provided",
      tokenExpired: false 
    });
    return;
  }
};