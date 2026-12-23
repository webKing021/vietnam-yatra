<div align="center">

<img src="docs/logo.svg" width="128" alt="The Yatra logo: the Gujarati letter ય drawn as a road, with a plane taking off from its last stroke over a red sun" />

# Vietnam Yatra

**One app for the whole family's trip. In English and Gujarati, and it works with no internet.**

[![Live demo](https://img.shields.io/badge/Live_demo-open_the_app-0F5C4C?style=for-the-badge)](https://webking021.github.io/vietnam-yatra/)
[![Licence: MIT](https://img.shields.io/badge/Licence-MIT-F0A81C?style=for-the-badge)](LICENSE)

[Why we made it](#why-we-made-it) · [How it helped](#how-it-helped-on-the-way) · [Plan your own trip](#plan-your-own-trip) · [Privacy](#privacy) · [Run it](#run-it) · [Credits](#credits)

</div>

*Yatra* (યાત્રા) means journey. The logo is its first letter, ય, drawn as a road that ends in a runway.

Plan a trip to anywhere, share it with the people you travel with, and open it on any phone, even in airplane mode. For Vietnam there is a full guide too. There is no account, no server and no tracking: everything you type stays on your own phone.

<table>
  <tr>
    <td width="25%"><img src="docs/screenshots/today.png" alt="Today: a poster of Sapa's mountains, day 5 of 13, and the plan for the day" /></td>
    <td width="25%"><img src="docs/screenshots/card.png" alt="A full-screen card in Vietnamese saying we are vegetarian, with answer buttons for the waiter" /></td>
    <td width="25%"><img src="docs/screenshots/money.png" alt="Money: today's exchange rate, the budget and a price pad for sellers" /></td>
    <td width="25%"><img src="docs/screenshots/help.png" alt="Help: I'm lost, the family's numbers and emergency cards" /></td>
  </tr>
  <tr>
    <td align="center" valign="top"><b>Today</b><br />The plan for the day</td>
    <td align="center" valign="top"><b>Cards to show</b><br />The cook taps an answer</td>
    <td align="center" valign="top"><b>Money</b><br />Real rates and one budget</td>
    <td align="center" valign="top"><b>Help</b><br />Calm, big and one tap away</td>
  </tr>
</table>

*Every screenshot is the real app. The names, numbers, hotels and spends in them are made up.*

## Why we made it

In December 2026 our family went to Vietnam for 13 days: Da Nang, Sapa and Hanoi. We are vegetarian, not all of us are at ease in English, and none of us speaks Vietnamese.

Ordinary travel apps need internet and don't answer the questions a family like ours has. How do you tell a cook that fish sauce isn't vegetarian? Is this a fair price for a taxi? What if somebody gets separated in a market with no signal? We wanted one app that anyone in the family could open, in their own language, and that would still work with no network.

## How it helped on the way

Three things helped us most:

- **Prices we could understand at once.** It converted dong to rupees at the day's real rate, so we knew what something cost while we were still deciding.
- **The trip, the plans and the spending in one place.** We could see what came next and what we had spent.
- **Papers that were easy to find.** Our own version also kept our travel documents in order. We left that part out of this public one, because private papers shouldn't be in a shared project.

What it does through the day:

| When | What the app is for |
|---|---|
| **Every morning** | *Today* has the plan, how easy each place is on the legs, and what to wear. One tap switches to the rain or fog plan. |
| **At a restaurant** | The vegetarian card explains exactly what we don't eat, in Vietnamese. The cook taps an answer, and we read it in our own language. |
| **At a market or in a taxi** | The seller types the price on a big pad. We see it in rupees, with whether it's usual for that item. |
| **For money** | A spend log against one budget, the cash in hand, and how much cash the next town needs. |
| **If someone got lost** | One card asks a local to call the family, and an arrow points back to the hotel using only the phone's GPS and compass. |
| **If something went wrong** | Short steps for a lost phone, a lost passport, a missed flight and more, with hospitals and emergency numbers one tap away. |

Now that the trip is over, we took out everything that was ours and turned the app into one that anyone can use for their own journey.

## Plan your own trip

1. Open the app and tap **Plan your trip**. Add your stops, dates, how you travel between them, and your currency.
2. On **Manage**, add what you want: day plans, hotels, a meeting point, contacts, medicines and a budget.
3. Tap **Share the trip** to send the plan to the others as a small file. They open it in the app, and it works on their phones too.
4. For someone who only needs to look, turn on the **simple view**. It hides everything that changes things.

Or tap **See the example** to look around our route first.

<table>
  <tr>
    <td width="25%"><img src="docs/screenshots/new-trip.png" alt="The form for planning a new trip" /></td>
    <td width="25%"><img src="docs/screenshots/italy.png" alt="A made-up trip to Italy, with Rome on the poster" /></td>
    <td width="25%"><img src="docs/screenshots/spend.png" alt="The spend log with a budget and how much is left for each day" /></td>
    <td width="25%"><img src="docs/screenshots/gujarati.png" alt="Today in Gujarati" /></td>
  </tr>
  <tr>
    <td align="center" valign="top"><b>A new trip</b><br />Where and when is enough</td>
    <td align="center" valign="top"><b>Any country</b><br />A made-up trip to Italy</td>
    <td align="center" valign="top"><b>Spend log</b><br />What is left for each day</td>
    <td align="center" valign="top"><b>ગુજરાતી</b><br />Every screen, one tap</td>
  </tr>
</table>

### Vietnam, or anywhere else

| | Vietnam | Other countries |
|---|---|---|
| Plan, hotels, contacts, medicines, sharing | Yes | Yes |
| Walk-back arrow and help message | Yes | Yes |
| Spend log, budget, live exchange rate | Yes | Yes, 41 currencies |
| Emergency numbers | Built in | You add them |
| Cards to show people, in Vietnamese | Yes | No |
| Vegetarian food guide, usual prices, hospitals | Da Nang, Sapa, Hanoi | No |

The guide's facts were collected in November 2026, and [docs/RESEARCH.md](docs/RESEARCH.md) lists where each came from. Prices change and places close, so check anything important again before you go. The Vietnamese comes from phrasebooks and travel guides, not a professional translator.

## Privacy

- What you type is kept in your browser's storage on your phone. It is never uploaded.
- The only thing the app downloads by itself is a public exchange-rate file. It contains nothing about you.
- WhatsApp, SMS, phone calls and Google Maps open only when you tap them.
- A trip file leaves out contacts, medicines and spending unless you tick them. It isn't encrypted, so send it only to people you trust.
- **Manage → Erase everything** clears the phone. Clearing the browser's data does too, so keep a trip file as a backup.
- Please don't store passport or card numbers in it. It has no place for them, on purpose.

## Run it

You need Node 22.13 or newer in the 22 series.

```sh
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run check` | Type check, lint, formatting, logic tests and a production build |
| `npm run test:e2e` | Builds the app and tests it as an Android phone (your installed Chrome) and an iPhone (WebKit), including airplane mode |
| `npm run screens` | Takes the screenshots in this README again |
| `npm run build` | Puts the finished app in `dist`, ready for any static host |

The first time, `npx playwright install webkit` gets the iPhone-like browser. Installing to a phone and working offline need HTTPS, which free static hosts provide. The host should answer unknown addresses with `index.html`. For a folder of a site, build with `npm run build -- --base=/folder/`. The demo is built and put on GitHub Pages by [this workflow](.github/workflows/pages.yml).

## How it's built

[Preact](https://preactjs.com) and signals, TypeScript, [Vite](https://vite.dev) and a service worker from [vite-plugin-pwa](https://vite-pwa-org.netlify.app). No UI library: the posters, icons and banknotes are drawn in code.

```
src/content   the Vietnam guide and all the words, in both languages
src/lib       the logic: trips, money, plans, distances, trip files
src/state     what the phone remembers
src/screens   one file for each screen
e2e           browser tests
```

To add a guide for another country, start with `src/content` and `hasGuide()` in `src/lib/trip.ts`. Fixes to prices, places or the Vietnamese are just as welcome.

## Credits

**Idea and maker: [Krutarth Raychura](https://github.com/webKing021)**, for a family trip, and now for anyone's. Built with the help of [Claude](https://claude.com/claude-code), Anthropic's AI assistant.

Thanks also to:

- Exchange rates: [Currency API](https://github.com/fawazahmed0/exchange-api), free and public domain
- Fonts: Shrikhand, Noto Sans Gujarati and Be Vietnam Pro, under the SIL Open Font License, from [Fontsource](https://fontsource.org)

## Licence

[MIT](LICENSE)
