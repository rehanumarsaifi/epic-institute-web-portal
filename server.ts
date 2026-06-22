import express from "express";
import path from "path";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { db } from "./src/db/index.ts";
import { 
  userRoles,
  courses,
  courseModules,
  admissions,
  websiteSettings,
  testimonials,
  adminAccounts,
  adminSessions,
  students,
  studentEnrollments,
  studentSessions,
  notices
} from "./src/db/schema.ts";
import { seedDatabase } from "./src/db/seed.ts";
import { requireAuth, AuthRequest } from "./src/middleware/auth.ts";
import { eq, desc, asc, count } from "drizzle-orm";

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Seed default data resiliently on start
  try {
    await seedDatabase();
  } catch (err: any) {
    console.warn("⚠️ Database seeding was bypassed:", err.message);
  }

  // Helper: check role authorization
  const checkRole = (allowedRoles: string[]) => {
    return (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ error: "Unauthenticated" });
      }
      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({ error: "Access denied: Insufficient permissions" });
      }
      next();
    };
  };

  // =====================================
  // AUTH ROUTE ME & LOGIN PIPELINES
  // =====================================

  // Auth Status Check
  app.get("/api/auth/me", requireAuth, async (req: AuthRequest, res) => {
    res.json({ user: req.user });
  });

  // Local Admin Secure Login
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required." });
      }

      // 1. Fetch user matching email
      const account = await db.query.adminAccounts.findFirst({
        where: eq(adminAccounts.email, email.trim().toLowerCase())
      });

      if (!account) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      // 2. Hash input password and match
      const inputHash = hashPassword(password);
      if (account.passwordHash !== inputHash) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      // 3. Force password change if isPasswordChanged is false
      if (!account.isPasswordChanged) {
        // Return structured signal with a timed single-use token to fulfill change password
        const tempToken = "temp_" + crypto.randomBytes(16).toString("hex");
        
        // Save temporary session for password reset
        await db.insert(adminSessions).values({
          token: tempToken,
          email: account.email,
          expiresAt: new Date(Date.now() + 15 * 60 * 1000) // 15 minutes
        });

        return res.json({
          forcePasswordChange: true,
          tempToken,
          message: "First-time login detected. You must select a new custom password before accessing the panel."
        });
      }

      // 4. Generate persistent administrator session token
      const sessionToken = "epic_sess_" + crypto.randomBytes(24).toString("hex");
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 Hours validity

      await db.insert(adminSessions).values({
        token: sessionToken,
        email: account.email,
        expiresAt
      });

      res.json({
        success: true,
        token: sessionToken,
        user: {
          email: account.email,
          name: "EPIC Administrator",
          role: "super_admin"
        }
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Local Admin Force Update Password on Login
  app.post("/api/admin/change-password", async (req, res) => {
    try {
      const { tempToken, newPassword } = req.body;
      if (!tempToken || !newPassword || newPassword.length < 6) {
        return res.status(400).json({ error: "A valid session token and password (min 6 chars) are required." });
      }

      // Check if tempToken is valid
      const session = await db.query.adminSessions.findFirst({
        where: eq(adminSessions.token, tempToken)
      });

      if (!session || session.expiresAt < new Date()) {
        return res.status(401).json({ error: "Invalid or expired temporary session. Please restart login." });
      }

      // Encrypt new password
      const newHash = hashPassword(newPassword);

      // Save encrypted password and mark isPasswordChanged as true
      await db.update(adminAccounts)
        .set({
          passwordHash: newHash,
          isPasswordChanged: true
        })
        .where(eq(adminAccounts.email, session.email));

      // Destroy short-lived temp token
      await db.delete(adminSessions).where(eq(adminSessions.token, tempToken));

      // Create permanent session
      const permToken = "epic_sess_" + crypto.randomBytes(24).toString("hex");
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      await db.insert(adminSessions).values({
        token: permToken,
        email: session.email,
        expiresAt
      });

      res.json({
        success: true,
        token: permToken,
        user: {
          email: session.email,
          name: "EPIC Administrator",
          role: "super_admin"
        },
        message: "Password configured successfully. Welcome to EPIC Computer Institute!"
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =====================================
  // ADMIM & STAFF ACCOUNT MANAGEMENT (Requirement 6 & 7)
  // =====================================

  // Change self-password for active logged-in admin
  app.post("/api/admin/self-change-password", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const user = req.user;
      if (!user || !user.email) {
        return res.status(401).json({ error: "Unauthorized: Missing administrative session." });
      }

      // 1. Fetch admin matching email
      const account = await db.query.adminAccounts.findFirst({
        where: eq(adminAccounts.email, user.email.trim().toLowerCase())
      });

      if (!account) {
        return res.status(404).json({ error: "Administrator account not registered." });
      }

      // 2. Assert current password matches (if provided)
      if (currentPassword) {
        const currentHash = hashPassword(currentPassword);
        if (account.passwordHash !== currentHash) {
          return res.status(400).json({ error: "Current password validation failed. Incorrect password." });
        }
      }

      // 3. Update to secure new password
      const newHash = hashPassword(newPassword);
      await db.update(adminAccounts)
        .set({
          passwordHash: newHash,
          isPasswordChanged: true
        })
        .where(eq(adminAccounts.email, account.email));

      res.json({ success: true, message: "Password updated successfully." });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Query additional admin or staff accounts
  app.get("/api/admin/accounts", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      const adminsResult = await db.select().from(adminAccounts).orderBy(desc(adminAccounts.id));
      const admins = adminsResult.map(a => ({
        id: a.id,
        email: a.email,
        role: "super_admin",
        isPasswordChanged: a.isPasswordChanged,
        createdAt: a.createdAt
      }));

      const staffResult = await db.select().from(userRoles).orderBy(desc(userRoles.id));
      const staffs = staffResult.map(s => ({
        id: s.id,
        uid: s.uid,
        email: s.email,
        name: s.name,
        role: s.role,
        createdAt: s.createdAt
      }));

      res.json({ admins, staffs });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Create additional admin or staff account
  app.post("/api/admin/accounts", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      const { type, email, password, role, name, uid } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Registered email is required." });
      }

      const targetEmail = email.trim().toLowerCase();

      if (type === "admin") {
        if (!password || password.length < 6) {
          return res.status(400).json({ error: "Initial admin password (min 6 characters) is required." });
        }

        // Check if already exists in either table
        const existingAdmin = await db.query.adminAccounts.findFirst({
          where: eq(adminAccounts.email, targetEmail)
        });
        if (existingAdmin) {
          return res.status(400).json({ error: "An administrator account with this email already exists." });
        }

        const newHash = hashPassword(password);
        const inserted = await db.insert(adminAccounts).values({
          email: targetEmail,
          passwordHash: newHash,
          isPasswordChanged: false // Forced change on first login
        }).returning();

        return res.status(201).json({
          success: true,
          type: "admin",
          account: {
            id: inserted[0].id,
            email: inserted[0].email,
            role: "super_admin",
            isPasswordChanged: false,
            createdAt: inserted[0].createdAt
          }
        });
      } else {
        // Staff / Faculty role registration
        if (!role || !uid) {
          return res.status(400).json({ error: "Firebase User ID (UID) and Role are required for staff registration." });
        }

        const existingRole = await db.query.userRoles.findFirst({
          where: eq(userRoles.uid, uid)
        });

        if (existingRole) {
          // Update role
          const updated = await db.update(userRoles)
            .set({ role, email: targetEmail, name })
            .where(eq(userRoles.uid, uid))
            .returning();
          return res.json({
            success: true,
            type: "staff",
            account: updated[0]
          });
        } else {
          // Insert role mapping
          const inserted = await db.insert(userRoles).values({
            uid,
            email: targetEmail,
            role,
            name: name || "Staff Member"
          }).returning();
          return res.status(201).json({
            success: true,
            type: "staff",
            account: inserted[0]
          });
        }
      }
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Delete/Revoke additional admin or staff account
  app.delete("/api/admin/accounts/:table/:id", requireAuth, checkRole(["super_admin"]), async (req: AuthRequest, res) => {
    try {
      const { table, id } = req.params;
      const targetId = parseInt(id);

      if (table === "admin") {
        // Prevent deleting oneself
        const account = await db.query.adminAccounts.findFirst({
          where: eq(adminAccounts.id, targetId)
        });
        if (account && account.email === req.user?.email) {
          return res.status(400).json({ error: "Self-destruction is forbidden! You cannot delete your logged-in administrator account." });
        }

        await db.delete(adminAccounts).where(eq(adminAccounts.id, targetId));
      } else if (table === "staff") {
        await db.delete(userRoles).where(eq(userRoles.id, targetId));
      } else {
        return res.status(400).json({ error: "Invalid account registry target." });
      }

      res.json({ success: true, message: "Account mapping revoked successfully." });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =====================================
  // WEBSITE SETTINGS (Completely Dynamic)
  // =====================================
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await db.query.websiteSettings.findFirst({
        where: eq(websiteSettings.id, 1)
      });
      res.json(settings);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/settings", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      const updated = await db.update(websiteSettings)
        .set({
          instituteName: req.body.instituteName,
          tagline: req.body.tagline,
          logo: req.body.logo,
          favicon: req.body.favicon,
          address: req.body.address,
          phone: req.body.phone,
          whatsapp: req.body.whatsapp,
          email: req.body.email,
          phonesList: req.body.phonesList,
          whatsappsList: req.body.whatsappsList,
          emailsList: req.body.emailsList,
          socialFacebook: req.body.socialFacebook,
          socialTwitter: req.body.socialTwitter,
          socialLinkedin: req.body.socialLinkedin,
          socialInstagram: req.body.socialInstagram,
          socialYoutube: req.body.socialYoutube,
          themeColors: req.body.themeColors,

          // DYNAMIC HOMEPAGE STRINGS
          heroTitle: req.body.heroTitle,
          heroSubtitle: req.body.heroSubtitle,
          heroImageUrl: req.body.heroImageUrl,
          heroButtons: req.body.heroButtons,
          statistics: req.body.statistics,
          features: req.body.features,
          aboutTitle: req.body.aboutTitle,
          aboutDescription: req.body.aboutDescription,
          aboutImageUrl: req.body.aboutImageUrl,
          aboutPoints: req.body.aboutPoints,
          footerContent: req.body.footerContent
        })
        .where(eq(websiteSettings.id, 1))
        .returning();

      res.json(updated[0]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =====================================
  // COURSE MANAGEMENT (Dynamic CRUD)
  // =====================================
  app.get("/api/courses", async (req, res) => {
    try {
      const list = await db.select().from(courses).orderBy(desc(courses.createdAt));
      res.json(list);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get("/api/courses/:slug", async (req, res) => {
    try {
      const course = await db.query.courses.findFirst({
        where: eq(courses.slug, req.params.slug),
        with: {
          modules: true
        }
      });
      if (!course) return res.status(404).json({ error: "Course not found" });
      res.json(course);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/courses", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      const courseData = { ...req.body };
      delete courseData.modules; // handle modules separately

      const inserted = await db.insert(courses).values(courseData).returning();
      res.status(201).json(inserted[0]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/courses/:id", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      const courseId = parseInt(req.params.id);
      const courseData = { ...req.body };
      delete courseData.modules;
      delete courseData.id;

      const updated = await db.update(courses)
        .set(courseData)
        .where(eq(courses.id, courseId))
        .returning();

      res.json(updated[0]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/courses/:id", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      await db.delete(courses).where(eq(courses.id, parseInt(req.params.id)));
      res.json({ success: true, message: "Course deleted successfully" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Course modules list inside selected Course
  app.get("/api/courses/:courseId/modules", async (req, res) => {
    try {
      const mods = await db.select().from(courseModules)
        .where(eq(courseModules.courseId, parseInt(req.params.courseId)))
        .orderBy(asc(courseModules.sortOrder));
      res.json(mods);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/courses/:courseId/modules", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      const { title, topics, sortOrder } = req.body;
      const mod = await db.insert(courseModules).values({
        courseId: parseInt(req.params.courseId),
        title,
        topics,
        sortOrder: sortOrder || 0
      }).returning();
      res.status(201).json(mod[0]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/modules/:id", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      const { title, topics, sortOrder } = req.body;
      const updated = await db.update(courseModules)
        .set({ title, topics, sortOrder })
        .where(eq(courseModules.id, parseInt(req.params.id)))
        .returning();
      res.json(updated[0]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/modules/:id", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      await db.delete(courseModules).where(eq(courseModules.id, parseInt(req.params.id)));
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =====================================
  // LEADS & STUDENT ENQUIRIES API
  // =====================================
  app.post("/api/admissions", async (req, res) => {
    try {
      const { studentName, fatherName, mobileNumber, email, address, selectedCourseSlug, selectedCourseName } = req.body;
      
      const newAdmission = await db.insert(admissions).values({
        studentName,
        fatherName,
        mobileNumber,
        email,
        address,
        selectedCourseSlug,
        selectedCourseName,
        status: "pending"
      }).returning();

      res.status(201).json({ success: true, admissions: newAdmission[0] });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Read leads (Admin & Staff authorized)
  app.get("/api/admissions", requireAuth, checkRole(["super_admin", "staff"]), async (req, res) => {
    try {
      const list = await db.select().from(admissions).orderBy(desc(admissions.createdAt));
      res.json(list);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/admissions/:id", requireAuth, checkRole(["super_admin", "staff"]), async (req, res) => {
    try {
      await db.delete(admissions).where(eq(admissions.id, parseInt(req.params.id)));
      res.json({ success: true, message: "Enquiry deleted successfully" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =====================================
  // TESTIMONIALS MANAGEMENT CRUD
  // =====================================
  app.get("/api/testimonials", async (req, res) => {
    try {
      const list = await db.select().from(testimonials).orderBy(desc(testimonials.createdAt));
      res.json(list);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/testimonials", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      const item = await db.insert(testimonials).values(req.body).returning();
      res.status(201).json(item[0]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/testimonials/:id", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      const item = await db.update(testimonials)
        .set(req.body)
        .where(eq(testimonials.id, parseInt(req.params.id)))
        .returning();
      res.json(item[0]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/testimonials/:id", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      await db.delete(testimonials).where(eq(testimonials.id, parseInt(req.params.id)));
      res.json({ success: true, message: "Testimonial deleted successfully" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =====================================
  // ADMIN DASHBOARD AGGREGATE STATS
  // =====================================
  app.get("/api/admin/dashboard-stats", requireAuth, checkRole(["super_admin", "staff"]), async (req, res) => {
    try {
      const [coursesRes] = await db.select({ val: count() }).from(courses);
      const [admissionsRes] = await db.select({ val: count() }).from(admissions);
      const recentLeads = await db.select().from(admissions).orderBy(desc(admissions.createdAt)).limit(8);

      res.json({
        totalCourses: coursesRes?.val || 0,
        totalEnquiries: admissionsRes?.val || 0,
        recentLeads: recentLeads || [],
        quickActions: [
          { title: "Manage Course Listing", href: "/admin?tab=courses" },
          { title: "Review Admissions", href: "/admin?tab=enquiries" },
          { title: "Edit Homepage Settings", href: "/admin?tab=settings" }
        ]
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =====================================
  // NOTICES ENDPOINTS
  // =====================================
  app.get("/api/notices", async (req, res) => {
    try {
      // Seed default notices if empty
      const noticeCount = await db.select({ val: count() }).from(notices);
      if ((noticeCount[0]?.val || 0) === 0) {
        await db.insert(notices).values([
          {
            title: "Welcome to EPIC Computer Institute!",
            content: "Welcome to Bhojpur's premium technology and business software academy! Access your enrolled course materials, follow modules, and earn your certification.",
          },
          {
            title: "New Batches Added: Data Analytics & Accounting",
            content: "Morning and afternoon batches have been scheduled for Excel, PowerBI, and standard ledger sheets. Reserve your practice system with the administrator.",
          },
          {
            title: "ISO 9001:2015 Certification Success",
            content: "We are officially ISO-certified! Our dynamic curriculum paths and certification templates comply with global industry benchmarks.",
          }
        ]);
      }

      const list = await db.select().from(notices).orderBy(desc(notices.createdAt));
      res.json(list);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/notices", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      const { title, content } = req.body;
      if (!title || !content) return res.status(400).json({ error: "Title and content are required" });
      const inserted = await db.insert(notices).values({ title, content }).returning();
      res.status(201).json(inserted[0]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/notices/:id", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      const { title, content } = req.body;
      const updated = await db.update(notices)
        .set({ title, content })
        .where(eq(notices.id, parseInt(req.params.id)))
        .returning();
      res.json(updated[0]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/notices/:id", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      await db.delete(notices).where(eq(notices.id, parseInt(req.params.id)));
      res.json({ success: true, message: "Notice deleted successfully" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =====================================
  // STUDENT REGISTRATION & UNIFIED AUTH LOGIN
  // =====================================
  app.post("/api/student/register", async (req, res) => {
    try {
      const { name, mobile, email, password, photoUrl } = req.body;
      if (!name || !mobile || !email || !password) {
        return res.status(400).json({ error: "All registration fields are required." });
      }

      const cleanEmail = email.trim().toLowerCase();

      // Check if email conflicts with admins or students
      const conflictingAdmin = await db.query.adminAccounts.findFirst({
        where: eq(adminAccounts.email, cleanEmail)
      });
      const conflictingStudent = await db.query.students.findFirst({
        where: eq(students.email, cleanEmail)
      });

      if (conflictingAdmin || conflictingStudent) {
        return res.status(400).json({ error: "Email address is already in use." });
      }

      // Create Student
      const studentHash = hashPassword(password);
      const insertedArr = await db.insert(students).values({
        name,
        mobile,
        email: cleanEmail,
        passwordHash: studentHash,
        photoUrl: photoUrl || null,
        isBlocked: false
      }).returning();

      const newStudent = insertedArr[0];

      // Auto enroll in the first featured/available course so they aren't empty on registry!
      const availableCourses = await db.select().from(courses).limit(3);
      for (const course of availableCourses) {
        await db.insert(studentEnrollments).values({
          studentId: newStudent.id,
          courseId: course.id,
          progress: 0,
          completedModules: []
        });
      }

      // Create student session
      const token = "student_sess_" + crypto.randomBytes(24).toString("hex");
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 Days

      await db.insert(studentSessions).values({
        token,
        studentId: newStudent.id,
        expiresAt
      });

      res.json({
        success: true,
        token,
        user: {
          id: newStudent.id,
          email: newStudent.email,
          name: newStudent.name,
          mobile: newStudent.mobile,
          photoUrl: newStudent.photoUrl,
          role: "student"
        }
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Unified login for BOTH Admin and Students!
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required." });
      }

      const cleanEmail = email.trim().toLowerCase();

      // 1. Check Admin Accounts
      const adminAcc = await db.query.adminAccounts.findFirst({
        where: eq(adminAccounts.email, cleanEmail)
      });

      if (adminAcc) {
        const inputHash = hashPassword(password);
        if (adminAcc.passwordHash !== inputHash) {
          return res.status(401).json({ error: "Invalid email or password." });
        }

        // Force password change on first-time login
        if (!adminAcc.isPasswordChanged) {
          const tempToken = "temp_" + crypto.randomBytes(16).toString("hex");
          await db.insert(adminSessions).values({
            token: tempToken,
            email: adminAcc.email,
            expiresAt: new Date(Date.now() + 15 * 60 * 1000)
          });

          return res.json({
            forcePasswordChange: true,
            tempToken,
            message: "First-time login detected. You must configure your security password."
          });
        }

        const token = "epic_sess_" + crypto.randomBytes(24).toString("hex");
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

        await db.insert(adminSessions).values({
          token,
          email: adminAcc.email,
          expiresAt
        });

        return res.json({
          success: true,
          token,
          user: {
            email: adminAcc.email,
            name: "EPIC Administrator",
            role: "super_admin"
          }
        });
      }

      // 2. Check Student Accounts
      const studentAcc = await db.query.students.findFirst({
        where: eq(students.email, cleanEmail)
      });

      if (studentAcc) {
        const inputHash = hashPassword(password);
        if (studentAcc.passwordHash !== inputHash) {
          return res.status(401).json({ error: "Invalid email or password." });
        }

        if (studentAcc.isBlocked) {
          return res.status(403).json({ error: "Access denied: Your account has been blocked by the Administrator." });
        }

        const token = "student_sess_" + crypto.randomBytes(24).toString("hex");
        const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

        await db.insert(studentSessions).values({
          token,
          studentId: studentAcc.id,
          expiresAt
        });

        return res.json({
          success: true,
          token,
          user: {
            id: studentAcc.id,
            email: studentAcc.email,
            name: studentAcc.name,
            mobile: studentAcc.mobile,
            photoUrl: studentAcc.photoUrl,
            role: "student"
          }
        });
      }

      return res.status(401).json({ error: "Invalid email or password." });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =====================================
  // STUDENT CONSOLE ENDPOINTS
  // =====================================
  app.get("/api/student/enrollments", requireAuth, checkRole(["student"]), async (req: AuthRequest, res) => {
    try {
      const studentId = parseInt(req.user!.uid.replace("student_", ""));
      const list = await db.select().from(studentEnrollments).where(eq(studentEnrollments.studentId, studentId));
      
      const fullList = [];
      for (const item of list) {
        const course = await db.query.courses.findFirst({
          where: eq(courses.id, item.courseId),
          with: {
            modules: true
          }
        });
        if (course) {
          fullList.push({
            ...item,
            course
          });
        }
      }
      res.json(fullList);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/student/enrollments", requireAuth, checkRole(["student"]), async (req: AuthRequest, res) => {
    try {
      const studentId = parseInt(req.user!.uid.replace("student_", ""));
      const { courseId } = req.body;
      if (!courseId) return res.status(400).json({ error: "Course ID is required" });

      const inserted = await db.insert(studentEnrollments).values({
        studentId,
        courseId: parseInt(courseId),
        progress: 0,
        completedModules: []
      }).returning();

      res.status(201).json(inserted[0]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/student/enrollments/:id/toggle-module", requireAuth, checkRole(["student"]), async (req: AuthRequest, res) => {
    try {
      const studentId = parseInt(req.user!.uid.replace("student_", ""));
      const enrolId = parseInt(req.params.id);
      const { moduleId } = req.body;

      // Find enrolment
      const enrol = await db.query.studentEnrollments.findFirst({
        where: eq(studentEnrollments.id, enrolId)
      });

      if (!enrol || enrol.studentId !== studentId) {
        return res.status(403).json({ error: "Unauthorized access" });
      }

      let completed = Array.isArray(enrol.completedModules) ? [...enrol.completedModules] : [];
      const index = completed.indexOf(moduleId);
      if (index > -1) {
        completed.splice(index, 1);
      } else {
        completed.push(moduleId);
      }

      // Fetch course modules inside this enrollment's course to calculate percentage accurately!
      const courseMods = await db.select().from(courseModules).where(eq(courseModules.courseId, enrol.courseId));
      const totalModulesCount = courseMods.length || 1; // default to 1 to avoid /0

      const pct = Math.min(100, Math.round((completed.length / totalModulesCount) * 100));

      const updated = await db.update(studentEnrollments)
        .set({
          completedModules: completed,
          progress: pct
        })
        .where(eq(studentEnrollments.id, enrolId))
        .returning();

      res.json(updated[0]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/student/profile", requireAuth, checkRole(["student"]), async (req: AuthRequest, res) => {
    try {
      const studentId = parseInt(req.user!.uid.replace("student_", ""));
      const { name, mobile, photoUrl, password } = req.body;
      
      const payload: any = {};
      if (name) payload.name = name;
      if (mobile) payload.mobile = mobile;
      if (typeof photoUrl !== "undefined") payload.photoUrl = photoUrl;
      if (password) payload.passwordHash = hashPassword(password);

      const updated = await db.update(students)
        .set(payload)
        .where(eq(students.id, studentId))
        .returning();

      res.json({
        success: true,
        user: {
          id: updated[0].id,
          email: updated[0].email,
          name: updated[0].name,
          mobile: updated[0].mobile,
          photoUrl: updated[0].photoUrl,
          role: "student"
        }
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =====================================
  // ADMINISTRATIVE STUDENT PORTFOLIO CRUD
  // =====================================
  app.get("/api/admin/students", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      const allStudents = await db.select().from(students).orderBy(desc(students.createdAt));
      const result = [];
      for (const st of allStudents) {
        // Enrolled courses details
        const enrols = await db.select().from(studentEnrollments).where(eq(studentEnrollments.studentId, st.id));
        const courseTitles = [];
        for (const en of enrols) {
          const c = await db.query.courses.findFirst({
            where: eq(courses.id, en.courseId)
          });
          if (c) courseTitles.push(`${c.name} (${en.progress}%)`);
        }
        result.push({
          ...st,
          courseNames: courseTitles.join(", ") || "None Enrolled"
        });
      }
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put("/api/admin/students/:id/block", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      const student = await db.query.students.findFirst({
        where: eq(students.id, studentId)
      });
      if (!student) return res.status(404).json({ error: "Student not found" });

      const updated = await db.update(students)
        .set({ isBlocked: !student.isBlocked })
        .where(eq(students.id, studentId))
        .returning();

      // If blocked, delete active student sessions!
      if (updated[0].isBlocked) {
        await db.delete(studentSessions).where(eq(studentSessions.studentId, studentId));
      }

      res.json(updated[0]);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete("/api/admin/students/:id", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      await db.delete(students).where(eq(students.id, studentId));
      res.json({ success: true, message: "Student account purged successfully from PostgreSQL registry." });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post("/api/admin/students/:id/reset-password", requireAuth, checkRole(["super_admin"]), async (req, res) => {
    try {
      const studentId = parseInt(req.params.id);
      const { newPassword } = req.body;
      if (!newPassword || newPassword.length < 5) {
        return res.status(400).json({ error: "Password must be at least 5 characters long." });
      }

      const hash = hashPassword(newPassword);
      await db.update(students)
        .set({ passwordHash: hash })
        .where(eq(students.id, studentId));

      res.json({ success: true, message: `Password reset successfully.` });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // =====================================
  // VITE & PRODUCTION STATIC HOSTING
  // =====================================
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express full-stack server running on http://localhost:${PORT}`);
  });
}

startServer();
