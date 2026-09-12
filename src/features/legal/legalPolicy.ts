export type LegalPolicy = {
  title: string;
  description: string;
  sections: {
    id: string;
    title: string;
    paragraphs: string[];
  }[];
};

// Keep these as drafts until the publication questions in docs/legalReview.md
// are resolved. A missing contact must never become a made-up email address.
export const policyPublication = {
  updatedAt: '2026-09-12',
  updatedLabel: '12 September 2026',
  contactEmail: null as string | null,
};
