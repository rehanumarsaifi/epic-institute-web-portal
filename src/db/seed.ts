import { db } from "./index.ts";
import { 
  websiteSettings, 
  courses, 
  courseModules, 
  testimonials,
  adminAccounts
} from "./schema.ts";
import { count, eq } from "drizzle-orm";
import crypto from "crypto";

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

export async function seedDatabase() {
  try {
    console.log("Checking if database needs seeding...");

    // 1. Seed Administration Password if not exist
    const adminCount = await db.select({ value: count() }).from(adminAccounts);
    if ((adminCount[0]?.value || 0) === 0) {
      console.log("Seeding default admin accounts...");
      await db.insert(adminAccounts).values({
        email: "admin@epicinstitute.com",
        passwordHash: hashPassword("Epic@Bhojpur"),
        isPasswordChanged: false,
      });
    } else {
      // If admin already exists but isPasswordChanged is false, update their password hash to Epic@Bhojpur
      const defaultAdmin = await db.query.adminAccounts.findFirst({
        where: eq(adminAccounts.email, "admin@epicinstitute.com")
      });
      if (defaultAdmin && !defaultAdmin.isPasswordChanged) {
        console.log("Updating existing admin default password to Epic@Bhojpur...");
        await db.update(adminAccounts)
          .set({ passwordHash: hashPassword("Epic@Bhojpur") })
          .where(eq(adminAccounts.email, "admin@epicinstitute.com"));
      }
    }

    // 2. Seed Settings & Dynamic Home Strings
    const settingsCount = await db.select({ value: count() }).from(websiteSettings);
    if ((settingsCount[0]?.value || 0) === 0) {
      console.log("Seeding website settings with dynamic homepage content...");
      await db.insert(websiteSettings).values({
        id: 1,
        instituteName: "EPIC Computer Institute",
        logo: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=200&q=80",
        favicon: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=32&q=80",
        address: "EPIC Tower, 3rd Floor, Bhojpur Main Road, Opposite Post Office, Bhojpur, Bihar - 802301",
        phone: "+91 91234 56789",
        whatsapp: "+91 91234 56789",
        email: "contact@epicinstitute.com",
        socialFacebook: "https://facebook.com/epicinstitute",
        socialTwitter: "https://twitter.com/epicinstitute",
        socialLinkedin: "https://linkedin.com/school/epic-computer-institute",
        socialInstagram: "https://instagram.com/epicinstitute",
        socialYoutube: "https://youtube.com/epicinstitute",
        themeColors: {
          primary: "#1c1917", // slate black / elegant charcoal
          secondary: "#2563eb", // blue 600
          dark: "#0f172a"
        },
        heroTitle: "EPIC Computer Institute - Bhojpur",
        heroSubtitle: "Empower your career with Bihar's premium IT and software training academy. Learn Excel, PowerBI, accounting, web development, and cyber security from professional mentors.",
        heroImageUrl: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&q=80",
        heroButtons: [
          { label: "Our Computing Clusters", action: "courses" },
          { label: "Request Enrollment Details", action: "contact" }
        ],
        statistics: [
          { label: "Active Admissions", value: "850+" },
          { label: "Career placements", value: "92%" },
          { label: "Hands-on laboratory rooms", value: "2" }
        ],
        features: [
          { title: "Authorized Curriculum Sheets", description: "Our syllabus paths mirror modern certificates and real-world bookkeeping benchmarks." },
          { title: "Professional Laboratory Facilities", description: "Learn on isolated terminal environments with personal developer sandboxes." },
          { title: "Direct Placement Networks", description: "Complete resume audits, interview simulations, and resume sharing with regional partners." }
        ],
        aboutTitle: "We Restructure Technical Training to Support Modern Commerce",
        aboutDescription: "EPIC Computer Institute was established with a singular mission: rendering career-ready technology competence. We break away from textbook memory loops by insisting on client-level project builds, direct spreadsheet debugging, and structured coding loops. Our graduates don't just hold certificates; they operate business systems smoothly from day one.",
        aboutImageUrl: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&q=80",
        aboutPoints: [
          "Hands-on practice tracking on real-world business portfolios.",
          "ISO 9001:2015 compliant certification templates.",
          "Flexible daily training times customized for working professionals and graduates."
        ],
        footerContent: "© 2026 EPIC Computer Institute. ISO 9001:2015 Certified IT & Business Training Academy. Built for professional growth."
      });
    }

    // 3. Seed Courses & Modules
    const coursesCount = await db.select({ value: count() }).from(courses);
    if ((coursesCount[0]?.value || 0) === 0) {
      console.log("Seeding premium educational courses...");

      // Course 1: Advanced Excel & PowerBI
      const c1 = await db.insert(courses).values({
        slug: "advanced-excel-and-data-analytics",
        name: "Advanced Excel, PowerBI & Data Analytics",
        category: "Data Science",
        shortDescription: "Turn raw variables into dashboard insights. Master formulas, macro utilities, interactive charts, and dashboard creation.",
        fullDescription: "Data handles the gears of contemporary enterprise. This course trains students to transform thousands of loose database records into pristine, automated spreadsheet designs and interactive executive summaries. Starting with dynamic range anchors, VLOOKUP/XLOOKUP audits, and pivot aggregation, students progress to PowerQuery workflows, M-language transformations, DAX relational formulas, and responsive PowerBI dashboard publishing. Designed specifically to excel in modern business-analyst and reporting roles.",
        duration: "3 Months",
        fees: 12000,
        discountedFees: 9500,
        eligibility: "Basic understanding of operating files and folders.",
        courseType: "Certification",
        isFeatured: true,
        thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80",
        banner: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80",
        benefits: [
          "Curated dashboard models using actual business templates.",
          "Comprehensive tracking worksheets and formulas cheatsheet files.",
          "Unlimited laboratory practice hours on specialized spreadsheet utilities.",
          "ISO 9001 verified data analyst certificate upon scoring 70%+."
        ],
        whatYouWillLearn: [
          "Build multi-layered relational databases inside Excel pivot modules.",
          "Automate layout formatting using advanced conditional triggers and macro scripts.",
          "Write DAX syntax for dynamic custom analytics columns.",
          "Establish real-time data visualizers and public report publish parameters."
        ],
        careerOpportunities: [
          "Data Reporting Analyst",
          "Business Intelligence Associate",
          "Operations Controller",
          "Financial Modeler",
          "Executive Assistant"
        ],
        galleryImages: [
          "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80",
          "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&q=80"
        ],
        syllabusUrl: "#",
        brochureUrl: "#",
        certificateSampleUrl: "#",
        metaTitle: "Advanced Excel & PowerBI Training in Bhojpur - EPIC",
        metaDescription: "Learn advanced excel analysis, formulas, macros and PowerBI dashboards inside EPIC's premium data analytic labs.",
        metaKeywords: "Advanced Excel course, PowerBI class, data analyst certification, learning BI"
      }).returning();

      if (c1[0]?.id) {
        await db.insert(courseModules).values([
          {
            courseId: c1[0].id,
            title: "Cell Anchors, Advanced VLOOKUP & XLOOKUP Math",
            topics: ["Logical loops and nesting commands (IF, AND, OR)", "Index/Match arrays and XLOOKUP parameters", "Conditional styles and absolute spreadsheet addressing"],
            sortOrder: 1
          },
          {
            courseId: c1[0].id,
            title: "Spreadsheet Pivot Aggregation & PowerQuery Pipelines",
            topics: ["Structuring multi-sheet data joins non-destructively", "Pivot column grouping, slicer timelines, and custom KPI rows", "Transforming nested text variables with PowerQuery"],
            sortOrder: 2
          },
          {
            courseId: c1[0].id,
            title: "PowerBI Ecosystem, Relational Modeling & DAX Formulas",
            topics: ["Constructing dimensional schema logic", "Writing basic and nested DAX aggregators", "Publishing dynamic dashboards"],
            sortOrder: 3
          }
        ]);
      }

      // Course 2: Advanced Accounting & Billing
      const c2 = await db.insert(courses).values({
        slug: "advanced-accounting-and-billing",
        name: "Advanced Accounting & Billing (TallyPrime & GST)",
        category: "Financial Accounting",
        shortDescription: "Master corporate bookkeeping, inventory flow management, VAT/GST filing registers, and invoice auditing.",
        fullDescription: "Every operational business demands secure record-keeping. This commercial segment equips students with absolute practical mastery over TallyPrime environments, tax schedules, trade accounting, and modern financial reporting. Walk through multi-location warehouse inventories, manage salary payroll processing, execute bank reconciliation adjustments, and generate GST output logs directly from active invoice models. Build the core confidence to handle commercial accounts independently.",
        duration: "3 Months",
        fees: 11000,
        discountedFees: 8200,
        eligibility: "High school graduate or college student of any stream.",
        courseType: "Regular",
        isFeatured: true,
        thumbnail: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&q=80",
        banner: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=1200&q=80",
        benefits: [
          "Step-by-step auditing using genuine local invoice sheets count.",
          "Complete manual of GST filing processes and tax schedules.",
          "Direct interactive sessions with seasoned tax practitioners.",
          "Placement reference calls with accounting and banking firms."
        ],
        whatYouWillLearn: [
          "Record standard business ledgers, journals, and multi-cost allocations.",
          "Construct location inventory sheets with batch expiration parameters.",
          "Define tax ledger rates, input credits, and calculate net tax payable values.",
          "Generate balance sheets, profit statements, and reconciliation reviews."
        ],
        careerOpportunities: [
          "Commercial Bookkeeper",
          "Billing Desk Manager",
          "Auditing Assistant",
          "Tax Compliance Associate",
          "Inventory Controller"
        ],
        galleryImages: [
          "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&q=80",
          "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&q=80"
        ],
        syllabusUrl: "#",
        brochureUrl: "#",
        certificateSampleUrl: "#",
        metaTitle: "TallyPrime & GST Accounting Course in Bhojpur",
        metaDescription: "Become an expert accounting professional. Master TallyPrime, inventory, and GST auditing at EPIC Computer Institute.",
        metaKeywords: "TallyPrime training, Learn GST rules, Corporate basic accounting, Bookkeeping classes"
      }).returning();

      if (c2[0]?.id) {
        await db.insert(courseModules).values([
          {
            courseId: c2[0].id,
            title: "Ledgers, Double Entry Standards & Cash Sheets",
            topics: ["Configuring companies, asset registers, and capital ledgers", "Double-entry rules for business expenses and revenue", "Interpreting trial balances and ledger audit summaries"],
            sortOrder: 1
          },
          {
            courseId: c2[0].id,
            title: "Inventory Stocks, Multi-Warehouse & Batch Logs",
            topics: ["Stock items, custom cost units, and category classifications", "Managing multiple stock locations and transfer vouchers", "Tracking batch expiration records and pricing models"],
            sortOrder: 2
          },
          {
            courseId: c2[0].id,
            title: "GST Schedules, Tax Credits & GSTR Filing Procedures",
            topics: ["Setting CGST, SGST, and IGST schedules on purchase invoices", "Evaluating Input Tax Credit logs against sales liabilities", "Mapping GSTR-1 and GSTR-3B tax payment pipelines"],
            sortOrder: 3
          }
        ]);
      }

      // Course 3: Professional Computer Course (PCC)
      const c3 = await db.insert(courses).values({
        slug: "professional-computer-course",
        name: "Professional Computer Course (PCC)",
        category: "General IT Skills",
        shortDescription: "Acquire the complete fundamental engine of modern workplace tools. From OS files to printing setups and office suits.",
        fullDescription: "Designed specifically to bridge the digital divide and prepare you for corporate operations. The PCC provides absolute core foundation protocols over computer hardware, Windows, Word typography, Excel tables, PowerPoint presentations, internet security, and professional office communication tools. Start from zero and graduate as a self-sufficient computer user.",
        duration: "4 Months",
        fees: 8000,
        discountedFees: 5500,
        eligibility: "No prior experience or background required.",
        courseType: "Regular",
        isFeatured: true,
        thumbnail: "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=600&q=80",
        banner: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&q=80",
        benefits: [
          "Hands-on workspace typing skills development sessions.",
          "Complete office suite software operations manual.",
          "Practice files covering templates, invoices, and slide creations.",
          "EPIC Certification validating core workspace capability."
        ],
        whatYouWillLearn: [
          "Organize dynamic file directories, storage, and printer settings safely.",
          "Develop corporate letters, tables, and document layouts via word processors.",
          "Create standard formulas, financial calculation sheets, and print layouts.",
          "Design dynamic, animated client proposal slide presentations."
        ],
        careerOpportunities: [
          "Data Entry Specialist",
          "Back Office Administrator",
          "Office Assistant",
          "Front Desk Coordinator",
          "Customer Service Representative"
        ],
        galleryImages: [
          "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=600&q=80",
          "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&q=80"
        ],
        syllabusUrl: "#",
        brochureUrl: "#",
        certificateSampleUrl: "#",
        metaTitle: "Fundamental Office & Computer Training - Bhojpur",
        metaDescription: "Gain practical desktop skills. Learn word processors, Excel basic calculations, and internet filing at EPIC.",
        metaKeywords: "Office training, basic computer class, learn word and excel, computer training for job"
      }).returning();

      if (c3[0]?.id) {
        await db.insert(courseModules).values([
          {
            courseId: c3[0].id,
            title: "OS Control Panels, Directory Paths & File Management",
            topics: ["Dynamic file structures, archives, and cloud drive backup", "Local printer control pools and formatting paper layouts", "Managing secure user controls and internet safety basics"],
            sortOrder: 1
          },
          {
            courseId: c3[0].id,
            title: "Advanced Word Document Layouts & Typography",
            topics: ["Applying header margins, index tables, and page styles", "Configuring rapid Mail Merge fields on customer list sheets", "Creating templates, diagrams, and custom business tables"],
            sortOrder: 2
          }
        ]);
      }
    }

    // 4. Seed Testimonials
    const testimonialsCount = await db.select({ value: count() }).from(testimonials);
    if ((testimonialsCount[0]?.value || 0) === 0) {
      console.log("Seeding testimonials...");
      await db.insert(testimonials).values([
        {
          studentName: "Aditya Verma",
          photo: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&q=80",
          course: "TallyPrime & GST Accounting",
          review: "The curriculum at EPIC is outstanding. I transitioned from a non-commerce branch, and the progressive billing logs along with direct teacher feedback helped me acquire a Billing Operator position within 3 months of completion!",
          rating: 5
        },
        {
          studentName: "Sneha Nair",
          photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80",
          course: "Advanced Excel, PowerBI & Analytics",
          review: "Developing dashboards inside actual training sandboxes gave me massive corporate confidence. The trainers are business analysts who teach us real defensive report procedures.",
          rating: 5
        }
      ]);
    }

    console.log("Database seeded successfully!");
  } catch (err) {
    console.error("Database seeding encountered error:", err);
  }
}
