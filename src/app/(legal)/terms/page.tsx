export const metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Terms of Service</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: 2026-05-09</p>

      <p className="mt-6">
        These Terms of Service (the &quot;Terms&quot;) govern your access to and use of Clinchflow
        Launchpad (the &quot;Service&quot;). By creating an account or otherwise using the Service,
        you agree to these Terms.
      </p>

      <h2 className="mt-8 text-xl font-semibold">1. Accounts</h2>
      <p className="mt-2">
        You are responsible for safeguarding the credentials used to access your workspace and for
        any activity that occurs under your account. Notify us immediately of any unauthorised use.
      </p>

      <h2 className="mt-6 text-xl font-semibold">2. Acceptable use</h2>
      <p className="mt-2">
        You may not use the Service to send unlawful, deceptive, or unsolicited bulk messages, or in
        any way that violates anti-spam laws (including CAN-SPAM, GDPR, and CASL). You are solely
        responsible for the content of messages you send and the contacts you import.
      </p>

      <h2 className="mt-6 text-xl font-semibold">3. Customer data</h2>
      <p className="mt-2">
        You retain all rights to data you upload (contacts, campaigns, onboarding content). You
        grant us a limited licence to process that data solely to provide the Service.
      </p>

      <h2 className="mt-6 text-xl font-semibold">4. Termination</h2>
      <p className="mt-2">
        You may stop using the Service at any time. We may suspend or terminate accounts that
        violate these Terms or applicable law.
      </p>

      <h2 className="mt-6 text-xl font-semibold">5. Disclaimers</h2>
      <p className="mt-2">
        The Service is provided &quot;as is&quot; without warranty of any kind. We do not guarantee
        message delivery, deliverability rates, or specific business outcomes.
      </p>

      <h2 className="mt-6 text-xl font-semibold">6. Contact</h2>
      <p className="mt-2">
        Questions about these Terms can be sent to <code>support@clinchflow.example</code>.
      </p>

      <p className="mt-10 text-sm text-muted-foreground">
        This page is a starting template. Replace it with terms reviewed by your counsel before
        going live.
      </p>
    </>
  );
}
