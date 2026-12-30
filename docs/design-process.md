# GreenStart design process

This document summarizes the human-computer interaction (HCI) work behind GreenStart. The work was done in CS 5340 at Northeastern University (Spring 2026), and it explains why the app is built the way it is.

> The class project was first called *GreenStart*, then *GreenThumb* during the semester. The app uses **GreenStart** because "GreenThumb" is already used by several gardening apps and trademarks.

## 1. Problem statement

People who get interested in gardening often quit before planting anything. The information they find is scattered, too general or too advanced, and it doesn't fit their own climate and space. **The problem isn't a lack of interest. It's the lack of a personalized, beginner-friendly place to start.**

## 2. Target users

- **Young, tech-savvy people** with outdoor space who want a new hobby.
- **Educators and learners** who use gardening for hands-on teaching.
- **Older adults and casual gardeners** with little tech experience. They need simple, visual and forgiving interfaces, and they don't want to waste money on plants that won't survive.

## 3. User research

Two semi-structured interviews with gardeners of different experience levels (about 3 and 5 years) produced four insights:

1. **There is a gap between how easy gardening seems and how hard it is.** "Put a seed in dirt" hides soil type, drainage, watering, support structures and climate fit. The app should bring these up before the user runs into them as failures.
2. **Intermediate gardeners get stuck in routines.** They repeat whatever worked once. Learning paths should keep challenging users past the beginner stage.
3. **Community and mentorship are central.** Gardeners learn a lot by watching and helping each other.
4. **Gardening is a way to stay grounded.** It helps with stress and with time away from screens. The app shouldn't feel purely transactional.

Other needs that came up:

- Plant recommendations for the user's location.
- Weather alerts (*"rather than waking up one day and it's 100 degrees"*).
- Explaining why a step matters, not just what to do.
- Distrust of AI plant identification that gets things wrong.

## 4. Personas

| Persona | Who they are | What they need |
|---|---|---|
| **Alice** (primary) | 25, software engineer, new house with a big backyard | One page of advice for her environment, to get past decision paralysis |
| **Maya** | 32, science teacher who started a school garden | Fast, clear answers about a plant while students are asking |
| **Robert** | 67, retired, uses a tablet, not comfortable with technology | Large text, simple visual steps, mistakes that are easy to undo, no wasted money |

## 5. Core tasks and usability goals

| Task | Usability goal |
|---|---|
| **Onboarding:** tell the app about yourself to get plant recommendations | Finish in under 1 minute and see at least 3 suitable plants without scrolling past unsuitable ones |
| **Diagnosis:** work out what's wrong with a sick plant | Identify common diseases (for example downy mildew on cucumbers) within 3 minutes, with a high or moderate confidence rating |
| **Plant info:** look up how to grow a plant | Find the relevant information within 20 seconds, with clear Grow / Maintain / Status categories |

## 6. Paper prototype testing

Three participants did the 3 tasks on hand-drawn paper prototypes while thinking out loud. Everyone finished every task.

**What worked:** users understood the app's structure quickly, got through onboarding fast once they entered their location, and liked the diagnosis severity meter.

**Issues found and fixes:**

| Issue | Fix |
|---|---|
| The Status screen's placeholder message was read in different ways | Replaced it with a large dashed "+" and a "No status logged yet" label, which is also a shortcut to log status |
| Onboarding was one-way, with no way to go back | Added a back button to every onboarding step |
| Users weren't sure when a task was finished | Added a confirmation screen with a checkmark and a sound |

## 7. Heuristic evaluation

Peers reviewed the Figma prototype against Nielsen's heuristics:

| Issue | Severity | Fix |
|---|---|---|
| Back button missing from one flow | Minor | Added it |
| No Garden screen, so the result of adding a plant wasn't visible (*visibility of system status*) | Major | Added a My Garden screen |

## 8. Final design

The final design is a mobile app built on clarity, progressive disclosure (showing details only when needed) and light personalization:

- **Bottom tabs:** Home, Search, Diagnose, Garden.
- **Onboarding:** location → sunlight → garden size → experience, with a progress bar and back buttons.
- **Diagnosis:** a guided symptom flow, chosen over free-text search and camera-first diagnosis. It leads to a treatment plan and "Save to My Garden".
- **Plant pages:** Grow / Maintain / Status tabs.

## 9. Lessons carried into development

- **Track every fix as a task.** In the class project, one known fix (a back button) was missed because fixes weren't listed. Here, fixes go into issues and commits.
- **Test with the real audience.** Most testers were students. Older and less tech-comfortable users need to be included.
- **Ask experts about content.** Plant-care advice must be accurate, so gardening experts should review the content.
- **Test on real phones.** Figma couldn't show real touch interaction. The working app can.
