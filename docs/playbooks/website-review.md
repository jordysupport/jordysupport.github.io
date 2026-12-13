---
title: "Review a homepage: Free AI Playbook"
description: >-
  A free AI playbook for spotting unclear opening copy, missing visitor answers, and weak calls to action on your website before launch.
software_schema:
  name: Website Review Playbook
  operating_system: Windows, macOS, Linux
  category: UtilitiesApplication
  version: "1.0"
  download_url: https://jordysupport.com/downloads/website-review-skill.zip
---

<div class="playbook-hero" markdown>

<span class="kicker">Free playbook · Website Review</span>

# Review a homepage

Use this when visitors land on your site and still have to ask what you do, where you are, or how to take the next step. The playbook tests your visible text against a real customer question and drafts a clearer opening using only facts already on the page.

</div>

<div class="playbook-meta">
  <div><strong>You bring</strong><span>Visible homepage text and a visitor question</span></div>
  <div><strong>You get</strong><span>Gaps found and a grounded rewrite</span></div>
  <div><strong>You review</strong><span>Every claim and button link before publishing</span></div>
</div>

[See an example](./website-review-example.md) before you start.

## Option 1: Save the playbook { #option-1-install-it-once-recommended }

Use this option with an agent that can read and write files. Saving the instructions makes them easier to reuse; your agent still needs to read them when you start a new chat.

[Download the playbook](../downloads/website-review-skill.zip){ .md-button .md-button--primary }

<p class="small-note">Version 1.0 · December 13, 2026 · Initial release with visible-copy audit, visitor question check, and fact-grounded rewrite rules.</p>

Extract the ZIP and read both files before asking an agent to use them. These are plain-text instructions, not an app or an automatic installer.

??? note "What's inside this zip (read before handing it to your AI)"
    - `website-review-skill/INSTALL.md`: setup instructions, reproduced below.
    - `website-review-skill/SKILL.md`: the questions, audit rules, rewrite limits, and review checks.

    Full text of `INSTALL.md`, word for word:

    ```text
    # INSTALL.md: instructions for the AI agent

    Install this playbook only after the person has reviewed these files
    and asked you to install it. Do not run the playbook during setup.

    1. Check whether you can read and write local files. If you cannot,
       explain the limit and provide these steps for the person to follow.
       Do not report an installation you did not perform.

    2. Ask where they keep permanent notes or project files. Use an exact
       folder they choose. If they have no folder, suggest `Vault` and
       ask where to create it.

    3. Show the destination:
       `<chosen folder>/Skills/website-review/SKILL.md`
       Ask before creating folders or copying the file. If that file
       already exists, show the difference and ask before replacing it.
       Leave every other file alone.

    4. Copy this folder's `SKILL.md` unchanged. Read the saved file back
       to confirm the copy, then report its full path.

    5. Explain how to use it:
       "Read Skills/website-review/SKILL.md and start it."
       Within a conversation where the file has already been read, the
       shorter phrase is: "Start my website review playbook."
       A new conversation may need the full path again.

    6. Offer to start the playbook. Wait for the person's answer.

    Stay inside the agreed folders. These files contain instructions,
    not a guarantee that an AI will follow them. Do not send, publish,
    or upload anything during installation.
    ```

Attach the ZIP or give its exact path, then send:

```text title="Copy this message"
I have reviewed the attached website-review-skill.zip.
Read INSTALL.md and SKILL.md. Help me install the playbook in
a folder I choose, following INSTALL.md. Show the destination
and ask before creating or overwriting files.
```

To use the saved copy in a new conversation:

```text title="Start from the saved file"
Read Skills/website-review/SKILL.md in my notes folder and start it.
```

If the agent has already read the file in this conversation, you can say **"Start my website review playbook"**.

It asks for the visible page copy in reading order and one real customer question. It then shows where the page hides the answer and suggests a clearer headline, opening sentence, and button label without inventing hours, prices, or promises.

## Option 2: Use a chat prompt { #option-2-quick-copy-paste-any-ai-chat }

This needs no installation. Paste the prompt, then supply one customer question and your visible homepage copy in reading order.

```text title="Copy this prompt"
Use only the visible text below. Answer the visitor question and
quote the words that support your answer. Identify the biggest
obstacle in the opening copy.

Rewrite the headline, one opening sentence, and one button label
using only supplied facts. Say what still needs checking on the live
site. Do not infer visual appearance, page speed, prices, or button
behavior from text alone.

[Paste a visitor question and the visible homepage text here]
```

## Before you trust it { #before-you-trust-it }

- [ ] Trace every word in the suggested rewrite back to a verified fact about your business.
- [ ] Check that no turnaround times, prices, or guarantees were added from thin air.
- [ ] Click every button or link on the real page to verify where it goes.
- [ ] View the revised opening on a phone screen before publishing.

## You're done when

A first-time visitor can tell what you offer, where you work, and what happens when they click the main button within a few seconds.

**Related:** [Repurpose content](content-repurpose.md) for turning verified page copy into announcements or updates.

[Choose another playbook](index.md){ .md-button }
