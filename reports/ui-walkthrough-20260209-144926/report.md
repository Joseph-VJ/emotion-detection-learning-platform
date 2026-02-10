# UI Walkthrough Report

- Generated: 2026-02-09T14:49:49.323788
- Total checks: 43
- PASS: 2
- FAIL: 41

## Customer

| Page | Status | Heading Evidence | Screenshot | Notes | Errors |
|---|---|---|---|---|---|
| dashboard | PASS | Welcome back, Demo Student. | `reports/ui-walkthrough-20260209-144926/screenshots/customer/dashboard.png` | Post-login home | - |
| catalog | FAIL | Course Catalog | `reports/ui-walkthrough-20260209-144926/screenshots/customer/catalog.png` | Sidebar -> Courses | Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| course-detail | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/course-detail.png` | Open first course card | Action error: Error: Locator.click: Target crashed 
Call log:
  - waiting for locator("button:has(h4)").first
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| classroom | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/classroom.png` | Start from course detail | Action error: Error: Locator.click: Target crashed 
Call log:
  - waiting for get_by_role("button", name=re.compile(r"Start Course|Continue Learning|Start Learning", re.IGNORECASE)).first
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| dashboard-from-classroom | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/dashboard-from-classroom.png` | Sidebar -> Overview | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Overview").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| session-replay | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/session-replay.png` | Dashboard quick action | Action error: Error: Locator.click: Target crashed 
Call log:
  - waiting for get_by_role("button", name="Session Replay").first
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| missions | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/missions.png` | Sidebar -> Quest Map | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Quest Map").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| achievements | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/achievements.png` | Sidebar -> Achievements | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Achievements").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| challenges | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/challenges.png` | Sidebar -> Challenges | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Challenges").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| shop | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/shop.png` | Sidebar -> Rewards Shop | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Rewards Shop").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| social | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/social.png` | Sidebar -> Social Hub | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Social Hub").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| journal | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/journal.png` | Sidebar -> Journal | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Journal").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| minigames | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/minigames.png` | Sidebar -> Mini Games | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Mini Games").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| analytics | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/analytics.png` | Sidebar -> Analytics | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Analytics").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| emotions | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/emotions.png` | Sidebar -> Emotion Insights | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Emotion Insights").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| learning-plan | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/learning-plan.png` | Sidebar -> Learning Plan | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Learning Plan").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| revision-lab | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/revision-lab.png` | Sidebar -> Revision Lab | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Revision Lab").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| study-rooms | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/study-rooms.png` | Sidebar -> Study Rooms | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Study Rooms").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| certificates | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/certificates.png` | Sidebar -> Certificates | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Certificates").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| creator-application | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/creator-application.png` | Sidebar -> Become Creator | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Become Creator").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| creator-application-status | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/creator-application-status.png` | Submit creator application form | Action error: Error: Locator.fill: Target crashed 
Call log:
  - waiting for locator("input[type=\"url\"]").first
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| profile | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/profile.png` | Sidebar -> Profile | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Profile").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| leaderboard | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/leaderboard.png` | Sidebar -> Leaderboard | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Leaderboard").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| settings | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/customer/settings.png` | Footer -> Settings + Save | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside > div.mt-auto > div").filter(has_text="Settings").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |

## Creator

| Page | Status | Heading Evidence | Screenshot | Notes | Errors |
|---|---|---|---|---|---|
| creator-dashboard | PASS | Creator Dashboard | `reports/ui-walkthrough-20260209-144926/screenshots/creator/creator-dashboard.png` | Post-login home | - |
| creator-upload | FAIL | Upload New Course | `reports/ui-walkthrough-20260209-144926/screenshots/creator/creator-upload.png` | Sidebar -> Upload | Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| creator-builder | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/creator/creator-builder.png` | Sidebar -> Builder | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Builder").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| creator-content | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/creator/creator-content.png` | Sidebar -> My Courses | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="My Courses").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| creator-submissions | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/creator/creator-submissions.png` | Sidebar -> Submissions | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Submissions").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| creator-feedback | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/creator/creator-feedback.png` | Open feedback from first submission | Action error: Error: Locator.click: Target crashed 
Call log:
  - waiting for get_by_role("button", name="Feedback").first
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| creator-application-status | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/creator/creator-application-status.png` | Sidebar -> Application | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Application").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| creator-analytics | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/creator/creator-analytics.png` | Sidebar -> Analytics | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Analytics").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| settings | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/creator/settings.png` | Footer -> Settings | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside > div.mt-auto > div").filter(has_text="Settings").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |

## Admin

| Page | Status | Heading Evidence | Screenshot | Notes | Errors |
|---|---|---|---|---|---|
| admin-dashboard | FAIL | MISSION CONTROL | `reports/ui-walkthrough-20260209-144926/screenshots/admin/admin-dashboard.png` | Post-login home | Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| admin-missions | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/admin/admin-missions.png` | Sidebar -> Mission Builder | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Mission Builder").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| admin-users | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/admin/admin-users.png` | Sidebar -> Users | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Users").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| admin-user-detail | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/admin/admin-user-detail.png` | Open first user detail | Action error: Error: Locator.click: Target crashed 
Call log:
  - waiting for get_by_role("button", name="Open").first
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| admin-creator-apps | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/admin/admin-creator-apps.png` | Sidebar -> Creator Apps | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Creator Apps").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| admin-review-queue | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/admin/admin-review-queue.png` | Sidebar -> Review Queue | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Review Queue").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| admin-moderation | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/admin/admin-moderation.png` | Sidebar -> Moderation | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Moderation").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| admin-events | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/admin/admin-events.png` | Sidebar -> Events | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Events").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| admin-reports | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/admin/admin-reports.png` | Sidebar -> Reports | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside nav > div").filter(has_text="Reports").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
| settings | FAIL |  | `reports/ui-walkthrough-20260209-144926/screenshots/admin/settings.png` | Footer -> Settings | Action error: Error: Locator.wait_for: Target crashed 
Call log:
  - waiting for locator("aside > div.mt-auto > div").filter(has_text="Settings").first to be visible
 ; Screenshot failed: Page.screenshot: Target crashed 
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded
 |
