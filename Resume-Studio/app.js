/* Edit DEFAULT_RESUME to change the initial template. No server or API key needed. */
const DEFAULT_RESUME = {
  name: "SANJEET KUMAR",
  tagline:
    "Java Developer | Data Structures & Algorithms | Concurrency | Backend Systems",
  contact:
    "Greater Noida, Uttar Pradesh (Open to Relocate) | +91-7261075889 | sanjeetroy8520@gmail.com",
  links: "linkedin.com/in/sanjeet-kumar-dev | github.com/CODEWITH-JAIVY",
  fontSize: 9,
  sections: [
    {
      title: "SUMMARY",
      text: "Computer science student (MCA, LPU) and Java developer with a strong base in data structures, algorithms, operating systems (multithreading, concurrency), DBMS and OOP, backed by 300+ LeetCode and 70+ GeeksforGeeks problems. Built four backend projects in Java and Spring Boot, including a geo-search service and a seat-booking system, and deployed them on AWS. Looking for a systems-oriented software engineering internship in databases and distributed systems.",
    },
    {
      title: "EDUCATION",
      text: "**Master of Computer Applications (MCA)** - Lovely Professional University | Pursuing\n**Bachelor of Computer Applications (BCA)** - Greater Noida Institute of Management | CGPA: 7.9 / 10 | 2023 - 2026",
    },
    {
      title: "TECHNICAL SKILLS",
      text: "**Core CS:** Data Structures & Algorithms, Operating Systems (multithreading, concurrency), DBMS, OOP, LLD / Design Patterns\n**Languages:** Java (Core + OOP), C++, SQL\n**Backend:** Spring Boot, Spring Security, Spring Data JPA, Hibernate, REST APIs, JWT, OAuth2, Microservices, Maven\n**Database:** MySQL\n**Cloud & DevOps:** Docker, AWS (EC2, RDS), Git, GitHub\n**Other:** React.js, Postman, IntelliJ IDEA, VS Code\n**AI Tools:** GitHub Copilot, Claude, ChatGPT (used for debugging, code review and boilerplate generation)",
    },
    {
      title: "TECHNICAL PROJECTS",
      text: "**LabourSearching - Location-based Labour Hiring Platform** | Java, Spring Boot, MySQL | Dec 2025 - Present\n- Designed a gig-economy style (Urban Company-like) backend with a dispatch workflow to match customers with nearby labour.\n- Implemented an optimized geo-search for nearby-labour lookup that avoids full-table distance scans.\n- Secured all dispatch and status-update APIs with JWT and OAuth2 authentication.\n**BookMyShow - Movie Ticket Booking System** | Java, Spring Boot, MySQL, React.js | March 2026\n- Developed 30+ REST APIs for movie search, seat selection, multi-seat booking and ticket cancellation using Spring Boot, JPA and MySQL.\n- Handled multi-seat booking so that concurrent requests for the same seats do not result in double booking.\n- Deployed the backend on AWS EC2 with MySQL on AWS RDS; integrated a React.js frontend on Vercel with CORS and Axios for cross-origin API calls.\n**Contractor Jobs Platform** | Java, Spring Boot, Spring Security, JWT, OAuth2, MySQL, Docker | Nov 2026\n- Built REST APIs for contractor job postings, a follow system and follower notifications so followers are notified of new jobs.\n- Secured the backend with stateless JWT authentication and Google OAuth2 login.\n- Developed workforce-management APIs for worker attendance, overtime and payment tracking.\n- Containerized with Docker and deployed on AWS (EC2 for the backend, RDS for MySQL).\n**Markt - Full-Stack E-Commerce Application** | Java, Spring Boot, MySQL\n- Built an end-to-end e-commerce platform with product listing, cart management, order processing and authentication.\n- Developed RESTful APIs with role-based access control (Admin, Customer) secured via JWT and Spring Security.\n- Designed a normalized MySQL schema with Spring Data JPA for product, order and user management.",
    },
    {
      title: "CERTIFICATIONS & ACHIEVEMENTS",
      text: "- Java Certified Associate (OCA) - Accredion.org (in association with Oracle)\n- Software Engineer Role Certification - HackerRank | Aug 2026\n- Java Certification - Crio.do\n- Hackathon Winner - College Hackathon, Greater Noida Institute of Management\n- Solved 300+ problems on LeetCode and 70+ on GeeksforGeeks",
    },
  ],
};
const initialData = JSON.parse(
  document.getElementById("initial-data").textContent,
);
const STORAGE_KEY = initialData?.key || "resume-studio-v1";
let resume = structuredClone(initialData?.resume || DEFAULT_RESUME);
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (
    saved &&
    typeof saved.name === "string" &&
    Array.isArray(saved.sections) &&
    saved.sections.every(
      (s) => typeof s.title === "string" && typeof s.text === "string",
    )
  )
    resume = { ...resume, ...saved };
} catch {}
const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
function runs(s) {
  return s
    .split(/(\*\*.*?\*\*)/g)
    .filter(Boolean)
    .map((t) => ({
      text: t.startsWith("**") && t.endsWith("**") ? t.slice(2, -2) : t,
      bold: t.startsWith("**") && t.endsWith("**"),
    }));
}
function markup(s) {
  return runs(s)
    .map((r) => (r.bold ? `<strong>${esc(r.text)}</strong>` : esc(r.text)))
    .join("");
}
function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(resume));
    $("status").textContent = "Saved in this browser.";
  } catch {
    $("status").textContent =
      "Browser storage unavailable. Use Save editable copy to keep your changes.";
  }
}
function render() {
  $("resume").style.fontSize = resume.fontSize + "pt";
  $("resume").innerHTML =
    `<h1>${esc(resume.name)}</h1><div class="tagline">${esc(resume.tagline)}</div><div class="contact">${esc(resume.contact)}</div><div class="contact links">${esc(resume.links)}</div>` +
    resume.sections
      .map(
        (s) =>
          `<section><h2>${esc(s.title)}</h2>${s.text
            .split("\n")
            .map((l) =>
              !l.trim()
                ? '<div class="spacer"></div>'
                : `<p class="${l.startsWith("- ") ? "bullet" : ""}">${markup(l.replace(/^- /, ""))}</p>`,
            )
            .join("")}</section>`,
      )
      .join("");
}
function field(label, value, oninput, multiline = false) {
  const wrapper = document.createElement("label");
  wrapper.className = "field";
  wrapper.textContent = label;
  const input = document.createElement(multiline ? "textarea" : "input");
  input.value = value;
  if (multiline)
    input.rows = Math.min(16, Math.max(4, value.split("\n").length + 1));
  input.addEventListener("input", () => {
    oninput(input.value);
    render();
    persist();
  });
  wrapper.append(input);
  return wrapper;
}
function editor() {
  const container = $("editor");
  container.replaceChildren();
  for (const [key, label] of [
    ["name", "Full name"],
    ["tagline", "Professional headline"],
    ["contact", "Location / phone / email"],
    ["links", "Profile links"],
  ])
    container.append(field(label, resume[key], (v) => (resume[key] = v)));
  resume.sections.forEach((s, i) => {
    const box = document.createElement("div");
    box.className = "section-editor";
    box.append(
      field("Section heading", s.title, (v) => (s.title = v)),
      field("Section content", s.text, (v) => (s.text = v), true),
    );
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "Remove section";
    del.onclick = () => {
      if (confirm("Remove " + s.title + "?")) {
        resume.sections.splice(i, 1);
        editor();
        render();
        persist();
      }
    };
    box.append(del);
    container.append(box);
  });
  $("fontSize").value = resume.fontSize;
}
function filename(ext) {
  return (
    (resume.name.replace(/[^\p{L}\p{N} _-]/gu, "").trim() || "Resume") +
    "_Resume." +
    ext
  );
}
function download(data, name, type) {
  const url = URL.createObjectURL(
    data instanceof Blob ? data : new Blob([data], { type }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function rows(data = resume) {
  const resumeData = data;
  const result = [
    { text: resumeData.name, size: 22, bold: true, center: true, after: 2 },
    {
      text: resumeData.tagline,
      size: 10,
      bold: true,
      center: true,
      blue: true,
    },
    { text: resumeData.contact, size: 9, center: true },
    { text: resumeData.links, size: 9, center: true, blue: true },
  ];
  for (const section of resumeData.sections) {
    result.push({
      text: section.title,
      size: 10.5,
      bold: true,
      blue: true,
      heading: true,
      before: 11,
      after: 3,
    });
    for (const line of section.text.split("\n"))
      result.push({
        text: line.replace(/^- /, ""),
        bullet: line.startsWith("- "),
        size: Number(resumeData.fontSize),
      });
  }
  return result;
}
async function exportPDF(countOnly = false, data = resume) {
  const { PDFDocument, StandardFonts, rgb } = PDFLib;
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica),
    bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const W = 595.28,
    H = 841.89,
    left = 52.44,
    right = W - left,
    top = 43,
    bottom = 43;
  let page = pdf.addPage([W, H]),
    y = H - top;
  const newPage = () => {
    page = pdf.addPage([W, H]);
    y = H - top;
  };
  for (const row of rows(data)) {
    const fontSize = row.size,
      lh = fontSize * 1.37,
      indent = row.bullet ? 19 : 0,
      maxWidth = right - left - indent;
    // Wrap using real font metrics, keeping bold spans and breaking long words.
    const pieces = runs(row.text).flatMap((r) =>
      r.text
        .split(/(\s+)/)
        .filter(Boolean)
        .map((t) => ({ text: t, font: r.bold || row.bold ? bold : regular })),
    );
    let lines = [],
      line = [],
      width = 0;
    function flush() {
      while (line.length && /^\s+$/.test(line.at(-1).text)) {
        width -= line.pop().width;
      }
      lines.push({ parts: line, width });
      line = [];
      width = 0;
    }
    for (const piece of pieces) {
      let pw = piece.font.widthOfTextAtSize(piece.text, fontSize);
      if (width + pw > maxWidth && line.length) flush();
      if (/^\s+$/.test(piece.text) && !line.length) continue;
      if (pw > maxWidth) {
        for (const c of piece.text) {
          const cw = piece.font.widthOfTextAtSize(c, fontSize);
          if (width + cw > maxWidth && line.length) flush();
          line.push({ text: c, font: piece.font, width: cw });
          width += cw;
        }
      } else {
        line.push({ ...piece, width: pw });
        width += pw;
      }
    }
    if (line.length) flush();
    if (!lines.length) lines = [{ parts: [], width: 0 }];
    y -= row.before || 0;
    if (y - lh - (row.heading ? lh * 2 : 0) < bottom) newPage();
    let first = true;
    for (const l of lines) {
      if (y - lh < bottom) newPage();
      const baseline = y - fontSize;
      let x = row.center ? (W - l.width) / 2 : left + indent;
      if (row.bullet && first)
        page.drawText("•", {
          x: left,
          y: baseline,
          size: fontSize,
          font: regular,
        });
      const merged = [];
      for (const part of l.parts) {
        const prev = merged.at(-1);
        if (prev?.font === part.font) {
          prev.text += part.text;
          prev.width += part.width;
        } else merged.push({ ...part });
      }
      for (const p of merged) {
        page.drawText(p.text, {
          x,
          y: baseline,
          size: fontSize,
          font: p.font,
          color: row.blue ? rgb(0.133, 0.243, 0.502) : rgb(0, 0, 0),
        });
        x += p.width;
      }
      y -= lh;
      first = false;
    }
    if (row.heading)
      page.drawLine({
        start: { x: left, y: y + 1 },
        end: { x: right, y: y + 1 },
        thickness: 0.5,
      });
    y -= row.after || 0;
  }
  pdf.setTitle(resume.name + " - Resume");
  pdf.setAuthor(resume.name);
  if (countOnly !== true)
    download(await pdf.save(), filename("pdf"), "application/pdf");
  return pdf.getPageCount();
}
async function exportWord() {
  const { Document, Packer, Paragraph, TextRun, AlignmentType, BorderStyle } =
    docx;
  const children = rows().map(
    (r) =>
      new Paragraph({
        alignment: r.center ? AlignmentType.CENTER : AlignmentType.LEFT,
        keepNext: !!r.heading,
        spacing: {
          before: (r.before || 0) * 20,
          after: (r.after || 0) * 20,
          line: 274,
        },
        ...(r.heading
          ? {
              border: {
                bottom: {
                  style: BorderStyle.SINGLE,
                  size: 4,
                  color: "000000",
                  space: 1,
                },
              },
            }
          : {}),
        ...(r.bullet
          ? { bullet: { level: 0 }, indent: { left: 380, hanging: 380 } }
          : {}),
        children: runs(r.text).map(
          (t) =>
            new TextRun({
              text: t.text,
              font: "Arial",
              size: r.size * 2,
              bold: !!(r.bold || t.bold),
              color: r.blue ? "223E80" : "000000",
            }),
        ),
      }),
  );
  const document = new Document({
    creator: resume.name,
    title: resume.name + " - Resume",
    styles: {
      default: {
        document: {
          run: { font: "Arial", size: Number(resume.fontSize) * 2 },
          paragraph: { spacing: { after: 0 } },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 860, bottom: 860, left: 1049, right: 1049 },
          },
        },
        children,
      },
    ],
  });
  download(await Packer.toBlob(document), filename("docx"));
}
async function action(button, fn) {
  button.disabled = true;
  $("status").textContent = "Preparing download…";
  try {
    const pages = await fn();
    $("status").textContent = pages
      ? `Downloaded PDF (${pages} page${pages === 1 ? "" : "s"}).`
      : "Download ready.";
  } catch (e) {
    console.error(e);
    $("status").textContent =
      "Download failed: " +
      e.message +
      ". For characters unsupported by PDF fonts, use Ctrl+P → Save as PDF, or download Word.";
  } finally {
    button.disabled = false;
  }
}
// Editable copies contain their current values as defaults and use a separate draft key.
$("save").onclick = () => {
  const clone = document.documentElement.cloneNode(true);
  for (const id of ["changes", "resume", "editor", "findings", "status"])
    clone.querySelector("#" + id).replaceChildren();
  clone.querySelector("#legend").hidden = true;
  for (const tag of clone.querySelectorAll(
    "script[src],link[rel=stylesheet]",
  )) {
    const key = tag.tagName === "LINK" ? "href" : "src";
    tag.setAttribute(
      key,
      new URL(tag.getAttribute(key), document.baseURI).href,
    );
  }
  clone.querySelector("#terms").replaceChildren();
  clone.querySelector("#score").replaceChildren();
  clone.querySelector("#meter").removeAttribute("value");
  clone.querySelector("#initial-data").textContent = JSON.stringify({
    resume,
    key: "resume-copy-" + Date.now(),
  }).replace(/</g, "\\u003c");
  download(
    "<!doctype html>\n" + clone.outerHTML,
    filename("html"),
    "text/html",
  );
};
$("pdf").onclick = () => action($("pdf"), exportPDF);
$("word").onclick = () => action($("word"), exportWord);
$("fontSize").onchange = () => {
  resume.fontSize = Number($("fontSize").value);
  render();
  persist();
};
$("reset").onclick = () => {
  if (
    confirm(
      "Reset all text to the original template? Save an editable copy first if you need your changes.",
    )
  ) {
    document.dispatchEvent(new Event("resetDraft"));
    resume = structuredClone(DEFAULT_RESUME);
    editor();
    render();
    persist();
  }
};
$("add").onclick = () => {
  resume.sections.push({
    title: "NEW SECTION",
    text: "Add your content here.",
  });
  editor();
  render();
  persist();
};
$("editor").onsubmit = (e) => e.preventDefault();
editor();
render();
