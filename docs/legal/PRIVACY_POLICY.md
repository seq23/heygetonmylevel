# Privacy Policy

**Effective Date:** January 2026  
**Last Updated:** December 25, 2026  
**Version:** 1.5

---

## Overview

This Privacy Policy describes how HeyGetOnMyLevel ("we," "us," or "our") handles information when you use our reading practice application (the "Service").

**Operator:** HeyGetOnMyLevel (operated by Time-2-Read)  
**Contact:** privacy@time-2-read.com

---

## Our Commitment to Privacy

HeyGetOnMyLevel is designed with privacy at its core. We believe in providing a valuable educational tool without requiring personal information. This policy explains what minimal data we handle and how we protect your privacy.

---

## What We Collect

We collect only what's necessary for the app to function:

- **Session ID:** A random identifier (UUID) for a practice session, with no name attached.

- **Reading Level Selection:** The grade level you choose to practice (e.g., Grade 3, Grade 5).

- **Practice Responses:** The answers you pick during reading practice, and whether they were right.

- **AI Tutor Questions:** What you type to the AI tutor is sent to an AI service to answer it, with the passage and question you are on.

- **Assessment Results:** If you take an optional reading assessment, the results are used only to suggest an appropriate reading level and are stored with the practice session.

- **Anonymous Geographic Data:** When you use AI-powered features (reading passages, assessments, tutoring), we record the country, region, and city derived from CDN infrastructure headers (Cloudflare). This data is aggregated as daily counts (e.g., "10 requests from US, California, Los Angeles on April 10"). To stop misuse, the server also keeps a count of requests under your IP address for a few days. This data is used solely for operator traffic monitoring and cost management.

- **Aggregated Usage Counts:** We track daily counts of AI feature usage by type (e.g., "15 passage requests, 8 tutor requests on April 10"). No individual session or user is identifiable from this data.

- **Writing help (13 and older only, and only if you press Send):** The short piece you wrote and its task go to our server with your age group, grade and language, and your code if you saved one. Our server sends the piece and the task to Cloudflare (Workers AI), which runs the model. It reads for signs of danger first and then coaches: no grade, no rewriting. We do not save or log your writing. Cloudflare says it does not train AI on it and does not keep it after it has answered, unless the law requires it. We keep counts, with no writing in them, to hold the daily limits, and a daily total of what the AI has cost. Learners under 13 do not get writing help.
- **Saved levels (only if you choose to save one):** A made-up name the app picks, your age group (under 13, 13 to 17, or 18 or older), the level for each skill with the date you reached it, practice marks (finished pieces, passed Level Checks, "time for a refresh" and the days of up to two Level Checks that went badly), the dates it was made and last used, and a scrambled (one-way hashed) form of your return code. No real name, answers or writing.

- **Group pages (only if a leader makes one):** The made-up names and levels of the learners in the group, the dates the group was made and last used, the date the leader confirmed they are an adult who leads it, and, where learners under 13 join, the date the leader confirmed a parent's permission or a school's authorization.

- **Misuse counts:** To stop people guessing codes, short counts kept for a few days under your internet (IP) address and under a scrambled form of the code.

---

## What We Don't Collect

We do not ask you to send us any of these:

