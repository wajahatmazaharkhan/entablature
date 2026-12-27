import { Request, Response } from "express";
import Blog, { IBlog } from "../models/blog.model.js";
import fs from "fs";
import {
  uploadoncloudinary,
  deleteCloudnery,
} from "../services/cloudinary.service.js";
import mongoose from "mongoose";
import {
  blogStatusUpdateTemplate,
  blogStatusUpdateSubject,
} from "../email-templates/document-notification.template.js";
import emailService from "../services/email.service.js";
import BlogView from "../models/blogView.model.js";


/**
 * Parses co-author IDs from JSON or multipart FormData.
 *
 * Supported payloads:
 * - coAuthors: ["id1", "id2"]
 * - coAuthors: "id1"
 * - coAuthors: "[\"id1\", \"id2\"]"
 * - coAuthors[]: repeated multipart fields
 */
const parseCoAuthorIds = (
  raw: unknown,
): mongoose.Types.ObjectId[] => {
  if (raw === undefined || raw === null || raw === "") {
    return [];
  }

  let values: unknown[] = [];

  if (Array.isArray(raw)) {
    values = raw;
  } else if (typeof raw === "string") {
    const trimmed = raw.trim();

    if (trimmed.startsWith("[")) {
      try {
        const parsed: unknown = JSON.parse(trimmed);

        if (!Array.isArray(parsed)) {
          throw new Error("coAuthors must be an array");
        }

        values = parsed;
      } catch {
        throw new Error("Invalid coAuthors JSON format");
      }
    } else {
      values = [trimmed];
    }
  } else {
    throw new Error("Invalid coAuthors format");
  }

  const ids = values.map((value) => {
    if (
      typeof value !== "string" ||
      !mongoose.Types.ObjectId.isValid(value.trim())
    ) {
      throw new Error(`Invalid co-author ID: ${String(value)}`);
    }

    return value.trim();
  });

  return [
    ...new Map(
      ids.map((id) => [
        id.toLowerCase(),
        new mongoose.Types.ObjectId(id),
      ]),
    ).values(),
  ];
};

/**
 * Parses manually entered external co-author names.
 * Supports JSON arrays and repeated multipart fields.
 */
const parseExternalCoAuthors = (raw: unknown): string[] => {
  if (raw === undefined || raw === null || raw === "") {
    return [];
  }

  let values: unknown[] = [];

  if (Array.isArray(raw)) {
    values = raw;
  } else if (typeof raw === "string") {
    const trimmed = raw.trim();

    if (trimmed.startsWith("[")) {
      try {
        const parsed: unknown = JSON.parse(trimmed);

        if (!Array.isArray(parsed)) {
          throw new Error();
        }

        values = parsed;
      } catch {
        throw new Error("Invalid externalCoAuthors JSON format");
      }
    } else {
      values = [trimmed];
    }
  } else {
    throw new Error("Invalid externalCoAuthors format");
  }

  const names = values
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter(Boolean);

  return [
    ...new Map(
      names.map((name) => [name.toLowerCase(), name]),
    ).values(),
  ];
};

// Helper to safely delete local temporary files
const safeUnlink = (filePath?: string) => {
  if (filePath && fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (e) {
      console.error("Failed to clean up file:", filePath, e);
    }
  }
};

