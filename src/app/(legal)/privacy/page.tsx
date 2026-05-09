export const metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: 2026-05-09</p>

      <p className="mt-6">
        This policy describes how Clinchflow Launchpad collects, uses, and protects information.
      </p>

      <h2 className="mt-8 text-xl font-semibold">1. What we collect</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        <li>Account information you provide (name, email, password hash via Supabase Auth).</li>
        <li>
          Workspace data you upload: apps, contacts, campaign content, onboarding flows, and the
          messages we send on your behalf.
        </li>
        <li>
          Email engagement events forwarded by Resend (delivered / opened / clicked / bounced /
          complained) so you can see message status in the dashboard.
        </li>
        <li>Standard request logs (IP, user agent) for security and abuse prevention.</li>
      </ul>

      <h2 className="mt-6 text-xl font-semibold">2. How we use it</h2>
      <p className="mt-2">
        We process workspace data only to deliver the Service: storing your records, sending the
        emails you compose, and reporting their status back to you. We do not sell your data.
      </p>

      <h2 className="mt-6 text-xl font-semibold">3. Sub-processors</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        <li>Supabase — auth, database, file storage.</li>
        <li>Resend — outbound email delivery and event webhooks.</li>
        <li>Vercel — application hosting (if applicable).</li>
      </ul>

      <h2 className="mt-6 text-xl font-semibold">4. Data subject rights</h2>
      <p className="mt-2">
        You can export or delete workspace data at any time. For personal data of your contacts
        (e.g. GDPR / CCPA requests), email <code>privacy@clinchflow.example</code> and we will
        action requests within 30 days.
      </p>

      <h2 className="mt-6 text-xl font-semibold">5. Security</h2>
      <p className="mt-2">
        Data is encrypted in transit. Access to workspace rows is enforced by Postgres row-level
        security so members can only read data from their own workspace.
      </p>

      <h2 className="mt-6 text-xl font-semibold">6. Contact</h2>
      <p className="mt-2">
        Questions about this policy can be sent to <code>privacy@clinchflow.example</code>.
      </p>

      <p className="mt-10 text-sm text-muted-foreground">
        This page is a starting template. Replace it with a policy reviewed by your counsel before
        going live.
      </p>
    </>
  );
}
