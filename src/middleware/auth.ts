import { Request, Response, NextFunction } from "express";
import { adminAuth } from "../lib/firebase-admin.ts";
import { db } from "../db/index.ts";
import { userRoles, adminSessions, studentSessions, students } from "../db/schema.ts";
import { eq, count } from "drizzle-orm";

export interface AuthRequest extends Request {
  user?: {
    uid: string;
    email: string;
    name?: string;
    picture?: string;
    role: string;
  };
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized: Missing token header" });
  }

  const token = authHeader.split("Bearer ")[1];

  try {
    // 1. Fallback to Firebase Admin ID token authentication
    const decodedToken = await adminAuth.verifyIdToken(token);
    
    const uid = decodedToken.uid;
    const email = decodedToken.email || "";
    const name = decodedToken.name || "";
    const picture = decodedToken.picture || "";

    // Sync state in user_roles table
    let dbUser = await db.query.userRoles.findFirst({
      where: eq(userRoles.uid, uid),
    });

    if (!dbUser) {
      // Check if this is the first user. Label them as super_admin
      const rolesCountResult = await db.select({ value: count() }).from(userRoles);
      const totalRoles = rolesCountResult[0]?.value || 0;
      const assignedRole = totalRoles === 0 ? "super_admin" : "staff";

      // Register user key-pair
      const insertedUsers = await db.insert(userRoles)
        .values({
          uid,
          email,
          name,
          role: assignedRole,
          photoUrl: picture,
        })
        .returning();
      dbUser = insertedUsers[0];
    } else {
      // Sync names & pictures if they changed
      await db.update(userRoles)
        .set({ name, photoUrl: picture })
        .where(eq(userRoles.uid, uid));
    }

    req.user = {
      uid,
      email,
      name,
      picture,
      role: dbUser.role,
    };

    return next();
  } catch (error) {
    console.warn("Auth token fallback: attempting local session checks.");

    // 2. Fallback: Parse local admin sessions from local database
    if (token) {
      const activeSession = await db.query.adminSessions.findFirst({
        where: eq(adminSessions.token, token)
      });

      if (activeSession) {
        if (activeSession.expiresAt > new Date()) {
          req.user = {
            uid: "epic_local_admin",
            email: activeSession.email,
            name: "EPIC Administrator",
            picture: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80",
            role: "super_admin"
          };
          return next();
        } else {
          // Token expired, delete from db to save space
          await db.delete(adminSessions).where(eq(adminSessions.token, token));
          return res.status(401).json({ error: "Unauthorized: Local token expired" });
        }
      }
    }

    // 3. Fallback: Parse local student sessions from local database
    if (token) {
      const activeStudentSess = await db.query.studentSessions.findFirst({
        where: eq(studentSessions.token, token)
      });

      if (activeStudentSess) {
        if (activeStudentSess.expiresAt > new Date()) {
          const student = await db.query.students.findFirst({
            where: eq(students.id, activeStudentSess.studentId)
          });

          if (student) {
            if (student.isBlocked) {
              return res.status(403).json({ error: "Access denied: Your account has been blocked by the Administrator." });
            }

            req.user = {
              uid: `student_${student.id}`,
              email: student.email,
              name: student.name,
              picture: student.photoUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80",
              role: "student"
            };
            return next();
          }
        } else {
          await db.delete(studentSessions).where(eq(studentSessions.token, token));
          return res.status(401).json({ error: "Unauthorized: Student session expired" });
        }
      }
    }

    return res.status(401).json({ error: "Unauthorized: Invalid session token" });
  }
};
