import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

const Privacy = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO
        title="Privacy Policy — HeyGetOnMyLevel"
        description="HeyGetOnMyLevel has no accounts and does not ask you to send it your name or email. See what is kept, what goes to an AI service, and how to ask for deletion."
        path="/privacy"
        alternates={{ en: "/privacy", es: "/es/privacidad" }}
      />
      {/* Header */}
      <header className="sticky top-0 bg-background/80 backdrop-blur-sm border-b border-border z-10">
        <div className="container max-w-4xl py-4 flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl hover:bg-muted transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          <h1 className="text-xl font-display font-bold">Privacy Policy</h1>
        </div>
      </header>

      <main id="main-content" className="container max-w-4xl py-8 px-6 flex-1">
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <p className="text-muted-foreground text-sm mb-8">
            Last updated: December 25, 2026
          </p>

          <section className="card-elevated mb-6">
            <h2 className="text-lg font-semibold text-foreground mb-3">Our Commitment to Privacy</h2>
            <p className="text-muted-foreground">
              HeyGetOnMyLevel is designed with privacy at its core. We believe in providing a valuable 
              educational tool without requiring personal information. This policy explains what minimal 
              data we handle and how we protect your privacy.
            </p>
          </section>

          <section className="card-elevated mb-6">
            <h2 className="text-lg font-semibold text-foreground mb-3">What We Collect</h2>
            <p className="text-muted-foreground mb-4">
              We collect only what's necessary for the app to function:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li><strong>Session ID:</strong> A random number for a practice session, with no name attached</li>
              <li><strong>Reading level:</strong> The grade level you choose to practice, or that the level check picks</li>
              <li><strong>Practice answers:</strong> The answers you pick during reading practice, and whether they were right</li>
              <li><strong>AI tutor questions:</strong> What you type to the AI tutor is sent to an AI service to answer it, with the passage and question you are on</li>
              <li><strong>Microphone:</strong> If you choose to read out loud in the level check, your browser turns your voice into text, and some browsers send the sound to their own speech service to do it. We do not receive or keep the sound or that text</li>
              <li><strong>Traffic counts and limits:</strong> We count AI requests by country, region and city. To stop misuse, we also keep a count of requests from your internet (IP) address for a few days</li>
              <li><strong>Writing help (13 and older only, and only if you press Send):</strong> The short piece you wrote and its task go to our server with your age group, grade and language, and your code if you saved one. Our server sends the piece and the task to Cloudflare, which runs the AI model. We do not save or log your writing. Cloudflare says it does not train AI on it and does not keep it after it has answered, unless the law requires it. We keep counts, with no writing in them, to hold the daily limits, and a daily total of what the AI has cost</li>
              <li><strong>Saved levels (only if you choose to save one):</strong> A made-up name the app picks, your age group (under 13, 13 to 17, or 18 or older), the level for each skill with the date you reached it, practice marks (finished pieces, passed Level Checks, "time for a refresh" and the days of up to two Level Checks that went badly), the dates it was made and last used, and a scrambled form of your return code. No real name, answers or writing</li>
              <li><strong>Group pages (only if a leader makes one):</strong> The made-up names and levels of the learners in the group, the dates the group was made and last used, the date the leader confirmed they are an adult who leads it, and, where learners under 13 join, the date the leader confirmed a parent's permission or a school's authorization</li>
            </ul>
          </section>

          <section className="card-elevated mb-6">
            <h2 className="text-lg font-semibold text-foreground mb-3">What We Don't Collect</h2>
            <p className="text-muted-foreground mb-4">
              We do not ask you to send us any of these:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>Names, email addresses, or contact information</li>
              <li>Your birthdate, or demographic information. The Levels pages ask which age group you are in, and it is kept only if you save a level</li>
              <li>Your exact location, or an IP address to track you with</li>
              <li>Device identifiers or fingerprints</li>
              <li>Browsing history or behavior across other sites</li>
              <li>Any information that could identify you personally</li>
            </ul>
            <p className="text-muted-foreground mt-4 font-medium">
              The AI tutor asks what to call you. That first name is saved in your browser, and the app does not send
              it to us. Please do not type personal details to the AI tutor or into the feedback form.
            </p>
            <p className="text-muted-foreground mt-4 font-medium">
              We do not sell or rent any information. We send it to other companies only to run the site.
            </p>
          </section>

          <section className="card-elevated mb-6">
            <h2 className="text-lg font-semibold text-foreground mb-3">How Long We Keep Data</h2>
            <p className="text-muted-foreground mb-4">
              The reading practice app keeps a practice session on our server under a random ID, with no name attached.
              When you start a new session from the summary screen, or close the page, the app tries to delete it.
            </p>
            <p className="text-muted-foreground mb-4">
              If that request does not get through (for example, the connection drops, or a phone closes the page before
              it can send it), a daily clean-up on our server deletes the session later: it removes practice sessions that
              started more than 7 days ago and have had nothing added for 7 days.
            </p>
            <p className="text-muted-foreground mb-4">
              The Levels pages do not keep your answers or your writing. A level is saved only if you choose to save it.
              It stays until you press Delete my code, until a group leader removes a learner who was saved by joining
              their group or deletes that group, or until it has not been opened or saved for 12 months, when it is
              deleted automatically.
            </p>
            <p className="text-muted-foreground mb-4">
              A leader who deletes a group also deletes the learners who were saved by joining it. A learner who had a
              code before joining keeps it. Deleted entries may stay in our database host's backups until those backups
              are replaced. To stop people guessing codes, we keep short counts for a few days under your internet (IP)
              address and under a scrambled form of the code.
            </p>
            <p className="text-muted-foreground">
              To ask about a deletion, write to{' '}
              <a href="mailto:privacy@time-2-read.com" className="text-primary hover:underline">privacy@time-2-read.com</a>.
            </p>
          </section>

          <section className="card-elevated mb-6">
            <h2 className="text-lg font-semibold text-foreground mb-3">Third-Party Services</h2>
            <p className="text-muted-foreground mb-4">
              We use the following services to provide our functionality:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li><strong>AI Content and Tutor:</strong> Reading passages and questions are made with AI. When you ask the
                  AI tutor something, your question is sent to an AI service to answer it, with the passage you are reading.
                  The app does not add your name. Please do not type personal details to the tutor.</li>
              <li><strong>Writing help on the Levels pages:</strong> An AI model run by Cloudflare reads the short piece a learner 13 or older chooses to send, first for signs of danger and then to coach. It can be wrong. No person reads it. It gives no grade and does not rewrite. Learners under 13 do not get it.</li>
              <li><strong>Feedback Delivery:</strong> If you submit feedback, it's sent via email. 
                  We don't store feedback submissions in any database.</li>
            </ul>
          </section>

          <section className="card-elevated mb-6">
            <h2 className="text-lg font-semibold text-foreground mb-3">Cookies and Browser Storage</h2>
            <p className="text-muted-foreground mb-4">
              The only cookie in the app's code is a <strong>sidebar preference cookie</strong>, which remembers whether a
              sidebar is collapsed. It does not track you. No consent banner is required for this type of cookie under
              privacy regulations.
            </p>
            <p className="text-muted-foreground mb-4">
              Your browser also keeps a few things in its own storage:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>The language you chose</li>
              <li>The ID of your current reading session</li>
              <li>Your return code and made-up name on the Levels pages, only if you turn on Remember me on this device</li>
              <li>The first name you give the AI tutor, if you give one, and a note that you have seen its welcome</li>
            </ul>
            <p className="text-muted-foreground mt-4">
              The app does not send that name to us. The tutor can read its messages out loud, your name included, with
              your browser's voice, and some browser voices work over the internet. Pressing Replay tutorial in the tutor,
              or clearing this site's data in your browser, removes the name. On the Levels pages, Not me. Clear this device
              removes a remembered code; so does clearing this site's data.
            </p>
          </section>

          <section className="card-elevated mb-6">
            <h2 className="text-lg font-semibold text-foreground mb-3">Site Analytics</h2>
            <p className="text-muted-foreground">
              We count page views with <strong>Cloudflare Web Analytics</strong>, which sets no cookies, does not
              fingerprint your device, and does not track you across other sites. It reports only aggregate
              totals such as how many times a page was visited.
            </p>
          </section>

          <section className="card-elevated mb-6">
            <h2 className="text-lg font-semibold text-foreground mb-3">Children's Privacy</h2>
            <p className="text-muted-foreground">
              HeyGetOnMyLevel is open to users of all ages, including children. We do not ask anyone to send us a name, contact details or a birthday. A child can save a level: what is kept
              is listed under What We Collect, and none of it says who they are. A parent or guardian can delete it with
              its code (Use your code, then Delete my code) or write to us. Before learners under 13 can join a group,
              the leader confirms they have a parent's permission or a school's authorization. We encourage parents and guardians to supervise their
              children's online activities, and we ask users of all ages not to type personal details to the AI tutor
              or into the feedback form.
              Writing help with AI is not offered to learners under 13.
            </p>
          </section>

          <section className="card-elevated mb-6">
            <h2 className="text-lg font-semibold text-foreground mb-3">Your Rights</h2>
            <p className="text-muted-foreground">
              We do not ask you to send us your name or contact details, and sessions carry no name. You can still write to us to ask
              about your data or to have it deleted. Because a session has no name on it, we may not be able to tell which
              one is yours. A saved level can be deleted with its code. If the code is lost we cannot tell which saved
              level is yours, though a group leader can give a learner in their group a new code. You can always:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 mt-4">
              <li>Close the page at any time. The app then tries to delete your session (see How Long We Keep Data)</li>
              <li>Use the app without giving us your name or contact details</li>
              <li>Contact us with any privacy questions or concerns</li>
            </ul>
            <p className="text-muted-foreground mt-4 text-sm">
              <strong>For all jurisdictions</strong> (EU/GDPR, California/CCPA, Virginia/VCDPA, Colorado/CPA,
              Brazil/LGPD, Canada/PIPEDA, and others): wherever you live, you can write to us to ask what we hold, to
              correct it or to delete it. We do not sell or rent any information.
            </p>
          </section>

          <section className="card-elevated mb-6">
            <h2 className="text-lg font-semibold text-foreground mb-3">Changes to This Policy</h2>
            <p className="text-muted-foreground">
              If we make significant changes to how we handle data, we'll update this policy and the "Last updated" 
              date above. We encourage you to review this policy periodically.
            </p>
          </section>

          <section className="card-elevated">
            <h2 className="text-lg font-semibold text-foreground mb-3">Contact Us</h2>
            <p className="text-muted-foreground">
              If you have questions about this privacy policy or our practices, email us at{' '}
              <a href="mailto:privacy@time-2-read.com" className="text-primary hover:underline">
                privacy@time-2-read.com
              </a>
              . Please do not include personal information in your message.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Privacy;