// ----------------------------------------------------
// 1. CREATE BLOG / RESEARCH PAPER (With Co-Authors Support)
// ----------------------------------------------------
export const createBlog = async (req: Request, res: Response) => {
  try {
    const docType = req.body.docType
      ? req.body.docType.toUpperCase()
      : "RESEARCH";
    const authorId = (req as any).user?._id;
    const {
      title,
      slug,
      content,
      excerpt,
      category,
      tags,
      status,
      coAuthors,
      externalCoAuthors,
      seoKeywords,
    } = req.body;

    const files = req.files as
      | { [fieldname: string]: Express.Multer.File[] }
      | undefined;

    const cleanupUploadedFiles = () => {
      if (files) {
        if (files.coverImage)
          files.coverImage.forEach((f) => safeUnlink(f.path));
        if (files.csv) files.csv.forEach((f) => safeUnlink(f.path));
        if (files.pdfs) files.pdfs.forEach((f) => safeUnlink(f.path));
      }
    };

    if (!authorId) {
      cleanupUploadedFiles();
      return res
        .status(401)
        .json({ success: false, message: "No user found in token" });
    }

    if (!title || !slug || !content) {
      cleanupUploadedFiles();
      return res.status(400).json({
        success: false,
        message: "Title, slug, and content are required",
      });
    }

    let coverImage = {
      url: "https://pub-4288b22fbd4c41f8ae1e48c844c96685.r2.dev/pexels-codioful-7130491.jpg",
      publicId: "default",
    };
    let csv = { url: "" };
    let pdfs: Array<{ url: string; publicId: string; originalName: string }> =
      [];

    if (files) {
      if (files.coverImage && files.coverImage[0]) {
        const coverResult = await uploadoncloudinary(files.coverImage[0].path);
        if (coverResult) {
          coverImage = {
            url: coverResult.secure_url,
            publicId: coverResult.public_id,
          };
        }
      }
      if (files.csv && files.csv[0]) {
        const csvResult = await uploadoncloudinary(files.csv[0].path);
        if (csvResult) {
          csv = { url: csvResult.secure_url };
        }
      }
      if (files.pdfs && files.pdfs.length > 0) {
        const pdfUploadPromises = files.pdfs.map(async (file) => {
          const pdfResult = await uploadoncloudinary(file.path);
          if (pdfResult) {
            return {
              url: pdfResult.secure_url,
              publicId: pdfResult.public_id,
              originalName: file.originalname,
            };
          }
          return null;
        });
        const uploadedPdfs = await Promise.all(pdfUploadPromises);
        pdfs = uploadedPdfs.filter(Boolean) as any;
      }
    }

    const parsedTags = Array.isArray(tags)
      ? tags
      : typeof tags === "string"
        ? tags
          .split(",")
          .map((t: string) => t.trim())
          .filter(Boolean)
        : [];

    // 🛠️ Parse Sir's SEO keywords from comma-separated string to array
    const parsedSeoKeywords = Array.isArray(seoKeywords)
      ? seoKeywords
      : typeof seoKeywords === "string"
        ? seoKeywords
          .split(",")
          .map((k: string) => k.trim())
          .filter(Boolean)
        : [];

    // Parse co-author IDs from JSON or multipart FormData
    const rawCoAuthors =
      coAuthors !== undefined
        ? coAuthors
        : req.body["coAuthors[]"];

    const parsedCoAuthors = parseCoAuthorIds(rawCoAuthors);

    const rawExternalCoAuthors =
      externalCoAuthors !== undefined
        ? externalCoAuthors
        : req.body["externalCoAuthors[]"];

    const parsedExternalCoAuthors =
      parseExternalCoAuthors(rawExternalCoAuthors);

    const finalStatus = status === "DRAFT" ? "DRAFT" : "DRAFT";
    const publishedAt = new Date();

    const blog = await Blog.create({
      title,
      slug,
      content,
      excerpt,
      seoKeywords: parsedSeoKeywords, // 👈 Saved into database
      docType,
      category: category || "General",
      status: finalStatus,
      tags: parsedTags,
      externalCoAuthors: parsedExternalCoAuthors,
      publishedAt,
      author: authorId,
      coAuthors: parsedCoAuthors,
      coverImage,
      csv,
      pdfs,
    });

    console.log("Blog created successfully:", blog._id);

    return res.status(201).json({
      success: true,
      message: "Blog created successfully",
      blog,
    });
  } catch (err: any) {
    console.error("❌ DB Creation Error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ----------------------------------------------------
// 2. GET ALL BLOGS (Admin/Desk)
// ----------------------------------------------------
export const getBlogs = async (req: Request, res: Response) => {
  try {
    const blogs = await Blog.find()
      .select(
        "title slug excerpt seoKeywords coverImage category status tags publishedAt createdAt author coAuthors externalCoAuthors views docType",
      )
      .populate("author", "name email avatar")
      .populate("coAuthors", "name email avatar")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      message: "Blogs fetched successfully",
      blogs,
    });
  } catch (error) {
    console.error("Get blogs error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch blogs",
    });
  }
};

