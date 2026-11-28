# Ridgefield Academy website

A lightweight, responsive static website following the supplied School Website Development SOP. It uses HTML, CSS and a small amount of JavaScript, with no build step. Bootstrap 5.3.3 provides the CSS utilities and components, alongside the custom site styles.

## Preview

Open `index.html` in a browser, or serve this directory with any static file server. All links use relative paths so the site can be hosted on a static service.

## Pages included

- Home
- About: Our Story and Welcome Message
- Academics: Creche & Nursery, Kindergarten, Lower Primary, Upper Primary, Junior High School
- Admissions
- Contact

## Before publishing

1. Add the approved school crest as `assets/images/ridgefield-logo.png`.
2. Confirm and update the school address, phone, email, office hours, location map, age ranges, year groups, curriculum details, fees and application requirements.
3. Replace illustrative stock photography with approved Ridgefield Academy photographs. The current images are remotely hosted examples and require an internet connection.
4. Add the school leader's approved name, designation and photograph to the welcome page.
5. Connect the enquiry forms to an approved email or form service. The current forms validate fields and show a notice, but do not deliver submissions.
6. Verify content and links with the school, then complete device and browser QA before production deployment, as required by the SOP.

## Structure

```text
assets/images/  approved image assets
css/site.css    shared design system and responsive styles
js/site.js      mobile navigation and form feedback
js/page-shell.js shared navigation and footer for inner pages
pages/          about, academic, admissions and contact pages
index.html      homepage
```
