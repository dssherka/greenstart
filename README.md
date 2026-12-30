# 🌱 GreenStart

**A beginner-friendly gardening app for iOS and Android.** GreenStart gives new gardeners a personalized place to start: plants that suit their climate and space, step-by-step care guides, and a guided tool for working out what's wrong with a sick plant.

GreenStart started as a human-computer interaction (HCI) design project (CS 5340, Northeastern University). It went through user interviews, personas, paper prototyping, usability testing and heuristic evaluation in Figma. This repository turns that tested design into a working app.

> **Status:** early development. All five roadmap features work: onboarding, plant care guides, My Garden, guided diagnosis and live weather alerts. Plant and diagnosis content still needs expert review. See the [roadmap](#roadmap).

<p align="center">
  <img src="docs/screenshots/onboarding-sunlight.png" width="200" alt="Onboarding: sunlight question" />
  <img src="docs/screenshots/onboarding-done.png" width="200" alt="Onboarding complete with plant picks" />
  <img src="docs/screenshots/home.png" width="200" alt="Home screen" />
  <img src="docs/screenshots/search.png" width="200" alt="Search screen with fit check" />
  <img src="docs/screenshots/plant-maintain.png" width="200" alt="Plant page: Maintain tab" />
  <img src="docs/screenshots/garden.png" width="200" alt="My Garden with plant statuses" />
  <img src="docs/screenshots/plant-status.png" width="200" alt="Plant status history" />
  <img src="docs/screenshots/diagnosis.png" width="200" alt="Diagnosis: severity meter and treatment plan" />
</p>

## The problem

Many people want to start gardening but give up before planting anything. Online information is scattered, contradicts itself, and is often written for experienced growers. Beginners don't know which plants suit their climate, how to care for them, or what to do when something goes wrong.

GreenStart works like a fitness app's workout plan: it asks a few questions, then gives a clear, personalized plan broken into small steps.

## Features

| Feature | Status |
|---|---|
| Tab navigation: Home, Search, Diagnose, Garden | ✅ Built |
| Plant search with difficulty, sunlight and harvest time | ✅ Built (sample data) |
| Onboarding: location → sunlight → space (indoors to big backyard) → experience, saved on the device | ✅ Built |
| Personalized plant picks based on light, space and experience | ✅ Built (sample data) |
| "Will it grow here?" check on every plant in Search, with plain reasons when it won't | ✅ Built |
| Home dashboard: live weather, quick actions, picks, and today's tasks from your garden | ✅ Built |
| Plant pages with Grow / Maintain / Status tabs: every step explains *why* | ✅ Built (14 plants, guides not yet expert-reviewed) |
| Guided diagnosis: pick a plant → tick symptoms → likely cause with confidence, severity meter and treatment plan | ✅ Built (10 conditions, rule-based, not yet expert-reviewed) |
| My Garden: add plants, log health (Thriving / Okay / Struggling + note), see history; confirmation after every save | ✅ Built, saved on the device |
| Live local forecast plus frost, heat and rain alerts that name your own plants | ✅ Built ([Open-Meteo](https://open-meteo.com), free, no key) |
| Weather alerts as phone notifications (opt-in), delivered even when the app is closed | ✅ Built (scheduled on the phone; iOS and Android) |
| Background refresh: new forecast and rescheduled alerts every few hours without opening the app | ✅ Built (`expo-background-task`; the phone decides exact timing) |

## Design process

The design is based on research and testing, not guesswork. Full details are in [docs/design-process.md](docs/design-process.md).

1. **User interviews** with gardeners at different skill levels.
2. **Personas:** a tech-savvy new homeowner, a teacher who needs quick answers, and a retiree who isn't comfortable with technology.
3. **Paper prototype testing** of 3 core tasks: onboarding, diagnosis and plant lookup.
4. **Redesign in Figma** to fix the issues testing found.
5. **Heuristic evaluation** against Nielsen's 10 usability heuristics, followed by a final redesign.

Findings that shaped the app:

- Every step of onboarding needs a back button. Testers felt locked into a one-way flow.
- Every completed action needs clear confirmation. Testers weren't sure whether a task had finished.
- Empty states should show what to do next (a "+" to add something), not a message that's easy to misread.
- Body text stays at 16pt or larger, with simple flows, for older and less tech-comfortable users.
- Both interviewees grow indoors (or would, without a yard), so onboarding offers an **Indoors** option.
- Interviewees wanted to know whether a plant would work *before* spending time and money on it, so Search marks each plant "Fits your garden" or says why not (for example "Needs more sun").
- Care guides teach *why*, not just what ("Even more important than telling somebody how to do something is teaching them why it works").
- Watering says to check the soil instead of following a fixed schedule, because overwatering was the most common beginner mistake. Home's daily tasks say "Check the soil for your Lettuce", not "Water lettuce".
- The heuristic evaluation rated a missing Garden screen a **major** issue (users added plants but couldn't see the result), so My Garden lists every plant with its latest status.
- Every save ends on a confirmation screen with a checkmark and a success vibration, and removing a plant asks first.
- Diagnosis is a guided symptom checklist, not camera AI: the final design chose guided selection, and an interviewee distrusted AI apps that misdiagnose. Results show a confidence level, the severity meter testers liked, and "also possible" causes; low-confidence results suggest changing answers or asking a garden center or extension office.
- The checklist meets usability goal 1: downy mildew, powdery mildew and bacterial wilt on cucumbers all come back at high confidence.
- Weather alerts were an interviewee's top request ("rather than just waking up one day and it's 100 degrees outside"). Home warns about frost, heat and rain in the next few days and names the plants affected, e.g. "Frost possible tonight: cover your Basil." Rain alerts say to skip watering, another guard against overwatering.
- Those alerts can also arrive as phone notifications: frost at 4 PM so there's time to cover plants, heat and rain at 7 AM. Permission is asked only when the user taps "Turn on notifications" next to the alerts, not on first launch.

## Tech stack

- [Expo](https://expo.dev) (SDK 58) and [React Native](https://reactnative.dev): one codebase for iOS, Android and web
- [Expo Router](https://docs.expo.dev/router/introduction/): file-based navigation
- TypeScript
- [Ionicons](https://ionic.io/ionicons) via `@expo/vector-icons`
- `expo-notifications` for scheduled weather-alert notifications
- `expo-background-task` + `expo-task-manager` for refreshing the forecast in the background
- [Async Storage](https://react-native-async-storage.github.io/async-storage/) for saving the profile on the device
- `expo-haptics` for a success vibration when setup finishes

## Getting started

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone <this-repo-url>
cd greenstart
npm install
npx expo start
```

Then do one of the following:

- Press **w** to open it in your browser.
- Scan the QR code with the [Expo Go](https://expo.dev/go) app on your iPhone or Android phone.
- Press **i** or **a** to open the iOS Simulator or Android Emulator (needs Xcode or Android Studio).

To check the code:

```bash
npx tsc --noEmit   # type check
npm run lint       # lint
```

## Project structure

```
src/
├── app/                  # Screens (Expo Router: each file is a route)
│   ├── _layout.tsx       # Root stack: onboarding until set up, then tabs
│   ├── onboarding/       # Welcome, 4 question steps, and the done screen
│   ├── plant/[id]/       # Plant page (Grow / Maintain / Status) and the log-status screen
│   ├── diagnosis/[plantId]/  # Symptom checklist and diagnosis result
│   ├── confirm.tsx       # Shared "done" screen with checkmark
│   └── (tabs)/           # Bottom tab navigator
│       ├── _layout.tsx   # Tab bar config
│       ├── index.tsx     # Home
│       ├── search.tsx    # Search
│       ├── diagnose.tsx  # Diagnose
│       └── garden.tsx    # Garden
├── components/           # Shared UI (Screen, Card, OptionList, PlantRow, buttons)
├── constants/theme.ts    # Colors, spacing, radius
├── data/                 # Plants, care guides, diagnosis and weather-alert rules (sample), profile and garden types
├── services/             # Weather API calls and notification scheduling (shared by app and background task)
├── tasks/                # Background weather refresh
└── state/                # Saved profile, garden, onboarding answers, and the weather hook
docs/                     # Design process write-up and screenshots
```

## Roadmap

1. ~~**Onboarding flow** that saves the user's profile, with a back button and progress bar on every step.~~ ✅ Done
2. **Plant database:** ~~Grow / Maintain / Status pages~~ ✅ done for 14 plants. Next: grow to about 30 plants and have a gardening expert review the guides.
3. ~~**My Garden:** add plants, log their status, and show a confirmation after each action.~~ ✅ Done
4. ~~**Guided diagnosis** of about 10 common problems, with severity and treatment plans.~~ ✅ Done
5. ~~**Weather:** live local forecast plus frost and heat alerts.~~ ✅ Done
6. ~~**Notifications** for weather alerts, so warnings arrive even when the app is closed.~~ ✅ Done (rescheduled each time the app loads a forecast)
7. ~~**Background refresh:** update the forecast and notifications without opening the app.~~ ✅ Done (every 6+ hours, when the phone allows)
8. **Later:** community Q&A, progress journal, learning paths for intermediate gardeners.

## Privacy

Everything you enter (answers, garden, status logs) stays on your device. To show the weather, the app sends the location you typed during setup to [Open-Meteo](https://open-meteo.com) to look up coordinates and the forecast. Notifications are scheduled on the phone itself; no notification server is involved. Nothing else leaves the device.

## Credits

**Designed by** Rohan Hasabe, Shantanu Dharmadhikari and Daoud Sherkawi, as part of CS 5340 (Human-Computer Interaction) at Northeastern University. The design work covered the research, personas, prototypes and usability testing.

**Developed by** Daoud Sherkawi.

## License

[MIT](LICENSE)
