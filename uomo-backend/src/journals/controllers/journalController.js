const asyncHandler = require("express-async-handler");
const { parseListOptions } = require("../../utils/query");
const { hasPermission } = require("../../utils/permissions");
const journalService = require("../services/journalService");

const slugify = (value = "") =>
  value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "") || "journal";

const ensureUniqueSlug = async (title, requestedSlug, currentId = null) => {
  const baseSlug = slugify(requestedSlug || title);
  let nextSlug = baseSlug;
  let suffix = 1;

  for (;;) {
    const existing = await journalService.getJournalBySlug(nextSlug);
    if (!existing || String(existing._id) === String(currentId)) {
      return nextSlug;
    }

    suffix += 1;
    nextSlug = `${baseSlug}-${suffix}`;
  }
};

const validatePayload = ({ title, content, coverImage }, isCreate = true) => {
  if (!title?.trim()) {
    return "Title is required";
  }

  if (!content?.trim()) {
    return "Content is required";
  }

  if (isCreate && !coverImage) {
    return "Cover image is required";
  }

  return "";
};

const isLive = (journal) =>
  journal.isActive && new Date(journal.publishedAt) <= new Date();

const parseSeo = (value) => ({
  title: String(value?.title || "")
    .trim()
    .slice(0, 120),
  description: String(value?.description || "")
    .trim()
    .slice(0, 320),
});

const getAllJournals = asyncHandler(async (req, res) => {
  const params = parseListOptions(req.query, {
    limit: 20,
    maxLimit: 1000,
    sort: "-publishedAt",
  });

  const filter = journalService.buildSearchFilter({
    // Drafts are only listed for people who can edit them
    isActive: !hasPermission(req.user, "content.manage")
      ? true
      : req.query.isActive !== undefined
        ? req.query.isActive === "true"
        : undefined,
    isPublic: !hasPermission(req.user, "content.manage"),
    category: req.query.category || "",
    search: req.query.search || "",
  });

  const result = await journalService.listJournals(filter, params);
  res.json(result);
});

const getJournal = asyncHandler(async (req, res) => {
  const journal = await journalService.getJournalById(req.params.id);
  if (
    !journal ||
    (!isLive(journal) && !hasPermission(req.user, "content.manage"))
  ) {
    res.status(404);
    throw new Error("Journal not found");
  }

  res.json(journal);
});

const getJournalBySlug = asyncHandler(async (req, res) => {
  const journal = await journalService.getJournalBySlug(req.params.slug);
  if (
    !journal ||
    (!isLive(journal) && !hasPermission(req.user, "content.manage"))
  ) {
    res.status(404);
    throw new Error("Journal not found");
  }

  res.json(journal);
});

const createJournal = asyncHandler(async (req, res) => {
  if (req.file) req.body.coverImage = req.file;

  const validationMessage = validatePayload(req.body, true);
  if (validationMessage) {
    res.status(400);
    throw new Error(validationMessage);
  }

  const journal = await journalService.createJournal({
    title: req.body.title.trim(),
    slug: await ensureUniqueSlug(req.body.title, req.body.slug),
    excerpt: req.body.excerpt?.trim() || "",
    content: req.body.content.trim(),
    coverImage: req.body.coverImage,
    category: req.body.category?.trim() || "General",
    author: req.body.author?.trim() || "Admin",
    isActive: req.body.isActive !== "false" && req.body.isActive !== false,
    publishedAt: req.body.publishedAt || new Date().toISOString(),
    seo: parseSeo(req.body.seo),
  });

  res.status(201).json(journal);
});

const updateJournal = asyncHandler(async (req, res) => {
  const existing = await journalService.getJournalById(req.params.id);
  if (!existing) {
    res.status(404);
    throw new Error("Journal not found");
  }

  if (req.file) req.body.coverImage = req.file;

  const validationMessage = validatePayload(
    {
      title: req.body.title ?? existing.title,
      content: req.body.content ?? existing.content,
      coverImage: req.body.coverImage ?? existing.coverImage,
    },
    false,
  );

  if (validationMessage) {
    res.status(400);
    throw new Error(validationMessage);
  }

  const journal = await journalService.updateJournal(req.params.id, {
    title:
      typeof req.body.title === "string"
        ? req.body.title.trim()
        : existing.title,
    slug:
      typeof req.body.slug === "string" || typeof req.body.title === "string"
        ? await ensureUniqueSlug(
            req.body.title ?? existing.title,
            req.body.slug ?? existing.slug,
            req.params.id,
          )
        : existing.slug,
    excerpt:
      typeof req.body.excerpt === "string"
        ? req.body.excerpt.trim()
        : existing.excerpt,
    content:
      typeof req.body.content === "string"
        ? req.body.content.trim()
        : existing.content,
    coverImage: req.body.coverImage,
    category:
      typeof req.body.category === "string"
        ? req.body.category.trim() || "General"
        : existing.category,
    author:
      typeof req.body.author === "string"
        ? req.body.author.trim() || "Admin"
        : existing.author,
    isActive:
      req.body.isActive === undefined
        ? existing.isActive
        : req.body.isActive !== "false" && req.body.isActive !== false,
    publishedAt: req.body.publishedAt || existing.publishedAt,
    ...(req.body.seo && { seo: parseSeo(req.body.seo) }),
  });

  res.json(journal);
});

const deleteJournal = asyncHandler(async (req, res) => {
  const journal = await journalService.deleteJournal(req.params.id);
  if (!journal) {
    res.status(404);
    throw new Error("Journal not found");
  }

  res.locals.subject = journal.title;
  res.json({ message: "Journal removed" });
});

module.exports = {
  getAllJournals,
  getJournal,
  getJournalBySlug,
  createJournal,
  updateJournal,
  deleteJournal,
};
