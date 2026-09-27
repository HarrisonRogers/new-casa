import type { LegalPolicy } from './legalPolicy';
import { policyPublication } from './legalPolicy';

export const privacyPolicy: LegalPolicy = {
  title: 'Privacy Policy',
  description:
    'How NewCasa AI handles your account information, room photos and designs.',
  sections: [
    {
      id: 'who-we-are',
      title: 'Who we are',
      paragraphs: [
        'NewCasa AI is operated under NewCasa AI, a sole trader business based in New Zealand, for users in New Zealand and the United States. In this policy, “we”, “us” and “our” refer to the operator trading as NewCasa AI.',
        'This policy covers personal information handled when you use NewCasa AI. A room photograph can reveal personal details about you, your household and your home, even when no person appears in it.',
      ],
    },
    {
      id: 'information-we-collect',
      title: 'Information we collect',
      paragraphs: [
        'Account information: our authentication service supplies an account identifier and, where available, your name, email address and profile image. We also store preferences you provide, such as your country, room budget and how freely you can change your space.',
        'Design information: room photographs, written briefs, style preferences, inspiration images submitted for analysis, saved custom styles, generated room images, summaries, estimates and flythrough videos. We keep generation status and error information to operate and troubleshoot these features.',
        'Technical information: authentication and infrastructure services may process connection, device, browser, security and diagnostic information when delivering the service. Browser storage also remembers preferences and temporary drafts, as explained below.',
        'You choose what to upload. Avoid photographs containing people, personal documents, addresses or other private details that are not needed for a redesign. You can browse the public pages without uploading a room; account and design information is needed to provide the features that use it.',
      ],
    },
    {
      id: 'how-we-use-information',
      title: 'How we use your information',
      paragraphs: [
        'We use account information to sign you in and associate your saved work with your account. We use your photos, brief, region, budget and preferences to assess uploads, generate designs and estimates, interpret inspiration images and create videos you request.',
        'We use saved records to display your work, track generation progress and process deletion requests. Operational information helps us investigate failures, limit abuse and keep the service working. If you contact us, we use the information you provide to respond to your request.',
      ],
    },
    {
      id: 'ai-and-service-providers',
      title: 'AI processing and service providers',
      paragraphs: [
        'NewCasa AI uses Clerk for authentication and Convex for application data and file storage. AI requests are routed through an AI gateway to model providers to perform the analysis, image generation or video generation you request. The relevant images and instructions must be sent to those services to produce a result.',
        'Inspiration-image analysis uses the submitted image to suggest a style. The analysis feature does not save that image in our application database, although a temporary draft can remain in your browser. Saving a custom style saves its description, colours, materials and design instructions. Temporary processing by our app does not mean that a provider keeps no copies or logs.',
        'AI providers may differ between features and requests. Their processing, retention and any model-training use depend on the provider agreements and settings that apply to the service. This draft does not promise zero retention or that every provider excludes training; those arrangements must be confirmed before publication.',
        'We may disclose information where required by law or where lawfully necessary to respond to abuse, protect people or resolve a dispute.',
      ],
    },
    {
      id: 'overseas-processing',
      title: 'Processing outside New Zealand',
      paragraphs: [
        'Hosting, authentication and AI processing may involve service providers outside New Zealand, including in the United States. Serving users in New Zealand does not mean their information is stored only in New Zealand.',
        'Before publication, NewCasa AI must confirm the processing locations and arrangements used to protect information sent overseas. Using this website is not, by itself, an authorisation to waive applicable privacy protections.',
      ],
    },
    {
      id: 'browser-storage',
      title: 'Cookies and browser storage',
      paragraphs: [
        'Authentication uses browser storage and cookies to maintain your sign-in session. The interface also uses local storage for your theme preference, session storage for inspiration-image drafts and a cookie to remember sidebar state where that interface is used.',
        'You can clear or block storage in your browser settings. Doing so may sign you out, reset preferences or remove unsaved drafts. Clearing browser storage does not delete the account, designs or media stored by the service.',
        'The launch cookie and tracking inventory, including any analytics, advertising or response to browser privacy signals, must be confirmed before this draft takes effect.',
      ],
    },
    {
      id: 'retention-and-deletion',
      title: 'Retention and deletion',
      paragraphs: [
        'Saved account information, designs and media are kept to provide your account and design library. Personal information should be retained only for as long as needed for the purposes for which it may lawfully be used, including any necessary legal or security records.',
        'For new room uploads and generated images, we remove descriptive photo metadata such as location, camera details and timestamps before saving the image. We retain information needed to display it correctly, such as orientation and colour profiles. This does not remove private details visible in the photograph, and does not rewrite images already stored.',
        'Deleting a saved design removes its application record and associated verified original image, generated images and saved flythroughs from active application storage. If an older upload cannot be safely matched to your account, contact us to complete its removal. Copies you download or share remain under your control. Provider records, backups and temporary or failed uploads may have separate retention arrangements; deletion from the app is not a promise of immediate removal from every system.',
        `To request account-wide deletion, use “Request account deletion” in your account Settings, or email ${policyPublication.contactEmail} from your sign-in email address with the subject “Delete my NewCasa AI account”. This covers your account, saved designs, original photos, generated images, flythroughs, saved styles and preferences. We may verify your identity before proceeding, and will confirm completion and explain any records that must be retained. Sending the request does not immediately delete your account.`,
      ],
    },
    {
      id: 'your-choices-and-rights',
      title: 'Your choices and rights',
      paragraphs: [
        'You can request access to personal information we hold about you and ask us to correct it. You can also request deletion or raise a concern about how information is handled. We may need to verify your identity before releasing information or changing an account.',
        'Depending on where you live and which laws apply, you may have additional rights concerning access, correction, deletion, portability, certain uses or disclosures, and appeals. We will assess requests under the applicable law and explain any lawful reason we cannot fulfil a request. This policy does not limit your statutory rights.',
        'If a New Zealand privacy concern remains unresolved, you can complain to the Office of the Privacy Commissioner at privacy.org.nz. US users may also contact the relevant privacy or consumer-protection authority in their state.',
      ],
    },
    {
      id: 'children-and-updates',
      title: 'Children and policy updates',
      paragraphs: [
        'The proposed service terms are for adults aged 18 and over. Please do not upload personal information about children. If you believe a child has supplied personal information, contact us so we can investigate and address it.',
        'We will update the date on this page when the policy changes and provide additional notice or request consent where required. A policy update does not automatically authorise unrelated new uses of information already collected.',
      ],
    },
  ],
};