- Names, email addresses, or contact information
- Birthdate or demographic information. The Levels pages ask which age group you are in; it is kept only if you save a level
- Your exact location, or an IP address to track you with (note: anonymous country/region/city from CDN headers is collected in aggregate only — see "What We Collect")
- Device identifiers or fingerprints
- Browsing history or behavior across other sites
- Any information that could identify you personally
- Voice recordings (read-aloud practice uses your browser's speech recognition; we do not receive or keep the sound)

The AI tutor asks what to call you. That first name is saved in your browser, and the app does not send it to us.

**We do not sell or rent any information.** We send it to other companies only to run the site.

---

## How Long We Keep Data

The reading practice app keeps a practice session on our server under a random ID, with no name attached. When you start a new session from the summary screen, or close the page, the app tries to delete it.

If that request does not get through (for example, the connection drops, or a phone closes the page before it can send it), a daily clean-up on our server deletes the session later: it removes practice sessions that started more than 7 days ago and have had nothing added for 7 days.

The Levels pages do not keep your answers or your writing. A level is saved only if you choose to save it. It stays until you press Delete my code, until a group leader removes a learner who was saved by joining their group or deletes that group, or until it has not been opened or saved for 12 months, when it is deleted automatically. A leader who deletes a group also deletes the learners who were saved by joining it; a learner who had a code before joining keeps it. Deleted entries may stay in our database host's backups until those backups are replaced.

To ask about a deletion, write to privacy@time-2-read.com.

---

## Third-Party Services

We use the following services to provide our functionality:

### AI Content Generation

Reading passages and comprehension questions are made with artificial intelligence. When you ask the AI tutor something, your question is sent to an AI service to answer it, with the passage you are reading. The app does not add your name. Please do not type personal details to the tutor.

### Writing help

Cloudflare Workers AI reads the short piece a learner 13 or older chooses to send. It can be wrong. No person reads it.

### Feedback Delivery

If you choose to submit feedback through our feedback form, your message is sent via email to our team. Important notes:
- We do not store feedback submissions in any database
- We display a warning asking you not to include personal information
- Feedback is limited to 500 characters

### Hosting

The application is hosted on Lovable Cloud, which provides secure infrastructure for the Service.

---

## Cookies and Browser Storage

The only cookie in the app's code is a **sidebar preference cookie**, which remembers whether a sidebar is collapsed. It does not track you.

Your browser also keeps a few things in its own storage: the language you chose, the ID of your current reading session, and the first name you give the AI tutor, if you give one, with a note that you have seen its welcome. On the Levels pages your return code and made-up name are kept in the browser only if you turn on Remember me on this device. The app does not send that name to us. The tutor can read its messages out loud, your name included, with your browser's voice, and some browser voices work over the internet. Pressing Replay tutorial in the tutor, or clearing this site's data in your browser, removes the name.

---

## Children's Privacy

HeyGetOnMyLevel is open to users of all ages, including children. Our privacy practices are designed with young users in mind:

### What We Ask of Children

We do not ask children or anyone else to send us a name, contact details or a birthday. A child can save a level: what is kept is listed under What We Collect, and none of it says who they are. A parent or guardian can delete it with its code or write to us. Before learners under 13 can join a group, the leader confirms they have a parent's permission or a school's authorization.

### Our Child-Safe Practices

- No registration or account creation required
- We do not ask anyone to send us their name, age, or contact information
- No chat or messages between users. A group leader can see the made-up names and levels of the learners in their group
- No advertisements or third-party tracking
- AI-generated content is designed to be age-appropriate

### Guidance for Parents

We encourage parents and guardians to:
- Supervise their children's online activities
- Remind children not to type personal details to the AI tutor or into the feedback form
- Use the application together with their children for a shared learning experience

---

## Your Rights

We do not ask you to send us your name or contact details, and sessions carry no name. Wherever you live (EU/GDPR, California/CCPA, Virginia/VCDPA, Colorado/CPA, Brazil/LGPD, Canada/PIPEDA, and others), you can write to privacy@time-2-read.com to ask what we hold, to correct it or to delete it. Because a session has no name on it, we may not be able to tell which one is yours. We do not sell or rent any information.

---

## Data Security

We implement appropriate technical measures to protect the data we do handle:

- All data transmitted using HTTPS encryption
- Database access controlled through Row Level Security
- No sensitive personal data stored to protect
- Regular security reviews of our practices

---

## International Data Transfers

The Service is hosted on cloud infrastructure that may process data in various locations.

---

## Changes to This Policy

If we make significant changes to how we handle data, we'll update this policy and the "Last Updated" date above. We encourage you to review this policy periodically.

For material changes, we may also provide notice through the application interface.

---

## Contact Us

If you have questions about this privacy policy or our practices, please email us at **privacy@time-2-read.com**.

**Important:** Please do not include personal information in your message.

---

## Document History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | January 2026 | Initial policy |
| 1.2 | December 23, 2026 | Says what the code does about deletion, the AI tutor and browser storage |
| 1.3 | December 24, 2026 | Saved levels, return codes and group pages: what is kept, for how long and how to delete it |
| 1.4 | December 24, 2026 | AI writing help for learners 13 and older, on Cloudflare Workers AI |
| 1.5 | December 25, 2026 | A daily clean-up now deletes practice sessions whose delete request did not get through |
