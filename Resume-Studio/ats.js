// Each line groups equivalent names. Match complete terms, including C++ and C#.
(() => {
  const skills = [
    "Relational databases|Relational database|RDBMS",
    "Containerization|Containerisation",
    "Version control|Source control",
    "API development|REST API development|RESTful API development",
    "Backend development|Back end development",
    "Frontend development|Front end development",
    "Authentication",
    "Authorization",
    "Database design",
    "ORM|Object relational mapping",
    "Cloud computing",
    "CI/CD pipelines",
    "RBAC|Role based access control",
    "Vercel",
    "IntelliJ IDEA",
    "Java",
    "JavaScript|JS",
    "TypeScript|TS",
    "Python",
    "Go|Golang",
    "C++|CPP",
    "C#|C sharp",
    "Kotlin",
    "Scala",
    "Ruby",
    "Rust",
    "PHP",
    "Swift",
    "HTML|HTML5",
    "CSS|CSS3",
    "SQL",
    "Spring Boot|SpringBoot",
    "Spring Security",
    "Spring Data JPA",
    "Spring MVC",
    "Spring Framework",
    "Hibernate",
    "JPA",
    "JDBC",
    "Maven",
    "Gradle",
    "JUnit|JUnit5",
    "Mockito",
    "Servlets|Servlet",
    "REST APIs|REST API|RESTful APIs|RESTful API|RESTful|REST",
    "GraphQL",
    "gRPC",
    "SOAP",
    "Microservices|Microservice|Micro services",
    "JWT|JSON Web Tokens",
    "OAuth2|OAuth 2.0|OAuth 2",
    "React|React.js|ReactJS",
    "Angular",
    "Vue|Vue.js",
    "Node.js|NodeJS|Node JS",
    "Express.js|ExpressJS",
    "Next.js|NextJS",
    "Django",
    "Flask",
    "FastAPI",
    ".NET|dotnet",
    "Linux",
    "Unix",
    "Bash",
    "MySQL",
    "PostgreSQL|Postgres",
    "SQL Server",
    "Oracle",
    "NoSQL",
    "MongoDB",
    "Redis",
    "DynamoDB",
    "Kafka",
    "RabbitMQ",
    "Elasticsearch",
    "Docker",
    "Kubernetes|K8s",
    "Jenkins",
    "Terraform",
    "Git",
    "GitHub",
    "GitLab",
    "GitHub Actions",
    "CI/CD|continuous integration and continuous delivery",
    "AWS|Amazon Web Services",
    "Azure",
    "GCP|Google Cloud Platform|Google Cloud",
    "EC2",
    "S3",
    "RDS",
    "Lambda",
    "DevOps",
    "Postman",
    "Swagger|OpenAPI",
    "Jira",
    "Agile",
    "Scrum",
    "Selenium",
    "DSA|Data Structures and Algorithms",
    "OOP|OOPS|Object Oriented Programming|Object Oriented",
    "DBMS|Database Management Systems",
    "Design Patterns",
    "System Design",
    "LLD|Low Level Design",
    "Distributed Systems",
    "Concurrency",
    "Multithreading|Multi threading",
    "Operating Systems",
    "Unit Testing|Unit Tests",
    "Integration Testing|Integration Tests",
    "Debugging",
    "Code Review|Code Reviews",
    "Problem Solving",
    "Communication|Communication skills",
    "Teamwork",
    "Leadership",
    "Machine Learning|ML",
    "Artificial Intelligence|AI",
    "Deep Learning",
    "NLP",
    "LLMs|LLM",
    "Pandas",
    "NumPy",
    "TensorFlow",
    "PyTorch",
    "Data Analysis",
    "Power BI|PowerBI",
    "Excel",
    "Tableau",
    "Spark",
    "Hadoop",
    "ETL",
    "Figma",
    "UX",
    "UI",
    "Salesforce",
    "CRM",
    "SEO",
    "Digital Marketing",
    "Project Management",
    "Product Management",
    "Customer Service",
    "Financial Analysis",
  ];
  const el = (id) => document.getElementById(id);
  const normalize = (text) =>
    " " +
    text
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/([a-z0-9])\.(?=\s|$)/g, "$1")
      .replace(/[^a-z0-9+#.]+/g, " ")
      .trim() +
    " ";
  const groups = skills.map((skill) => skill.split("|"));
  const matches = (text, group) =>
    group.some((word) => text.includes(normalize(word)));
  const excluded = new Set();
  let timer;
  function keywords(jd) {
    const terms = new Map();
    const add = (group) => terms.set(normalize(group[0]), group);
    for (const group of groups) if (matches(jd, group)) add(group);
    // Avoid counting a component twice when it occurs only within a longer skill.
    for (const group of [...terms.values()]) {
      let remaining = jd;
      for (const longer of terms.values()) {
        if (longer === group) continue;
        for (const alias of longer)
          if (matches(normalize(alias), group))
            remaining = remaining.replaceAll(normalize(alias), " ");
      }
      if (!matches(remaining, group)) terms.delete(normalize(group[0]));
    }
    for (const word of el("custom")
      .value.split(/[,\n]/)
      .map((s) => s.trim())
      .filter(Boolean)) {
      if (normalize(word).trim())
        add(
          groups.find((g) =>
            g.some((a) => normalize(a) === normalize(word)),
          ) || [word],
        );
    }
    return terms;
  }
  function update() {
    clearTimeout(timer);
    const jd = normalize(el("jd").value);
    const cv = normalize(el("resume").innerText);
    const terms = keywords(jd);
    const list = el("terms"),
      score = el("score"),
      meter = el("meter");
    list.replaceChildren();
    meter.hidden = true;
    if (!jd.trim()) {
      score.textContent = "Paste a job description to start.";
      return;
    }
    const buckets = { missing: [], found: [], ignored: [] };
    for (const [key, group] of terms) {
      const state = excluded.has(key)
        ? "ignored"
        : matches(cv, group)
          ? "found"
          : "missing";
      buckets[state].push(group[0]);
    }
    const count = buckets.found.length,
      total = count + buckets.missing.length;
    if (total) {
      meter.value = Math.round((count / total) * 100);
      meter.hidden = false;
      const value = document.createElement("strong");
      value.textContent = meter.value + "%";
      score.replaceChildren(
        value,
        count + " of " + total + " keywords matched",
      );
    } else {
      score.textContent = "No active keywords. Add or restore terms below.";
      el("custom").closest("details").open = true;
    }
    for (const [state, label] of Object.entries({
      missing: "Missing",
      found: "Matched",
      ignored: "Excluded",
    })) {
      if (!buckets[state].length) continue;
      const title = document.createElement("h3");
      title.textContent = label + " (" + buckets[state].length + ")";
      list.append(title);
      for (const name of buckets[state]) {
        const button = document.createElement("button");
        button.className = state;
        button.textContent = name;
        button.title =
          state === "ignored" ? "Restore keyword" : "Exclude keyword";
        button.onclick = () => {
          const key = normalize(name);
          if (excluded.has(key)) excluded.delete(key);
          else excluded.add(key);
          update();
        };
        list.append(button);
      }
    }
  }
  // Only infer broader categories from specific tools or work in the resume.
  const evidence = {
    "Relational databases": /\b(mysql|postgresql|sql server|sqlite)\b/i,
    Containerization: /\b(containerized|containerised)\b/i,
    "Version control": /\bgit\b/i,
    "API development":
      /\b(built|developed|implemented)\b[^.\n]{0,45}\bapis?\b/i,
    "Backend development":
      /\b(built|developed|designed)\b[^.\n]{0,85}\bbackend\b/i,
    "Frontend development":
      /\b(built|developed|implemented)\b[^.\n]{0,65}\bfrontend\b/i,
    "Database design": /designed [^.\n]{0,50}(schema|database)/i,
    ORM: /\b(hibernate|sequelize|typeorm)\b/i,
    "Cloud computing": /\b(deployed|hosted)\b[^.\n]{0,65}\b(aws|azure|gcp)\b/i,
    Authorization: /role.based access control|\brbac\b/i,
  };
  const historyKey = STORAGE_KEY + "-tailoring";
  let history = null;
  try {
    history = JSON.parse(localStorage.getItem(historyKey));
  } catch {}
  document.addEventListener("resetDraft", () => {
    remember(null);
    lastFix = null;
  });
  function remember(value) {
    history = value;
    el("undo").disabled = !history;
    try {
      if (history) localStorage.setItem(historyKey, JSON.stringify(history));
      else localStorage.removeItem(historyKey);
    } catch {}
  }
  function apply(data) {
    resume = data;
    editor();
    render();
    persist();
    update();
  }
  function tailor(preview = false) {
    const jd = normalize(el("jd").value);
    const note = el("changes");
    const wanted = [...keywords(jd)]
      .filter(([key]) => !excluded.has(key))
      .map(([, g]) => g);
    if (!jd.trim() || !wanted.length) {
      note.textContent =
        "No changes. Paste a JD with recognized skills or add keywords below.";
      update();
      return;
    }
    const previous = structuredClone(resume);
    const base = structuredClone(history?.base || resume);
    // Preserve edits made since the last run without accumulating generated text.
    if (history) {
      for (const key of ["name", "tagline", "links", "contact", "fontSize"])
        base[key] = resume[key];
      base.sections = resume.sections.map((section, i) => {
        if (
          JSON.stringify(section) === JSON.stringify(history.after.sections[i])
        )
          return base.sections[i];
        const copy = { ...section };
        if (history.focus && copy.text.startsWith(history.focus))
          copy.text = copy.text.slice(history.focus.length);
        return copy;
      });
    }
    const result = structuredClone(base);
    const details = base.sections
      .filter((s) => /skill|project|experience/i.test(s.title))
      .map((s) => s.text.replaceAll("**", ""))
      .join("\n");
    const score = (text) =>
      wanted.filter((g) => matches(normalize(text), g)).length;
    const ranked = (items) => items.sort((a, b) => score(b) - score(a));
    const focusTerms = [];
    const inferred = [];
    const ordered = wanted.slice().sort((a, b) => {
      const position = (g) =>
        Math.min(
          ...g.map((t) => jd.indexOf(normalize(t))).filter((n) => n >= 0),
        );
      return position(a) - position(b);
    });
    for (const group of ordered) {
      const label = group[0];
      const explicit = matches(normalize(details), group);
      if (!explicit && !evidence[label]?.test(details)) continue;
      if (
        !groups.includes(group) ||
        (label === "Go" && !/\b(Go|Golang)\b/.test(details))
      )
        continue;
      const term =
        group.find((t) => jd.includes(normalize(t)) && t.length >= 4) || label;
      if (!explicit) inferred.push(term);
      else focusTerms.push(term);
    }
    const selected = [...inferred, ...focusTerms].slice(0, 4);
    let focus = "";
    const summary = result.sections.find((s) =>
      /^(professional |career |profile )?summary$|^profile$/i.test(
        s.title.trim(),
      ),
    );
    if (summary && selected.length) {
      focus = "Technical focus: " + selected.join(", ") + ". ";
      if (!summary.text.startsWith(focus)) summary.text = focus + summary.text;
    }
    for (const s of result.sections) {
      if (/skills/i.test(s.title)) {
        const lines = s.text.split("\n").map((line) => {
          const parts = line.match(/^(.+?:\*{0,2}\s+)(.+)$/);
          if (!parts) return line;
          return parts[1] + ranked(parts[2].split(/, (?![^()]*\))/)).join(", ");
        });
        if (lines.every((l) => l.includes(":")))
          s.text = ranked(lines).join("\n");
      }
      if (/projects/i.test(s.title)) {
        const blocks = s.text.split(/\n(?=\*\*[^*\n]+\*\*)/);
        if (blocks.every((b) => b.startsWith("**"))) {
          s.text = ranked(
            blocks.map((block) => {
              const [header, ...bullets] = block.split("\n");
              return bullets.every((b) => b.startsWith("- "))
                ? [header, ...ranked(bullets)].join("\n")
                : block;
            }),
          ).join("\n");
        }
      }
    }
    if (preview === true) return { base, result, focus, wanted };
    const changed = result.sections
      .filter((s, i) => s.text !== previous.sections[i].text)
      .map((s) => s.title);
    if (!changed.length) {
      note.textContent = "No changes needed or no supported matches found.";
      update();
      return;
    }
    const before = score(el("resume").innerText);
    remember({ base, after: structuredClone(result), focus });
    apply(result);
    const after = score(el("resume").innerText);
    note.textContent =
      "Updated " +
      changed.join(", ") +
      ". Matches went from " +
      before +
      " to " +
      after +
      " of " +
      wanted.length +
      "." +
      (inferred.length && summary
        ? " Review these related terms: " +
          inferred.slice(0, 4).join(", ") +
          "."
        : "");
  }
  el("undo").disabled = !history;
  el("undo").onclick = () => {
    if (!history) return;
    if (
      JSON.stringify(resume) !== JSON.stringify(history.after) &&
      !confirm(
        "Restore the original resume? This also discards edits made since tailoring.",
      )
    )
      return;
    const original = history.base;
    remember(null);
    apply(original);
    el("changes").textContent = "Restored your original resume.";
  };
  el("tailor").onclick = tailor;
  const expansions = [
    ["AWS", "Amazon Web Services"],
    ["OOP", "Object Oriented Programming"],
    ["DBMS", "Database Management Systems"],
    ["JWT", "JSON Web Token"],
  ];
  function improveDraft(terms, cv, source = resume) {
    const draft = structuredClone(source);
    const edits = [];
    const relevant = (label) => terms.some((g) => g[0] === label);
    const body = draft.sections.filter((s) =>
      /skill|technolog|project|experience|employment|work history|summary|profile/i.test(
        s.title,
      ),
    );
    const work = body.filter((s) =>
      /project|experience|employment|work history/i.test(s.title),
    );
    const verbs = {
      building: "Built",
      developing: "Developed",
      designing: "Designed",
      implementing: "Implemented",
      deploying: "Deployed",
      managing: "Managed",
      creating: "Created",
      maintaining: "Maintained",
      testing: "Tested",
      optimizing: "Optimized",
      automating: "Automated",
      monitoring: "Monitored",
      integrating: "Integrated",
      securing: "Secured",
    };
    let active = 0;
    for (const s of work) {
      s.text = s.text
        .split("\n")
        .map((line) => {
          if (!line.startsWith("- ")) return line;
          const clean = line.replace(
            /^- (?:I (built|developed|designed|implemented|deployed|managed|created|tested|optimized|automated|integrated|secured)|(?:responsible for|worked on) (\w+))\b/i,
            (full, verb, ing) => {
              const v = verb
                ? verb[0].toUpperCase() + verb.slice(1)
                : Object.hasOwn(verbs, ing.toLowerCase()) &&
                  verbs[ing.toLowerCase()];
              if (!v) return full;
              active++;
              return "- " + v;
            },
          );
          return clean;
        })
        .join("\n");
    }
    if (active)
      edits.push("Replaced weak openings in " + active + " bullet(s).");
    // Use only direct evidence in the same bullet, never the JD alone.
    const rules = [
      [
        "Relational databases",
        /\bnormalized MySQL schema\b/i,
        "normalized relational database schema in MySQL",
      ],
      [
        "Database design",
        /\bDesigned a normalized MySQL schema\b/i,
        "Designed a normalized MySQL schema (relational database design)",
      ],
      [
        "Authorization",
        /\brole-based access control\b/i,
        "role-based access control for authorization",
      ],
      [
        "Containerization",
        /^(- )Containerized with Docker\b/i,
        "$1Implemented containerization with Docker",
      ],
      [
        "Backend development",
        /\bBuilt four backend projects in Java and Spring Boot\b/i,
        "Completed four backend development projects using Java and Spring Boot",
      ],
      [
        "Version control",
        /\bGit\b(?![ -]?(?:Hub|Lab))/,
        "Git for version control",
      ],
      ["ORM", /\bHibernate\b/, "Hibernate (ORM)"],
    ];
    for (const [label, re, replacement] of rules) {
      if (
        !relevant(label) ||
        matches(
          cv,
          groups.find((g) => g[0] === label),
        )
      )
        continue;
      const section = body.find((s) =>
        s.text
          .split("\n")
          .some(
            (line) =>
              (line.startsWith("- ") ||
                /skill|summary|profile/i.test(s.title)) &&
              re.test(line),
          ),
      );
      if (!section) continue;
      let done = false;
      section.text = section.text
        .split("\n")
        .map((line) => {
          if (
            done ||
            (!line.startsWith("- ") &&
              !/skill|summary|profile/i.test(section.title)) ||
            !re.test(line)
          )
            return line;
          const changed = line.replace(re, replacement);
          done = changed !== line;
          return changed;
        })
        .join("\n");
      if (done)
        edits.push(
          "Clarified " + label.toLowerCase() + " in " + section.title + ".",
        );
    }
    const expanded = [];
    for (const [abbr, long] of expansions) {
      const re = new RegExp("\\b" + abbr + "\\b");
      if (matches(cv, [long])) continue;
      const s =
        body.find((s) => /skill/i.test(s.title) && re.test(s.text)) ||
        body.find(
          (s) =>
            re.test(s.text) && !s.text.startsWith("Technical focus: " + abbr),
        );
      if (!s) continue;
      s.text = s.text.replace(re, long + " (" + abbr + ")");
      expanded.push(abbr);
    }
    if (expanded.length)
      edits.push(
        "Expanded " + expanded.join(", ") + " while keeping the abbreviations.",
      );
    return { draft, edits };
  }
  function draftText(data) {
    return normalize(
      rows(data)
        .map((row) => row.text.replaceAll("**", ""))
        .join(" "),
    );
  }
  async function evaluateDraft(resume, terms) {
    const cv = draftText(resume);
    const section = (re) =>
      resume.sections
        .filter((s) => re.test(s.title))
        .map((s) => s.text)
        .join("\n");
    const skillsText = section(/skill|technolog/i);
    const projects = section(/project/i);
    const experience = section(/experience|employment|work history/i);
    const bullets = (experience + "\n" + projects)
      .split("\n")
      .filter((l) => l.startsWith("- "))
      .map((l) => l.slice(2).replaceAll("**", ""));
    const found = terms.filter((g) => matches(cv, g));
    const missing = terms.filter((g) => !matches(cv, g)).map((g) => g[0]);
    const buried = found
      .filter(
        (g) =>
          matches(normalize(skillsText), g) &&
          !matches(normalize(bullets.join(" ")), g),
      )
      .map((g) => g[0]);
    const fixes = [];
    const ratio = found.length / terms.length;
    const tier = (n, levels, last) =>
      levels.find(([min]) => n >= min)?.[1] ?? last;
    let jdScore = tier(
      ratio,
      [
        [0.9, 25],
        [0.8, 22],
        [0.7, 18],
        [0.6, 14],
        [0.5, 10],
        [0.4, 6],
      ],
      3,
    );
    if (missing.length)
      fixes.push(
        "Check missing terms such as " +
          missing.slice(0, 5).join(", ") +
          ". Include only those you can demonstrate.",
      );
    if (buried.length) {
      jdScore -= Math.min(4, 2 * buried.length);
      fixes.push(
        "Show how you used " +
          buried.slice(0, 3).join(", ") +
          " in a project or work bullet.",
      );
    }
    if (skillsText.split(",").length > 10 && !skillsText.includes(":")) {
      jdScore -= 3;
      fixes.push("Group your skills by category so readers can scan them.");
    }
    let format = 25,
      structure = 15,
      contact = 15;
    const unknown = resume.sections.find(
      (s) =>
        !/(education|skill|project|experience|employment|summary|profile|certification|award|achievement|language|training|internship|objective|work history|publication|volunteer|leadership|interest|technolog)/i.test(
          s.title,
        ),
    );
    if (unknown) {
      format -= 4;
      fixes.push("Use a standard heading for “" + unknown.title + "”.");
    }
    const short = expansions.find(
      ([a, b]) => matches(cv, [a]) && !matches(cv, [b]),
    );
    if (short) {
      format -= 2;
      fixes.push(
        "Expand " + short[0] + " once as " + short[1] + " (" + short[0] + ").",
      );
    }
    if (/^(cv|resume)$/i.test(resume.name.trim())) {
      format--;
      fixes.push("Use your name as the document heading.");
    }
    const action =
      /^(built|created|designed|developed|deployed|secured|managed|implemented|reduced|increased|optimized|automated|delivered|led|scaled|maintained|improved|migrated|launched|integrated|tested|wrote|configured|containerized|resolved|handled|shipped|engineered|cut|saved|achieved|processed)\b/i;
    const metric =
      /\b\d+(?:[.,]\d+)?(?:%|\+|ms\b|x\b|[km]?\s+(?:users|requests|customers|services|apis|projects|hours|minutes|seconds|servers|transactions|tests|deployments)\b)/i;
    const weight = (b) =>
      action.test(b) && groups.some((g) => matches(normalize(b), g))
        ? metric.test(b)
          ? 1
          : 0.5
        : 0;
    const average =
      bullets.reduce((sum, b) => sum + weight(b), 0) / (bullets.length || 1);
    let impact = tier(
      average,
      [
        [0.8, 20],
        [0.65, 17],
        [0.5, 13],
        [0.35, 9],
        [0.2, 5],
      ],
      2,
    );
    const quantified = bullets.filter((b) => metric.test(b)).length;
    if (!quantified) {
      impact -= 3;
      fixes.push("Add a verified number showing scale, time saved or results.");
    }
    impact -= Math.min(
      4,
      bullets.filter((b) => /^(responsible for|worked on)/i.test(b)).length,
    );
    impact -= Math.min(
      3,
      bullets.filter((b) => /\b(i|we|my|our|me)\b/i.test(b)).length,
    );
    if (!projects.trim()) {
      structure -= experience ? 3 : 5;
      fixes.push(
        "Add a project with the problem, your contribution and the outcome.",
      );
    }
    if (!section(/education/i).match(/\b(?:19|20)\d\d\b/)) {
      structure -= 2;
      fixes.push("Include your graduation year or expected completion date.");
    }
    let pages;
    try {
      pages = await exportPDF(true, resume);
    } catch {
      fixes.push(
        "Check page length manually. The PDF font could not render this draft.",
      );
    }

    if (pages > (experience.trim() ? 2 : 1)) {
      structure -= 4;
      fixes.push(
        "Shorten older or less relevant details to reduce the page count.",
      );
    }
    const header = resume.contact + " " + resume.links;
    for (const [re, penalty, tip] of [
      [/linkedin\.com\/in\//i, 2, "Add a LinkedIn profile URL."],
      [
        /github\.com\/[\w-]+/i,
        3,
        "Include your GitHub profile if you have public projects.",
      ],
      [/\S+@\S+\.\S+/, 4, "Add a working email address."],
      [
        /\b(dob|date of birth|marital status|religion)\b/i,
        2,
        "Remove personal details unrelated to the job.",
      ],
    ]) {
      if (re.test(header) === tip.startsWith("Remove")) {
        contact -= penalty;
        fixes.push(tip);
      }
    }
    const rows = [
      ["ATS formatting", format, 25],
      ["JD keywords", jdScore, 25],
      ["Impact and metrics", impact, 20],
      ["Structure and length", structure, 15],
      ["Contact and profiles", contact, 15],
    ];
    const total = rows.reduce((sum, [, pts]) => sum + Math.max(0, pts), 0);
    return {
      cv,
      total,
      tier,
      ratio,
      pages,
      rows,
      found,
      quantified,
      bullets,
      fixes,
      weight,
      action,
      missing,
    };
  }
  let lastFix = null;
  el("report").onclose = () => el("findings").replaceChildren();
  el("review").onclick = () => reviewDraft();
  async function reviewDraft(comparison = null) {
    update();
    const out = el("findings");
    out.replaceChildren();
    const add = (tag, text) => {
      const node = document.createElement(tag);
      node.textContent = text;
      out.append(node);
      return node;
    };
    if (!el("report").open) el("report").showModal();
    el("report").scrollTop = 0;
    const terms = [...keywords(normalize(el("jd").value))]
      .filter(([k]) => !excluded.has(k))
      .map(([, g]) => g);
    if (!el("jd").value.trim() || !terms.length) {
      add(
        "p",
        "Paste a job description with recognizable skills or add custom keywords, then run the review again.",
      );
      return;
    }
    const {
      cv,
      total,
      tier,
      ratio,
      pages,
      rows,
      found,
      quantified,
      bullets,
      fixes,
      weight,
      action,
      missing,
    } = await evaluateDraft(resume, terms);
    if (!el("report").open) return;
    add(
      "h3",
      total +
        "/100 · Grade " +
        tier(
          total,
          [
            [90, "A"],
            [80, "B"],
            [70, "C"],
            [60, "D"],
          ],
          "F",
        ),
    );
    const percent = Math.round(100 * ratio);
    if (comparison) {
      add(
        "p",
        "Review " +
          comparison.total +
          " → " +
          total +
          "/100 · JD match " +
          comparison.percent +
          "% → " +
          percent +
          "%",
      );
      add("p", comparison.edits.join(" "));
    }
    const { draft, edits } = improveDraft(terms, cv);
    const fix = add("button", "Apply suggestions");
    fix.id = "applyReview";
    fix.className = "primary";
    fix.disabled = !edits.length;
    if (lastFix && lastFix.after === JSON.stringify(resume)) {
      const undo = add("button", "Undo suggestions");
      undo.id = "undoReview";
      undo.style.marginLeft = "6px";
      undo.onclick = () => {
        const saved = lastFix;
        lastFix = null;
        remember(saved.history);
        apply(saved.before);
        el("changes").textContent = saved.note;
        reviewDraft();
      };
    }
    const hint = add(
      "p",
      edits.length
        ? "Applies supported wording fixes. Check any remaining suggestions manually."
        : "No more automatic wording fixes. Review the remaining items manually.",
    );
    fix.onclick = async () => {
      fix.disabled = true;
      const old = structuredClone(resume);
      const saved = {
        before: old,
        history: structuredClone(history),
        note: el("changes").textContent,
        after: JSON.stringify(draft),
      };
      let newPages;
      try {
        newPages = await exportPDF(true, draft);
      } catch {
        if (pages) {
          hint.textContent =
            "Could not verify the updated PDF. No changes applied.";
          return;
        }
      }
      if (!el("report").open || JSON.stringify(resume) !== JSON.stringify(old))
        return;
      if (pages && newPages > pages) {
        hint.textContent =
          "These edits would add a PDF page. No changes applied.";
        return;
      }
      lastFix = saved;
      apply(draft);
      el("changes").textContent =
        "Review edits applied. Open Review resume to undo.";
      await reviewDraft({ total, percent, edits });
    };
    for (const [name, n, max] of rows) {
      add("div", name + " · " + Math.max(0, n) + "/" + max);
      const bar = add("progress", "");
      bar.max = max;
      bar.value = Math.max(0, n);
      bar.style.width = "100%";
      bar.setAttribute("aria-label", name);
    }
    add(
      "p",
      found.length +
        " of " +
        terms.length +
        " keywords matched. " +
        quantified +
        " of " +
        bullets.length +
        " bullets show measurable scale." +
        (pages
          ? " PDF length is " + pages + (pages === 1 ? " page." : " pages.")
          : ""),
    );
    add("h3", "Suggested edits");
    if (!fixes.length)
      add(
        "p",
        "No obvious issues in the checks run. Verify your dates, links and results before applying.",
      );
    fixes.forEach((tip, i) => add("p", i + 1 + ". " + tip));
    const weak = bullets
      .filter((b) => weight(b) < 1)
      .sort((a, b) => weight(a) - weight(b))[0];
    if (weak) {
      add("h3", "Bullet to strengthen");
      add("p", "“" + weak + "”");
      add(
        "p",
        !action.test(weak)
          ? "Start with the action you took. Name the tool and the result."
          : "Add a verified outcome. What improved for users, and how did you measure it?",
      );
    }
  }
  let job = 0;
  const controls = ["review", "tailor", "pdf", "word", "save"];
  function busy(value) {
    for (const id of controls) el(id).disabled = value;
  }
  function cancelRun() {
    job++;
    if (el("changes").dataset.running) {
      busy(false);
      delete el("changes").dataset.running;
      el("changes").textContent = "";
    }
  }
  function clarifyProjects(source, wanted) {
    const data = structuredClone(source);
    const labels = new Set(wanted.map((g) => g[0]));
    if (
      ![
        "Java",
        "Spring Boot",
        "MySQL",
        "REST APIs",
        "Concurrency",
        "Backend development",
      ].some((k) => labels.has(k))
    )
      return null;
    const changes = new Map([
      [
        "Designed a gig-economy style (Urban Company-like) backend with a dispatch workflow to match customers with nearby labour.",
        "Designed a Java and Spring Boot backend that dispatches customer requests to nearby workers.",
      ],
      [
        "Implemented an optimized geo-search for nearby-labour lookup that avoids full-table distance scans.",
        "Optimized geo-search for nearby workers to avoid full-table distance scans in MySQL.",
      ],
      [
        "Handled multi-seat booking so that concurrent requests for the same seats do not result in double booking.",
        "Handled concurrent multi-seat requests in the Java booking service to prevent double booking.",
      ],
      [
        "Developed workforce-management APIs for worker attendance, overtime and payment tracking.",
        "Developed Spring Boot APIs to track attendance, overtime and payments.",
      ],
      [
        "Built an end-to-end e-commerce platform with product listing, cart management, order processing and authentication.",
        "Built a Java e-commerce platform with product listings, cart management, order processing and authentication.",
      ],
    ]);
    let count = 0;
    for (const s of data.sections.filter((s) => /projects/i.test(s.title))) {
      let stack = false;
      s.text = s.text
        .split("\n")
        .map((line) => {
          if (!line.startsWith("- ")) {
            stack =
              line.startsWith("**") &&
              ["Java", "Spring Boot", "MySQL"].every((k) =>
                matches(normalize(line), [k]),
              );
            return line;
          }
          if (!stack || !changes.has(line.slice(2))) return line;
          count++;
          return "- " + changes.get(line.slice(2));
        })
        .join("\n");
    }
    return count
      ? {
          data,
          description:
            "Clarified " + count + " bullets using their project stacks.",
        }
      : null;
  }
  async function optimize() {
    cancelRun();
    const id = job,
      note = el("changes"),
      original = JSON.stringify(resume);
    const plan = tailor(true);
    if (!plan) return;
    const { base, result, focus, wanted } = plan;
    busy(true);
    note.dataset.running = "true";
    note.textContent = "Reviewing your resume and checking edits…";
    try {
      const initial = await evaluateDraft(base, wanted);
      if (id !== job) return;
      const candidates = [];
      const seen = new Set();
      function offer(data, prefix, edits) {
        const key = JSON.stringify(data);
        if (!seen.has(key)) {
          seen.add(key);
          candidates.push({ data, prefix, edits });
        }
      }
      // Try both project-level evidence and the tailored summary. Keep the same rubric.
      const compact = structuredClone(result);
      if (focus)
        for (const section of compact.sections) {
          if (section.text.startsWith(focus))
            section.text = section.text.slice(focus.length);
        }
      for (const [data, prefix] of [
        [result, focus],
        [compact, ""],
      ]) {
        const improved = improveDraft(wanted, draftText(data), data);
        const clarified = clarifyProjects(improved.draft, wanted);
        if (clarified)
          offer(clarified.data, prefix, [
            ...improved.edits,
            clarified.description,
          ]);
        offer(improved.draft, prefix, improved.edits);
        offer(data, prefix, []);
      }
      const direct = improveDraft(wanted, initial.cv, base);
      offer(direct.draft, "", direct.edits);
      let best = { data: base, prefix: "", edits: [], stats: initial };
      let accepted = false;
      for (const candidate of candidates) {
        if (id !== job) return;
        const stats = await evaluateDraft(candidate.data, wanted);
        if (
          !stats.pages ||
          !initial.pages ||
          stats.pages > initial.pages ||
          stats.total < initial.total ||
          stats.ratio < initial.ratio
        )
          continue;
        if (
          !accepted ||
          stats.total > best.stats.total ||
          (stats.total === best.stats.total && stats.ratio > best.stats.ratio)
        ) {
          best = { ...candidate, stats };
          accepted = true;
        }
      }
      if (id !== job || JSON.stringify(resume) !== original) return;
      lastFix = null;
      const changed = JSON.stringify(best.data) !== JSON.stringify(base);
      remember(
        changed
          ? { base, after: structuredClone(best.data), focus: best.prefix }
          : null,
      );
      apply(best.data);
      const pct = (r) => Math.round(r.ratio * 100);
      const stats = best.stats;
      const progress =
        "Review " +
        initial.total +
        " → " +
        stats.total +
        "/100 · JD match " +
        pct(initial) +
        "% → " +
        pct(stats) +
        "%. ";
      const details = best.edits.length
        ? best.edits.join(" ")
        : changed
          ? "Reordered relevant content."
          : "No supported changes needed.";
      const next = !initial.pages
        ? "Could not verify PDF length. Check your draft manually."
        : stats.total >= 90
          ? "90+ review target reached."
          : stats.missing.length
            ? "Check missing skills: " +
              stats.missing.slice(0, 3).join(", ") +
              "."
            : stats.fixes[0] ||
              "Review your project bullets for measurable outcomes.";
      note.textContent = progress + details + " " + next;
    } catch (error) {
      if (id === job)
        note.textContent =
          "Automatic review could not finish. Use Review resume to check the draft.";
      console.error(error);
    } finally {
      if (id === job) {
        busy(false);
        delete note.dataset.running;
      }
    }
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(update, 180);
  }
  for (const event of ["input", "click"])
    document.querySelector("aside").addEventListener(
      event,
      (e) => {
        if (
          e.target !== el("jd") &&
          (event === "input" || e.target.closest("button"))
        )
          cancelRun();
      },
      true,
    );
  el("jd").oninput = (event) => {
    cancelRun();
    el("changes").textContent = "";
    excluded.clear();
    if (el("auto").checked && event.inputType === "insertFromPaste") optimize();
    else schedule();
  };
  el("custom").oninput = schedule;
  el("check").onclick = update;
  el("clearJD").onclick = () => {
    el("changes").textContent = "";
    el("jd").value = el("custom").value = "";
    excluded.clear();
    update();
    el("jd").focus();
  };
  function refreshHighlights() {
    const base =
      history?.base ||
      (lastFix && lastFix.after === JSON.stringify(resume)
        ? lastFix.before
        : null);
    highlightChanges(base, resume);
  }
  new MutationObserver(() => {
    refreshHighlights();
    schedule();
  }).observe(el("resume"), { childList: true });
  refreshHighlights();
  el("changes").textContent = "";
  update();
})();
