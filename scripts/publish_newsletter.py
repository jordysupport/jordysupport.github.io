#!/usr/bin/env python3
"""Generic Prompt Academy archive publisher adhering to CONVENTIONS.md."""
from __future__ import annotations

import argparse
from datetime import date
from pathlib import Path


def _format_pub_date(pub_date: date) -> str:
    return f"{pub_date.strftime('%B')} {pub_date.day}, {pub_date.year}"


def _strip_leading_h1(body: str) -> str:
    lines = body.replace("\r\n", "\n").splitlines()
    while lines and not lines[0].strip():
        lines.pop(0)
    if lines and lines[0].strip().startswith("# "):
        lines.pop(0)
        while lines and not lines[0].strip():
            lines.pop(0)
    return "\n".join(lines).rstrip()


def build_issue_markdown(
    issue_number: int,
    title: str,
    description: str,
    body_markdown: str,
    pub_date: date,
) -> str:
    for label, value in (("title", title), ("description", description), ("body", body_markdown)):
        if "\u2014" in value or "\u2013" in value:
            raise ValueError(f"Em dash or en dash is forbidden in {label}.")
    desc = " ".join(description.strip().split())
    body = _strip_leading_h1(body_markdown)
    return (
        "---\n"
        "hide_support_outro: true\n"
        "description: >-\n"
        f"  {desc}\n"
        "---\n\n"
        f"# {title.strip()}\n\n"
        f"Issue #{issue_number:03d} \u00b7 {_format_pub_date(pub_date)}\n\n"
        f"{body}\n"
    )


def update_archive_index(index_md: str, issue_number: int, title: str, pub_date: date) -> str:
    newline = "\r\n" if "\r\n" in index_md else "\n"
    norm = index_md.replace("\r\n", "\n")
    slug = f"{issue_number:03d}.md"
    row = f"- [Issue #{issue_number:03d}: {title.strip()}]({slug}) \u00b7 {_format_pub_date(pub_date)}"

    lines = norm.splitlines()
    out: list[str] = []
    replaced = False
    for line in lines:
        if f"]({slug})" in line:
            if not replaced:
                out.append(row)
                replaced = True
            continue
        out.append(line)

    if not replaced:
        marker = "## The archive"
        if marker not in norm:
            raise ValueError("Missing '## The archive' heading in docs/newsletter/index.md")
        final: list[str] = []
        inserted = False
        i = 0
        while i < len(out):
            final.append(out[i])
            if not inserted and out[i].strip() == marker:
                if i + 1 < len(out) and out[i + 1].strip() == "":
                    final.append(out[i + 1])
                    i += 1
                else:
                    final.append("")
                final.append(row)
                inserted = True
            i += 1
        out = final

    return ("\n".join(out).rstrip() + "\n").replace("\n", newline)


def update_mkdocs_nav(mkdocs_yml: str, issue_number: int, title: str) -> str:
    newline = "\r\n" if "\r\n" in mkdocs_yml else "\n"
    norm = mkdocs_yml.replace("\r\n", "\n")
    target = f"newsletter/{issue_number:03d}.md"
    safe_title = title.strip().replace("'", "''")
    lines = norm.splitlines()

    for idx, line in enumerate(lines):
        if target in line:
            indent = line[: len(line) - len(line.lstrip(" "))]
            lines[idx] = f"{indent}- 'Issue #{issue_number:03d}: {safe_title}': {target}"
            return ("\n".join(lines).rstrip() + "\n").replace("\n", newline)

    nl_idx = None
    nl_indent = 0
    for idx, line in enumerate(lines):
        if line.strip() == "- Newsletter:":
            nl_idx = idx
            nl_indent = len(line) - len(line.lstrip(" "))
            break
    if nl_idx is None:
        raise ValueError("Missing '- Newsletter:' section in mkdocs.yml")

    insert_at = nl_idx + 1
    child_indent = " " * (nl_indent + 4)
    while insert_at < len(lines):
        cur = lines[insert_at]
        if not cur.strip():
            insert_at += 1
            continue
        cur_indent = len(cur) - len(cur.lstrip(" "))
        if cur_indent <= nl_indent:
            break
        child_indent = cur[:cur_indent]
        insert_at += 1

    lines.insert(insert_at, f"{child_indent}- 'Issue #{issue_number:03d}: {safe_title}': {target}")
    return ("\n".join(lines).rstrip() + "\n").replace("\n", newline)


def publish_issue(
    root: Path,
    issue_number: int,
    title: str,
    description: str,
    body_markdown: str,
    pub_date: date,
) -> list[str]:
    issue_rel = Path(f"docs/newsletter/{issue_number:03d}.md")
    index_rel = Path("docs/newsletter/index.md")
    nav_rel = Path("mkdocs.yml")

    issue_text = build_issue_markdown(issue_number, title, description, body_markdown, pub_date)
    index_text = update_archive_index((root / index_rel).read_text(encoding="utf-8"), issue_number, title, pub_date)
    nav_text = update_mkdocs_nav((root / nav_rel).read_text(encoding="utf-8"), issue_number, title)

    changed: list[str] = []
    for rel, content in ((issue_rel, issue_text), (index_rel, index_text), (nav_rel, nav_text)):
        path = root / rel
        if path.exists() and path.read_text(encoding="utf-8") == content:
            continue
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8", newline="\n")
        changed.append(rel.as_posix())
    return changed


def main() -> None:
    parser = argparse.ArgumentParser(description="Publish a Prompt Academy issue locally.")
    parser.add_argument("--issue", type=int, required=True, help="Issue number, e.g. 3")
    parser.add_argument("--title", required=True, help="Issue headline")
    parser.add_argument("--description", required=True, help="Meta description / preview text")
    parser.add_argument("--body-file", type=Path, required=True, help="Path to Markdown body file")
    parser.add_argument("--date", default=date.today().isoformat(), help="Publication date YYYY-MM-DD")
    args = parser.parse_args()

    root = Path(__file__).resolve().parents[1]
    body_md = args.body_file.read_text(encoding="utf-8")
    pub_date = date.fromisoformat(args.date)
    changed = publish_issue(root, args.issue, args.title, args.description, body_md, pub_date)
    print(f"Updated: {changed}")


if __name__ == "__main__":
    main()
