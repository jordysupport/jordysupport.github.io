---
title: "Sort inquiries: Free AI Playbook"
description: >-
  A free AI playbook that turns customer messages into a prioritized review queue with next checks and missing details flagged.
software_schema:
  name: Sort Inquiries Playbook
  operating_system: Windows, macOS, Linux
  category: UtilitiesApplication
  version: "1.0"
  download_url: https://jordysupport.com/downloads/sort-inquiries-skill.zip
---

<div class="playbook-hero" markdown>

<span class="kicker">Free playbook · Sort Inquiries</span>

# Sort customer requests

Use this when messages arrive from email, contact forms, or social DMs and your team needs a clear order for replies. The playbook removes private details, groups requests by urgency, and flags what staff should check before responding.

</div>

<div class="playbook-meta">
  <div><strong>You bring</strong><span>Labeled messages and current day and time</span></div>
  <div><strong>You get</strong><span>A prioritized queue and next checks</span></div>
  <div><strong>You review</strong><span>Order records and availability before replying</span></div>
</div>

[See an example](./sort-inquiries-example.md) before you start.

## Option 1: Save the playbook { #option-1-install-it-once-recommended }

Use this option with an agent that can read and write files. Saving the instructions makes them easier to reuse; your agent still needs to read them when you start a new chat.

[Download the playbook](../downloads/sort-inquiries-skill.zip){ .md-button .md-button--primary }

<p class="small-note">Version 1.0 · December 13, 2026 · Initial release with message redaction, priority grouping, and staff verification checks.</p>

Extract the ZIP and read both files before asking an agent to use them. These are plain-text instructions, not an app or an automatic installer.

??? note "What's inside this zip (read before handing it to your AI)"
    - `sort-inquiries-skill/INSTALL.md`: setup instructions, reproduced below.
    - `sort-inquiries-skill/SKILL.md`: the questions, sorting rules, redaction steps, and review checks.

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
       `<chosen folder>/Skills/sort-inquiries/SKILL.md`
       Ask before creating folders or copying the file. If that file
       already exists, show the difference and ask before replacing it.
       Leave every other file alone.

    4. Copy this folder's `SKILL.md` unchanged. Read the saved file back
       to confirm the copy, then report its full path.

    5. Explain how to use it:
       "Read Skills/sort-inquiries/SKILL.md and start it."
       Within a conversation where the file has already been read, the
       shorter phrase is: "Start my inquiry sorting playbook."
       A new conversation may need the full path again.

    6. Offer to start the playbook. Wait for the person's answer.

    Stay inside the agreed folders. These files contain instructions,
    not a guarantee that an AI will follow them. Do not send, publish,
    or upload anything during installation.
    ```

Attach the ZIP or give its exact path, then send:

```text title="Copy this message"
I have reviewed the attached sort-inquiries-skill.zip.
Read INSTALL.md and SKILL.md. Help me install the playbook in
a folder I choose, following INSTALL.md. Show the destination
and ask before creating or overwriting files.
```

To use the saved copy in a new conversation:

```text title="Start from the saved file"
Read Skills/sort-inquiries/SKILL.md in my notes folder and start it.
```

If the agent has already read the file in this conversation, you can say **"Start my inquiry sorting playbook"**.

It asks for the current day and time, your priority order, and the redacted messages labeled with letters. It then sorts them into a review queue without inventing prices, stock, or pickup times.

## Option 2: Use a chat prompt { #option-2-quick-copy-paste-any-ai-chat }

This needs no installation. Paste the prompt, then provide your labeled messages when asked. Remove customer names, phone numbers, addresses, and payment details first.

```text title="Copy this prompt"
Sort these messages for staff review. Put changes to existing orders
first, then new requests with deadlines, then general questions.
Keep the message letters.

For each item state what the customer wants and one thing staff
should check next. Flag any missing detail or relative date such
as today or tomorrow using the day and time I provide. Do not reply,
change records, quote prices, or promise availability.

[Paste the current day, time, and labeled messages here]
```

## Before you trust it { #before-you-trust-it }

- [ ] Find every message letter in the sorted queue so nothing was dropped.
- [ ] Check order references, capacity, and inventory in your real system before replying.
- [ ] Confirm relative dates like "today" or "tomorrow" against the day the message arrived.
- [ ] Verify that no reply was drafted with an unconfirmed price or pickup promise.

## You're done when

Staff have an ordered list of requests to verify and every missing detail is clearly marked before anyone writes back.

**Related:** [Meeting follow-up](meeting-follow-up.md) for turning confirmed conversations into assigned tasks.

[Choose another playbook](index.md){ .md-button }