// ----------------------------------------------------
// 3. GET SINGLE BLOG BY SLUG (Fast Reader View)
// ----------------------------------------------------
export const getBlogBySlug = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;

    if (!slug || typeof slug !== "string") {
      return res.status(400).json({
        success: false,
        message: "A valid slug is required",
      });
    }

    const blog = await Blog.findOne({ slug: slug.trim() })
      .populate("author", "name username avatar bio")
      .populate("coAuthors", "name username avatar bio")
      .lean();

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Paper or blog post not found",
      });
    }

    Blog.updateOne({ _id: blog._id }, { $inc: { views: 1 } }).exec();
    BlogView.create({ blog: blog._id }).catch((err) =>
      console.error("Failed to log blog view:", err),
    );

    res.setHeader(
      "Cache-Control",
      "public, max-age=120, stale-while-revalidate=300",
    );

    return res.status(200).json({
      success: true,
      blog,
    });
  } catch (error: any) {
    console.error("Get blog error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error fetching article",
      error: error.message,
    });
  }
};

// ----------------------------------------------------
// 4. GET PUBLISHED BLOGS (Discover Feed)
// ----------------------------------------------------
export const getPublishedBlogs = async (req: Request, res: Response) => {
  try {
    const { search, category, tag, page = "1", limit = "12" } = req.query;

    const currentPage = Math.max(Number(page) || 1, 1);
    const perPage = Math.min(Math.max(Number(limit) || 12, 1), 50);

    const filter: any = {
      status: "PUBLISHED",
    };

    if (search && typeof search === "string" && search.trim()) {
      const searchRegex = { $regex: search.trim(), $options: "i" };
      filter.$or = [
        { title: searchRegex },
        { excerpt: searchRegex },
        { tags: searchRegex },
        { seoKeywords: searchRegex }, // 👈 Include SEO keywords in search filtering
      ];
    }

    if (category && typeof category === "string" && category.trim()) {
      filter.category = {
        $regex: `^${category.trim()}$`,
        $options: "i",
      };
    }

    if (tag && typeof tag === "string" && tag.trim()) {
      filter.tags = {
        $regex: tag.trim(),
        $options: "i",
      };
    }

    const skip = (currentPage - 1) * perPage;

    const [blogs, totalBlogs] = await Promise.all([
      Blog.find(filter)
        .select(
          "title slug excerpt seoKeywords coverImage category tags publishedAt author coAuthors externalCoAuthors views createdAt docType",
        )
        .populate("author", "name email avatar")
        .populate("coAuthors", "name email avatar")
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(perPage)
        .lean(),

      Blog.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalBlogs / perPage);
    const hasMore = currentPage < totalPages;

    res.setHeader(
      "Cache-Control",
      "public, max-age=60, stale-while-revalidate=120",
    );

    return res.status(200).json({
      success: true,
      message: "Published blogs fetched successfully",
      pagination: {
        page: currentPage,
        limit: perPage,
        totalBlogs,
        totalPages,
        hasMore,
      },
      blogs,
    });
  } catch (error) {
    console.error("Get published blogs error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch published blogs",
    });
  }
};

