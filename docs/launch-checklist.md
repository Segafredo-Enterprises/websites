# Launch checklist

Follow these steps in order. Everything else is already in the repository.

## 1. Netlify sites

Create two sites with **Add new project > Import an existing project > GitHub > `Segafredo-Enterprises/websites`**, branch `main`.

| Setting | Laura | Sistematica |
|---|---|---|
| Base directory | empty | empty |
| Package directory | `sites/laura` | `sites/sistematica` |
| Build command | from `netlify.toml` | from `netlify.toml` |
| Publish directory | from `netlify.toml` | from `netlify.toml` |

- [ ] Create the Laura site.
- [ ] Create the Sistematica site.
- [ ] If GitHub asks, install the Netlify app on the `Segafredo-Enterprises` organization with access to `websites`. Sites created before the repository moved keep working only if that app can see it there: check **Project configuration > Build & deploy > Continuous deployment > Repository**.
- [ ] If the import screen has no Package directory field, set it in **Project configuration > Developer settings > Continuous deployment > Build settings > Configure**, then redeploy.
- [ ] Check that each deploy log runs the right `npm run build:...` command.
- [ ] Open both `*.netlify.app` addresses and click through every page.

## 2. CMS login

The repository belongs to the `Segafredo-Enterprises` organization, and new organizations block OAuth Apps they have not approved. Without approval the CMS login succeeds but the repository looks empty or read-only.

- [ ] In GitHub, open the organization's **Settings > Developer settings > OAuth Apps > New OAuth App**, so the app belongs to the organization and needs no approval. If the app was already created under a personal account, an organization owner approves it instead in **Settings > Third-party access > OAuth application policy**.
  - Homepage URL: `https://laurasegafredo.com`
  - Authorization callback URL: `https://api.netlify.com/auth/done`
- [ ] Copy the Client ID, generate a Client Secret and copy it. It is shown only once.
- [ ] On the **Laura** Netlify site, open **Project configuration > Security > OAuth > Install Provider**, choose GitHub and paste both values. This is not the Identity section.
- [ ] Open `https://<laura-site>.netlify.app/admin/` and sign in with GitHub.
- [ ] Make a small test edit, save it, check its preview, publish it, then revert it.
- [ ] If the preview button does not appear, tell the developer: `preview_context` may need setting in the CMS config.
- [ ] Check that **Ready** and **Publish** work. Sveltia approves the pull request when an entry moves to Ready, and GitHub does not allow approving your own, so do not require pull request approvals on `main`.

## 3. Forms

- [ ] In **Forms** on each site, enable form detection, then redeploy so the form is registered.
- [ ] Check that the forms appear as `contact-laura` and `contact-sistematica`.
- [ ] Add an email notification to the contact address on each site (Sistematica: `sistematicabiz@gmail.com`; Laura: to be created): **Project configuration > Notifications > Emails and webhooks > Form submission notifications**.
- [ ] Send a test message from each site. It should land on the thank-you page and reach the inbox.
- [ ] Monthly clean-up: the privacy policies say messages are deleted from Netlify every month. Create a Netlify personal access token (**User settings > Applications > Personal access tokens**) and save it in GitHub as the repository secret `NETLIFY_AUTH_TOKEN` (**Settings > Secrets and variables > Actions**). The workflow *Delete old contact-form messages on Netlify* then runs on the 1st of each month; run it once by hand from the **Actions** tab to check it. To preview locally: `NETLIFY_AUTH_TOKEN=... npm run clean:forms -- --dry-run`.

**Spam:** both forms have a hidden honeypot field (`company-website`), and Netlify also filters submissions automatically. Check the **Spam** tab under Forms now and then, since real messages are occasionally caught (spam gets no email, and the monthly clean-up deletes it after 30 days). If spam becomes a problem, turn on reCAPTCHA for the form.

## 4. Daily Substack update

No build hook or secret is needed. A GitHub Action checks the feed every day. When the latest posts change it opens one pull request, **Update latest Substack posts**. Merging it publishes Laura's site.

- [ ] In GitHub, open **Settings > Actions > General > Workflow permissions**, choose **Read and write permissions** and tick **Allow GitHub Actions to create and approve pull requests**.
- [ ] In the **Actions** tab, run **Update Substack posts** by hand. With no new posts it should end with "nothing to publish".
- [ ] After the next new post, check that the pull request appears, merge it, and check that Laura's site is published.

**Netlify credits:** the Free plan has 300 credits a month and each published deploy uses 15, so about 20 publishes a month, including every **Publish** from the CMS. Check the usage in Netlify in the first weeks. If credits run out, the sites go offline until the next month.

GitHub pauses scheduled workflows after 60 days without repository activity on public repositories. If the list stops updating, re-enable the workflow in the Actions tab.

## 5. Domains and HTTPS

Lower the DNS TTL a day ahead if the domains are already in use, and note the current records first.

- [ ] Confirm the real address of Sistematica. The code assumes `https://sistematica.biz`.
- [ ] Add `laurasegafredo.com` under **Domain management** on the Laura site.
- [ ] Add `sistematica.biz` under **Domain management** on the Sistematica site.
- [ ] Create the DNS records Netlify shows for the apex and `www` of each domain, keeping any existing email (MX) records.
- [ ] Wait for the HTTPS certificates, then enable **Force HTTPS** if it is offered.
- [ ] Check that `www` redirects to the main address.
- [ ] If the domain differs from the settings, update **Site address** and the Sistematica links in the CMS.

## 6. Laura's access

- [ ] Add Laura to `Segafredo-Enterprises/websites` with the **Write** role. Read-only accounts cannot sign in to the CMS.
- [ ] Laura accepts the invitation and signs in at `https://laurasegafredo.com/admin/`.
- [ ] Share `docs/editing-guide.md` with Laura.

## 7. Before announcing

- [ ] Replace the placeholder testimonial on Sistematica, or clear its quotation to hide it.
- [x] Add the NABE link (event page on nabe.com).
- [x] Sistematica: owl logo (O2, refined) in the header, favicon, share image and app icon.
- [ ] Laura: final favicon and share image, if they change.
- [ ] Test a shared link with the LinkedIn Post Inspector.
- [ ] Submit both `sitemap.xml` files in Google Search Console.
- [ ] Check a wrong address on each site to see the 404 page.
