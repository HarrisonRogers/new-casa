import { policyPublication } from '@/features/legal/legalPolicy';

const deletionRequestUrl = `mailto:${policyPublication.contactEmail}?subject=${encodeURIComponent('Delete my NewCasa AI account')}&body=${encodeURIComponent('Please delete my NewCasa AI account and its associated data.\n\nMy account email address is: ')}`;

export function AccountDeletionSettings() {
  return (
    <section
      className="border-t border-border p-6 sm:p-8"
      aria-labelledby="account-deletion-heading"
    >
      <h2
        id="account-deletion-heading"
        className="font-heading text-xl font-semibold tracking-tight text-foreground"
      >
        Delete your account
      </h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        To request deletion of your account, saved designs, original photos,
        generated images, flythroughs and saved preferences, email us from the
        address you use to sign in. Include “Delete my NewCasa AI account” in
        the subject. We may need to verify your identity before proceeding.
      </p>
      <a
        href={deletionRequestUrl}
        className="mt-4 inline-block rounded-sm text-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        Request account deletion
      </a>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        You can also email {policyPublication.contactEmail} directly. Sending a
        request does not delete anything immediately. We will confirm when it is
        complete and explain any records that must be retained. Copies you
        downloaded or shared are outside your account.
      </p>
    </section>
  );
}