export const getDeskOverview = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?._id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    // Query blogs belonging to this researcher
    const userBlogs = await Blog.find({ author: userId }).sort({
      createdAt: -1,
    });

    const drafts = userBlogs.filter((b) => b.status === "DRAFT");
    const published = userBlogs.filter((b) => b.status === "PUBLISHED");
    const pending = userBlogs.filter((b) => b.status === "PENDING");
    const rejected = userBlogs.filter((b) => b.status === "REJECTED");

    return res.status(200).json({
      success: true,
      stats: {
        total: userBlogs.length,
        draftsCount: drafts.length,
        publishedCount: published.length,
        pendingCount: pending.length,
        rejectedCount: rejected.length,
      },
      papers: userBlogs,
      drafts,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

//update blog
export const updateBlog = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(String(id))) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID",
      });
    }

    const {
      title,
      slug,
      content,
      excerpt,
      category,
      tags,
      coAuthors,
      externalCoAuthors,
      author,
      keepPdfs,
    } = req.body;

    const files = req.files as
      | {
        coverImage?: Express.Multer.File[];
        pdfs?: Express.Multer.File[];
      }
      | undefined;

    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    // Only staff or the post's own author may edit it.
    const isStaff = ["ADMIN", "EDITOR"].includes(req.user!.role);

    if (!isStaff && String(blog.author) !== String(req.user!._id)) {
      return res.status(403).json({
        success: false,
        message: "Not allowed to edit this post",
      });
    }

    // Only staff may change the main author.
    if (author !== undefined && author !== String(blog.author)) {
      if (!isStaff) {
        return res.status(403).json({
          success: false,
          message: "Not allowed to change author",
        });
      }

      if (
        !mongoose.Types.ObjectId.isValid(String(author)) ||
        !(await mongoose.model("User").exists({ _id: author }))
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid author",
        });
      }

      blog.author = new mongoose.Types.ObjectId(String(author));
    }

    // Update text fields only when supplied.
    if (title !== undefined) blog.title = title;
    if (slug !== undefined) blog.slug = slug;
    if (content !== undefined) blog.content = content;
    if (excerpt !== undefined) blog.excerpt = excerpt;
    if (category !== undefined) blog.category = category;

    if (tags !== undefined) {
      blog.tags = Array.isArray(tags)
        ? tags
        : typeof tags === "string"
          ? tags.split(",").map((tag: string) => tag.trim()).filter(Boolean)
          : [];
    }

    // Update co-authors only when the request contains the field.
    const hasCoAuthors =
      Object.prototype.hasOwnProperty.call(req.body, "coAuthors") ||
      Object.prototype.hasOwnProperty.call(req.body, "coAuthors[]");

    if (hasCoAuthors) {
      const rawCoAuthors =
        coAuthors !== undefined
          ? coAuthors
          : req.body["coAuthors[]"];

      blog.coAuthors = parseCoAuthorIds(rawCoAuthors);
    }

    // Update external co-authors only when the field is supplied.
    const hasExternalCoAuthors =
      Object.prototype.hasOwnProperty.call(
        req.body,
        "externalCoAuthors",
      ) ||
      Object.prototype.hasOwnProperty.call(
        req.body,
        "externalCoAuthors[]",
      );

    if (hasExternalCoAuthors) {
      const rawExternalCoAuthors =
        externalCoAuthors !== undefined
          ? externalCoAuthors
          : req.body["externalCoAuthors[]"];

      blog.externalCoAuthors =
        parseExternalCoAuthors(rawExternalCoAuthors);
    }

    // Old files are deleted only after the post is saved.
    let oldCoverId = "";
    let removedPdfIds: string[] = [];

    // Update cover image.
    if (files?.coverImage?.length) {
      const result = await uploadoncloudinary(files.coverImage[0].path);

      if (!result) {
        return res.status(500).json({
          success: false,
          message: "Cover image upload failed",
        });
      }

      oldCoverId = blog.coverImage?.publicId ?? "";

      blog.coverImage = {
        url: result.secure_url,
        publicId: result.public_id,
      };
    }

    // Update PDFs.
    // With keepPdfs: keep those and add the new files.
    // Without it: new files replace all old ones (previous behaviour).
    const newPdfs = files?.pdfs ?? [];

    if (keepPdfs !== undefined || newPdfs.length) {
      let keepIds: unknown;

      try {
        keepIds = keepPdfs === undefined ? [] : JSON.parse(keepPdfs);
      } catch {
        keepIds = null;
      }

      if (!Array.isArray(keepIds)) {
        newPdfs.forEach((file) => safeUnlink(file.path));
        return res.status(400).json({
          success: false,
          message: "Invalid keepPdfs",
        });
      }

      const kept = blog.pdfs.filter((pdf) => keepIds.includes(pdf.publicId));

      if (
        kept.length + newPdfs.length > 3 ||
        newPdfs.some((file) => file.mimetype !== "application/pdf")
      ) {
        newPdfs.forEach((file) => safeUnlink(file.path));
        return res.status(400).json({
          success: false,
          message: "Only PDF files are allowed, 3 at most",
        });
      }

      const results = await Promise.all(
        newPdfs.map((file) => uploadoncloudinary(file.path)),
      );

      const added = results.flatMap((result, i) =>
        result
          ? [
            {
              url: result.secure_url,
              publicId: result.public_id,
              originalName: newPdfs[i].originalname,
            },
          ]
          : [],
      );

      if (added.length !== newPdfs.length) {
        await Promise.all(added.map((pdf) => deleteCloudnery(pdf.publicId)));
        return res.status(500).json({
          success: false,
          message: "PDF upload failed",
        });
      }

      removedPdfIds = blog.pdfs
        .filter((pdf) => !keepIds.includes(pdf.publicId))
        .map((pdf) => pdf.publicId)
        .filter(Boolean);

      blog.pdfs = [...kept, ...added];
    }

    await blog.save();

    if (oldCoverId) await deleteCloudnery(oldCoverId);
    await Promise.all(removedPdfIds.map((publicId) => deleteCloudnery(publicId)));

    // Return populated author information.
    const updatedBlog = await Blog.findById(blog._id)
      .populate("author", "name email avatar")
      .populate("coAuthors", "name email avatar")
      .lean();

    return res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      blog: updatedBlog,
    });
  } catch (error) {
    console.error("Update blog error:", error);

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to update blog",
    });
  }
};

