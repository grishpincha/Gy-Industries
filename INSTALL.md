# GY Industries: S-Bux, Store, sign-in and staff tools

Subscriptions (Plus / Pro / Max) have been **removed from the site**. S-Bux, the Store, sign-in/sign-up and the staff tools stay.

## 1. Put the files in your GitHub repo
Upload everything in this zip to the repo root (github.com > Add file > Upload files), keeping the `api` and `supabase` folders. `index.html` and `gy-scores.js` replace the old ones. In the repo, **delete these old files** (they are no longer used): `api/create-checkout-session.js`, `api/create-portal-session.js`, `api/wallpaper.js` and `gy-plus-subscriptions.patch`. (On GitHub: open the file, click the three dots, Delete file, Commit.)

## 2. Vercel environment variables (Settings > Environment Variables), then Redeploy
| Name | Value |
|---|---|
| `SUPABASE_URL` | `https://ktactbpxwauyqtzbidus.supabase.co` |
| `SITE_URL` | `https://gyindustries.vercel.app` |
| `STRIPE_SECRET_KEY` | your `sk_test_...` key (Stripe Dashboard > Developers > API keys) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase > Project Settings > API > service_role / secret key |
| `STRIPE_WEBHOOK_SECRET` | signing secret of your webhook (Stripe Dashboard > Developers > Webhooks) |

The `STRIPE_PRICE_*` variables are no longer needed. Keep the last three secret. Never put them in the repo or in `index.html`.

## 3. Stripe webhook
Endpoint URL `https://gyindustries.vercel.app/api/stripe-webhook`, events: `checkout.session.completed` and `checkout.session.async_payment_succeeded`. (Old subscription events are ignored if still ticked.)

## 4. Test
Log in, open **Store**, buy S-Bux with card `4242 4242 4242 4242` (any future date, any CVC). You should land back on the site with your balance updated.

## S-Bux and the Store
- **Buying S-Bux:** any logged-in player, 100 to 20,000 in steps of 100, at 1 S-Bux = 0.25 rupees. Stripe's hosted checkout; when Stripe confirms payment the webhook credits the wallet once (replays are ignored). The rate lives in `SBUX_PAISE` in `api/_lib.js`. Refunds do not remove S-Bux automatically.
- **Items:** the Store page shows items with an emoji, name, description, price and category buttons. Buying takes two taps ("Buy", then "Tap again to confirm"); each item can be owned once; the database checks the balance.
- **Games:** `GY.sbux()`, `GY.owns('item-id')` and `GY.inventory()` return promises. The store only records ownership; each game decides what an item does.

## Staff dashboard (staff area)
- **S-Bux panel:** S-Bux sold (and the rupees that equals), S-Bux in wallets, S-Bux spent in the store, items bought, best-selling items, and **Give or remove S-Bux** (player + amount + reason, asks to confirm, never below 0, recorded with who did it).
- **Store items panel:** edit name, description, price, category, emoji and Shown/Hidden in the table; add new items. Hide items instead of deleting them.
- **Staff access:** grishpincha@gmail.com, yavyapincha817@gmail.com and thegyindustries@gmail.com are all owners. Owners can add or remove staff.

## Player accounts (profile page)
- **S-Bux & items:** the profile shows the S-Bux balance, an "Open Store" button and everything the player has bought.
- **Wear items:** each owned item has Wear / Take off (one per category). Worn **frames** draw a coloured ring around the avatar, worn **name styles** colour the player's name, and other items (hats, gear, effects, pets) show as emoji beside the name. Frames and name styles are matched by item id in the code (`FRAME_COLOR`, `NAME_STYLE` in `index.html`); a new frame or name style you add in the staff Store panel will wear fine but needs a line there to look different.
- **Account settings:** change username (once every 30 days; capital letters can be fixed any time), change email (Supabase emails a confirmation, possibly to both the old and new address) and change password (with show/hide and confirm). All text is translated.

## Sign in and sign up
Show/Hide password, Confirm password on sign-up, live username check, Terms checkbox, clear messages (email already used, weak password, too many attempts), "Resend confirmation email", translations in Spanish, French, Hindi and Tamil. Games get a proper log in / sign up dialog (`GY.login()` opens it).
In Supabase > Authentication > URL Configuration, set the Site URL to `https://gyindustries.vercel.app` and add it to the Redirect URLs.

## Deleting an account
The button calls `/api/delete-account`, which deletes the account and, through the database, the wallet, purchases and favourites.

## Database leftovers (safe to ignore)
The Supabase project still has the old `subscriptions` table and plan functions (`is_subscriber`, `my_plan`, `my_perks`, `claim_sbux`, `plan_perks`). Nothing on the site calls them, and with no subscribers they do nothing. They can be dropped later.

## Not built yet
- Spending S-Bux on anything other than Store items.
- Store and S-Bux text is English only (other languages need translations added).
- Before real payments: an adult (18+) must own the live Stripe account, and the Privacy Policy and Terms should mention Stripe, refunds and S-Bux.
