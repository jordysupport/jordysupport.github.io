"""Tests for the generic Prompt Academy archive publisher."""
from __future__ import annotations

from datetime import date
from pathlib import Path
import tempfile
import unittest

import publish_newsletter as pub


ROOT = Path(__file__).resolve().parents[1]


class GenericNewsletterPublishTests(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        for rel in ("docs/newsletter/index.md", "mkdocs.yml"):
            dst = self.root / rel
            dst.parent.mkdir(parents=True, exist_ok=True)
            dst.write_bytes((ROOT / rel).read_bytes())

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def test_publish_is_idempotent_and_strips_duplicate_h1(self) -> None:
        changed_first = pub.publish_issue(
            self.root,
            issue_number=3,
            title="Stop Context Bloat",
            description="Keep multi-step agents fast.",
            body_markdown="# Stop Context Bloat\n\n## What breaks\n\nReal details here.\n",
            pub_date=date(2026, 12, 14),
        )
        self.assertEqual(
            set(changed_first),
            {"docs/newsletter/003.md", "docs/newsletter/index.md", "mkdocs.yml"},
        )
        issue_text = (self.root / "docs/newsletter/003.md").read_text(encoding="utf-8")
        self.assertEqual(issue_text.count("# Stop Context Bloat"), 1)
        self.assertIn("Issue #003 · December 14, 2026", issue_text)

        changed_second = pub.publish_issue(
            self.root,
            issue_number=3,
            title="Stop Context Bloat",
            description="Keep multi-step agents fast.",
            body_markdown="# Stop Context Bloat\n\n## What breaks\n\nReal details here.\n",
            pub_date=date(2026, 12, 14),
        )
        self.assertEqual(changed_second, [])

    def test_rejects_em_dash(self) -> None:
        with self.assertRaisesRegex(ValueError, "Em dash"):
            pub.publish_issue(
                self.root,
                issue_number=3,
                title="Bad \u2014 Title",
                description="Desc",
                body_markdown="Body",
                pub_date=date(2026, 12, 14),
            )


if __name__ == "__main__":
    unittest.main()
