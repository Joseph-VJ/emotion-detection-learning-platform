# UI Walkthrough Report

- Generated: 2026-02-09T14:57:13.018156
- Total checks: 43
- PASS: 19
- FAIL: 24

## Customer

| Page | Status | Heading Evidence | Screenshot | Notes | Errors |
|---|---|---|---|---|---|
| dashboard | PASS | Welcome back, Demo Student. | `reports/ui-walkthrough-20260209-145053/screenshots/customer/dashboard.png` | Post-login home | - |
| catalog | PASS | Course Catalog | `reports/ui-walkthrough-20260209-145053/screenshots/customer/catalog.png` | Sidebar -> Courses | - |
| course-detail | PASS | Introduction to Python | `reports/ui-walkthrough-20260209-145053/screenshots/customer/course-detail.png` | Open first course card | - |
| classroom | PASS | Introduction to Python In Progress | `reports/ui-walkthrough-20260209-145053/screenshots/customer/classroom.png` | Start from course detail | console:2 |
| dashboard-from-classroom | PASS | Welcome back, Demo Student. | `reports/ui-walkthrough-20260209-145053/screenshots/customer/dashboard-from-classroom.png` | Sidebar -> Overview | - |
| session-replay | PASS | Session Replay | `reports/ui-walkthrough-20260209-145053/screenshots/customer/session-replay.png` | Dashboard quick action | - |
| missions | PASS | My Learning Path | `reports/ui-walkthrough-20260209-145053/screenshots/customer/missions.png` | Sidebar -> Quest Map | - |
| achievements | PASS | Achievements | `reports/ui-walkthrough-20260209-145053/screenshots/customer/achievements.png` | Sidebar -> Achievements | console:1 |
| challenges | FAIL | Achievements | `reports/ui-walkthrough-20260209-145053/screenshots/customer/challenges.png` | Sidebar -> Challenges | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Challenges").first to be visible
 |
| shop | FAIL | Achievements | `reports/ui-walkthrough-20260209-145053/screenshots/customer/shop.png` | Sidebar -> Rewards Shop | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Rewards Shop").first to be visible
 |
| social | FAIL | Achievements | `reports/ui-walkthrough-20260209-145053/screenshots/customer/social.png` | Sidebar -> Social Hub | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Social Hub").first to be visible
 |
| journal | FAIL | Achievements | `reports/ui-walkthrough-20260209-145053/screenshots/customer/journal.png` | Sidebar -> Journal | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Journal").first to be visible
 |
| minigames | FAIL | Achievements | `reports/ui-walkthrough-20260209-145053/screenshots/customer/minigames.png` | Sidebar -> Mini Games | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Mini Games").first to be visible
 |
| analytics | FAIL | Achievements | `reports/ui-walkthrough-20260209-145053/screenshots/customer/analytics.png` | Sidebar -> Analytics | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Analytics").first to be visible
 |
| emotions | FAIL | Achievements | `reports/ui-walkthrough-20260209-145053/screenshots/customer/emotions.png` | Sidebar -> Emotion Insights | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Emotion Insights").first to be visible
 |
| learning-plan | FAIL | Achievements | `reports/ui-walkthrough-20260209-145053/screenshots/customer/learning-plan.png` | Sidebar -> Learning Plan | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Learning Plan").first to be visible
 |
| revision-lab | FAIL | Achievements | `reports/ui-walkthrough-20260209-145053/screenshots/customer/revision-lab.png` | Sidebar -> Revision Lab | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Revision Lab").first to be visible
 |
| study-rooms | FAIL | Achievements | `reports/ui-walkthrough-20260209-145053/screenshots/customer/study-rooms.png` | Sidebar -> Study Rooms | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Study Rooms").first to be visible
 |
| certificates | FAIL | Achievements | `reports/ui-walkthrough-20260209-145053/screenshots/customer/certificates.png` | Sidebar -> Certificates | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Certificates").first to be visible
 |
| creator-application | FAIL | Achievements | `reports/ui-walkthrough-20260209-145053/screenshots/customer/creator-application.png` | Sidebar -> Become Creator | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Become Creator").first to be visible
 |
| creator-application-status | FAIL | Achievements | `reports/ui-walkthrough-20260209-145053/screenshots/customer/creator-application-status.png` | Submit creator application form | Action error: TimeoutError: Locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator("input[type=\"url\"]").first
 |
| profile | FAIL | Achievements | `reports/ui-walkthrough-20260209-145053/screenshots/customer/profile.png` | Sidebar -> Profile | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Profile").first to be visible
 |
