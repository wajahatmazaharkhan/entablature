import juice from "juice";
import fs from "fs";
import path from "path";
import { createRequire } from "module";

type DocType = "RESEARCH" | "BLOG";

interface BlogStatusUpdateParams {
  recipientName: string;
  blogTitle: string;
  status: "DRAFT" | "PENDING" | "APPROVED" | "PUBLISHED" | "REJECTED";
  docType: DocType;
  feedbackNotes?: string;
}

const escapeHtml = (value: string): string =>
  value.replace(
    /[&<>"']/g,
    (ch) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[ch] as string,
  );

const require = createRequire(import.meta.url);

const bootstrapCss = fs.readFileSync(
  require.resolve("bootstrap/dist/css/bootstrap.min.css"),
  "utf-8",
);

// Terminology per docType so the copy reads naturally for both
// research papers and blog posts.
const docTerms: Record<
  DocType,
  { label: string; noun: string }
> = {
  RESEARCH: {
    label: "Research Paper",
    noun: "research paper",
  },
  BLOG: {
    label: "Blog Post",
    noun: "blog post",
  },
};

// Maps each status to a heading, supporting copy, subject line and a
// badge color so the template stays data-driven per status and docType.
// APPROVED and PUBLISHED are distinct states: APPROVED means the
// editorial team has accepted the work but it is not yet public.
const buildStatusCopy = (
  docType: DocType,
): Record<
  BlogStatusUpdateParams["status"],
  {
    heading: string;
    message: string;
    subject: (title: string) => string;
    badgeClass: string;
    badgeLabel: string;
  }
> => {
  const { noun } = docTerms[docType];

  return {
    DRAFT: {
      heading: `Your ${noun} was moved back to draft`,
      message: `Your ${noun} has been moved back to draft. You can keep working on it and resubmit whenever you're ready.`,
      subject: (title) => `Your ${noun} "${title}" is back in draft`,
      badgeClass: "bg-secondary",
      badgeLabel: "Draft",
    },
    PENDING: {
      heading: `Your ${noun} is awaiting review`,
      message: `Thank you for your submission. Your ${noun} is now with our editorial team for review, and we'll be in touch as soon as a decision is made.`,
      subject: (title) =>
        `Your ${noun} "${title}" is awaiting review`,
      badgeClass: "bg-warning text-dark",
      badgeLabel: "Pending Review",
    },
    APPROVED: {
      heading: `Your ${noun} has been approved`,
      message: docType === "RESEARCH"
        ? `Congratulations! Your research paper has been approved by our editorial team. It is being prepared and will be published on Entablature shortly.`
        : `Good news! Your blog post has been approved by our editorial team and is being prepared for publication on Entablature.`,
      subject: (title) => `Your ${noun} "${title}" has been approved`,
      badgeClass: "bg-primary",
      badgeLabel: "Approved",
    },
    PUBLISHED: {
      heading: `Your ${noun} is now published`,
      message: docType === "RESEARCH"
        ? `Congratulations! Your research paper has been accepted and published on Entablature. Your work is now available to readers.`
        : `Good news! Your blog post has been approved and published on Entablature. Readers can now explore your work.`,
      subject: (title) => `Your ${noun} "${title}" is now published`,
      badgeClass: "bg-success",
      badgeLabel: "Published",
    },
    REJECTED: {
      heading: `Your ${noun} was not accepted`,
      message: `Thank you for taking the time to submit your ${noun}. After careful review by our editorial team, it has not been accepted for publication at this time. Please see the feedback below — we hope it helps if you choose to revise and resubmit.`,
      subject: (title) =>
        `An update on your ${noun} "${title}"`,
      badgeClass: "bg-danger",
      badgeLabel: "Not Accepted",
    },
  };
};

const buildBlogStatusUpdateMarkup = ({
  recipientName,
  blogTitle,
  status,
  docType,
  feedbackNotes,
}: BlogStatusUpdateParams): string => {
  const copy = buildStatusCopy(docType)[status];
  const { heading, message, badgeClass, badgeLabel } = copy;
  const { label } = docTerms[docType];

  const feedbackBlock = feedbackNotes?.trim()
    ? `
      <div class="text-start bg-light border rounded-3 p-3 p-md-4 mb-4">
        <p class="text-muted small text-uppercase fw-bold mb-2">Editorial Feedback</p>
        <p class="text-dark small mb-0" style="white-space: pre-wrap;">${escapeHtml(
          feedbackNotes,
        )}</p>
      </div>
    `
    : "";

  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Submission Update | Entablature</title>
  </head>
  <body class="bg-light">
    <div class="container py-5">
      <div class="row justify-content-center">
        <div class="col-12 col-md-9 col-lg-7">

          <div class="bg-white rounded-3 shadow-sm overflow-hidden">

            <div class="d-flex justify-content-between align-items-center px-4 px-md-5 pt-4 pb-3 border-bottom border-2 border-dark">
              <span class="fs-4 fw-bold text-dark">Entablature</span>
            </div>

            <div class="text-center px-4 px-md-5 py-5">

              <span class="badge ${badgeClass} px-3 py-2 mb-4 text-uppercase">${badgeLabel}</span>

              <h1 class="fw-semibold text-dark mb-4">${escapeHtml(heading)}</h1>

              <p class="text-secondary mb-1">
                Hi ${escapeHtml(recipientName)},
              </p>
              <p class="text-secondary mb-4">
                ${escapeHtml(message)}
              </p>

              <table class="table table-borderless table-sm w-auto mx-auto text-start mb-4">
                <tbody>
                  <tr>
                    <td class="text-muted small pe-3">${label}</td>
                    <td class="text-dark small fw-semibold">${escapeHtml(blogTitle)}</td>
                  </tr>
                  <tr>
                    <td class="text-muted small pe-3">Status</td>
                    <td class="text-dark small fw-semibold">${badgeLabel}</td>
                  </tr>
                </tbody>
              </table>

              ${feedbackBlock}

              <a href="https://entablature.in/desk" class="btn btn-dark btn-lg px-4 py-3 fw-semibold mb-3">
                View document
              </a>

              <p class="text-secondary small mb-0">
                If you believe this was a mistake, please contact the editorial team.
              </p>
            </div>
          </div>

          <div class="text-center px-4 py-4">
            <p class="text-muted small mb-2">
              You're receiving this email because you are listed as an author or co-author
              on this document on Entablature.
            </p>
            <p class="text-muted small mb-1">&copy; 2026. Entablature. All rights reserved.</p>
            <p class="text-muted small mb-0">Delhi, India</p>
          </div>

          <div class="d-flex justify-content-between align-items-center px-2 pt-3">
            <a href="#" class="text-muted small text-decoration-underline">Unsubscribe</a>
            <span class="text-muted small">Secured by Entablature</span>
          </div>

        </div>
      </div>
    </div>
  </body>
  </html>
`;
};

export const blogStatusUpdateTemplate = (
  params: BlogStatusUpdateParams,
): string => {
  const rawHtml = buildBlogStatusUpdateMarkup(params);

  return juice.inlineContent(rawHtml, bootstrapCss, {
    removeStyleTags: true,
    preserveMediaQueries: true,
    applyStyleTags: true,
    xmlMode: false,
  });
};

// Subject line builder sharing the same per-status, per-docType copy.
export const blogStatusUpdateSubject = (
  params: Pick<
    BlogStatusUpdateParams,
    "blogTitle" | "status" | "docType"
  >,
): string => {
  const { blogTitle, status, docType } = params;
  return buildStatusCopy(docType)[status].subject(blogTitle);
};
