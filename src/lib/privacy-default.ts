// Starting text for the Privacy Policy page. It is shown until the owner saves their own
// version from the admin dashboard (Website Settings > Privacy Policy), after which the
// saved version in the database is used instead.
//
// Writing format used by the page and the editor:
//   - a blank line starts a new paragraph
//   - a line starting with "## " is a sub-heading
//   - lines starting with "- " make a bullet list
//   - {{name}} and {{email}} are replaced with the site name and contact email

export const PRIVACY_DEFAULT_HEADING = 'Privacy Policy';
export const PRIVACY_DEFAULT_EYEBROW = 'Last updated: December 2026';

export const PRIVACY_DEFAULT_BODY = `This policy explains how {{name}} ("we", "us") handles information when you visit this website. We respect your privacy and collect as little information as we can.

## Information we collect

We do not ask you to create an account, and we do not run a mailing list or take payments on this website. The only information we may receive is what you choose to send us:

- Your name, email address and message, if you use the contact form and send us an email.
- Technical information, such as your browser type and approximate location, that is handled automatically by our hosting and database providers when the website loads.

## The contact form

The contact form opens an email in your own email app, addressed to us. Nothing you type is stored on this website. We only receive your message if you send that email. We use what you send only to reply to you.

## Cookies and saved settings

This website does not use advertising or tracking cookies. Your browser may save a small setting so that the website remembers whether you chose the light or dark appearance. This setting stays on your device.

## Third-party services

We rely on trusted services to run this website:

- Supabase, which stores the website content and photographs.
- Google Fonts, which supplies the typeface used on this website.
- YouTube or Vimeo, if an outreach video is embedded. These services may set their own cookies when you play a video.
- Social media platforms, if you follow the links in our footer. Their own privacy policies apply once you leave this website.

## Photographs and stories

The photographs and stories on this website come from our outreach and care work. We aim to share them with the consent of the people involved, and with extra care for children. If you appear on this website and want something changed or removed, contact us and we will act on your request.

## How we protect and keep information

We keep any messages you send us only for as long as we need to reply and to keep a record of our work. We do not sell your information, and we do not share it with anyone else unless the law requires it.

## Your rights

Under the Nigeria Data Protection Act 2023 you may ask us what information we hold about you, ask us to correct it, or ask us to delete it. To do so, contact us using the details below.

## Changes to this policy

We may update this policy from time to time. The date at the top of this page shows when it was last changed.

## Contact us

If you have any question about this policy, email us at {{email}}.`;