| leaderboard | FAIL | Achievements | `reports/ui-walkthrough-20260209-145053/screenshots/customer/leaderboard.png` | Sidebar -> Leaderboard | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Leaderboard").first to be visible
 |
| settings | FAIL | Achievements | `reports/ui-walkthrough-20260209-145053/screenshots/customer/settings.png` | Footer -> Settings + Save | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside > div.mt-auto > div").filter(has_text="Settings").first to be visible
 |

## Creator

| Page | Status | Heading Evidence | Screenshot | Notes | Errors |
|---|---|---|---|---|---|
| creator-dashboard | PASS | Creator Dashboard | `reports/ui-walkthrough-20260209-145053/screenshots/creator/creator-dashboard.png` | Post-login home | - |
| creator-upload | PASS | Upload New Course | `reports/ui-walkthrough-20260209-145053/screenshots/creator/creator-upload.png` | Sidebar -> Upload | - |
| creator-builder | PASS | Creator Builder | `reports/ui-walkthrough-20260209-145053/screenshots/creator/creator-builder.png` | Sidebar -> Builder | - |
| creator-content | PASS | My Content | `reports/ui-walkthrough-20260209-145053/screenshots/creator/creator-content.png` | Sidebar -> My Courses | - |
| creator-submissions | PASS | Creator Submissions | `reports/ui-walkthrough-20260209-145053/screenshots/creator/creator-submissions.png` | Sidebar -> Submissions | - |
| creator-feedback | PASS | Creator Feedback | `reports/ui-walkthrough-20260209-145053/screenshots/creator/creator-feedback.png` | Open feedback from first submission | - |
| creator-application-status | PASS | Creator Application Status | `reports/ui-walkthrough-20260209-145053/screenshots/creator/creator-application-status.png` | Sidebar -> Application | - |
| creator-analytics | PASS | Analytics | `reports/ui-walkthrough-20260209-145053/screenshots/creator/creator-analytics.png` | Sidebar -> Analytics | - |
| settings | PASS | Settings | `reports/ui-walkthrough-20260209-145053/screenshots/creator/settings.png` | Footer -> Settings | - |

## Admin

| Page | Status | Heading Evidence | Screenshot | Notes | Errors |
|---|---|---|---|---|---|
| admin-dashboard | PASS | MISSION CONTROL | `reports/ui-walkthrough-20260209-145053/screenshots/admin/admin-dashboard.png` | Post-login home | - |
| admin-missions | PASS | Mission Builder | `reports/ui-walkthrough-20260209-145053/screenshots/admin/admin-missions.png` | Sidebar -> Mission Builder | - |
| admin-users | FAIL | Mission Builder | `reports/ui-walkthrough-20260209-145053/screenshots/admin/admin-users.png` | Sidebar -> Users | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Users").first to be visible
 |
| admin-user-detail | FAIL | Mission Builder | `reports/ui-walkthrough-20260209-145053/screenshots/admin/admin-user-detail.png` | Open first user detail | Action error: TimeoutError: Locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for get_by_role("button", name="Open").first
 |
| admin-creator-apps | FAIL | Mission Builder | `reports/ui-walkthrough-20260209-145053/screenshots/admin/admin-creator-apps.png` | Sidebar -> Creator Apps | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Creator Apps").first to be visible
 |
| admin-review-queue | FAIL | Mission Builder | `reports/ui-walkthrough-20260209-145053/screenshots/admin/admin-review-queue.png` | Sidebar -> Review Queue | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Review Queue").first to be visible
 |
| admin-moderation | FAIL | Mission Builder | `reports/ui-walkthrough-20260209-145053/screenshots/admin/admin-moderation.png` | Sidebar -> Moderation | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Moderation").first to be visible
 |
| admin-events | FAIL | Mission Builder | `reports/ui-walkthrough-20260209-145053/screenshots/admin/admin-events.png` | Sidebar -> Events | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Events").first to be visible
 |
| admin-reports | FAIL | Mission Builder | `reports/ui-walkthrough-20260209-145053/screenshots/admin/admin-reports.png` | Sidebar -> Reports | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Reports").first to be visible
 |
| settings | FAIL | Mission Builder | `reports/ui-walkthrough-20260209-145053/screenshots/admin/settings.png` | Footer -> Settings | Action error: TimeoutError: Locator.wait_for: Timeout 12000ms exceeded.
Call log:
  - waiting for locator("aside > div.mt-auto > div").filter(has_text="Settings").first to be visible
 |