export const deleteBlog = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Find blog
    const blog = await Blog.findById(id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    // Delete cover image from Cloudinary
    if (blog.coverImage?.publicId) {
      await deleteCloudnery(blog.coverImage.publicId);
    }

    // Delete all PDFs from Cloudinary
    if (blog.pdfs && blog.pdfs.length > 0) {
      for (const pdf of blog.pdfs) {
        if (pdf.publicId) {
          await deleteCloudnery(pdf.publicId);
        }
      }
    }

    // Delete blog from MongoDB
    await Blog.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Blog deleted successfully",
    });
  } catch (error) {
    console.error("Delete blog error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete blog",
    });
  }
};

export const updateBlogStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, feedbackNotes } = req.body;

    const allowedStatus = [
      "DRAFT",
      "PENDING",
      "APPROVED",
      "PUBLISHED",
      "REJECTED",
    ];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog status",
      });
    }

    // Populate author + coAuthors so we can email them directly
    const blog = await Blog.findById(id)
      .populate("author", "email name")
      .populate("coAuthors", "email name");

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    // Prevent publishing an already published blog
    if (blog.status === "PUBLISHED" && status === "PUBLISHED") {
      return res.status(409).json({
        success: false,
        message: "Blog is already published",
      });
    }

    blog.status = status;

    // Set publishedAt when blog becomes published
    if (status === "PUBLISHED") {
      blog.publishedAt = new Date();
    }

    // Remove published date if it is moved away from published
    if (status !== "PUBLISHED") {
      blog.publishedAt = null;
    }

    await blog.save();

    // ---- Respond immediately, no "return" ----
    // Note: don't `return` here — we want execution to continue below
    // for the background email task after the response is sent.
    res.status(200).json({
      success: true,
      message: "Blog status updated successfully",
      blog,
    });

    // ---- Background email notification (runs after response is sent) ----
    type PopulatedBlog = Omit<IBlog, "author" | "coAuthors"> & {
      author: { _id: mongoose.Types.ObjectId; email: string; name: string };
      coAuthors: {
        _id: mongoose.Types.ObjectId;
        email: string;
        name: string;
      }[];
    };

    const populatedBlog = blog as unknown as PopulatedBlog;

    // Author + coAuthors, de-duplicated by email (in case someone is
    // listed as both), each keeping their own name for the greeting
    const recipients = new Map<string, string>(); // email -> name

    if (populatedBlog.author?.email) {
      recipients.set(populatedBlog.author.email, populatedBlog.author.name);
    }
    populatedBlog.coAuthors.forEach((coAuthor) => {
      if (coAuthor.email) {
        recipients.set(coAuthor.email, coAuthor.name);
      }
    });

    // Template greets each recipient by name, so we send one email per
    // recipient rather than a single email addressed to everyone
    recipients.forEach((recipientName, recipientEmail) => {
      const html = blogStatusUpdateTemplate({
        recipientName,
        blogTitle: populatedBlog.title,
        status,
        docType: populatedBlog.docType,
        feedbackNotes: feedbackNotes || "",
      });

      const subject = blogStatusUpdateSubject({
        blogTitle: populatedBlog.title,
        status,
        docType: populatedBlog.docType,
      });

      console.log(`Log email sent to: ${recipientEmail}`);

      emailService
        .sendEmail(recipientEmail, subject, html)
        .catch((err: unknown) => {
          console.error(
            `Failed to send status update email to ${recipientEmail}:`,
            err,
          );
        });
    });
    // ---- End background block ----
  } catch (error) {
    console.error("Update blog status error:", error);

    // Guard: if response already sent (error happened in the background
    // email block), don't try to send headers again
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Failed to update blog status",
      });
    }
  }
};
