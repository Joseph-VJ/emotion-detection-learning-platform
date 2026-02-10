# UI Walkthrough v2

- Generated: 2026-02-09T15:02:56.148739
- Total checks: 42
- PASS: 39
- FAIL: 3

## Customer

| Page | Status | Heading | Screenshot | Notes | Reasons |
|---|---|---|---|---|---|
| dashboard | PASS | Welcome back, Demo Student. | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/dashboard.png` | Customer home | - |
| catalog | PASS | Course Catalog | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/catalog.png` | Sidebar -> Courses | - |
| course-detail | PASS | Introduction to Python | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/course-detail.png` | Open first course | - |
| classroom | FAIL | Introduction to Python | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/classroom.png` | Start from first course | Action error: TimeoutError: Locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for get_by_role("button", name="Continue Learning").first
 ; Expected text 'Focus Level' not found |
| session-replay | PASS | Session Replay | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/session-replay.png` | Dashboard quick action | - |
| missions | PASS | My Learning Path | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/missions.png` | Sidebar -> Quest Map | - |
| achievements | PASS | Achievements | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/achievements.png` | Sidebar -> Achievements | - |
| challenges | PASS | Daily Challenges | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/challenges.png` | Sidebar -> Challenges | - |
| shop | PASS | Rewards Shop | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/shop.png` | Sidebar -> Rewards Shop | - |
| social | PASS | Social Hub | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/social.png` | Sidebar -> Social Hub | - |
| journal | PASS | Learning Journal | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/journal.png` | Sidebar -> Journal | - |
| minigames | PASS | Mini Games Arena | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/minigames.png` | Sidebar -> Mini Games | - |
| analytics | PASS | Personal Analytics | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/analytics.png` | Sidebar -> Analytics | - |
| emotions | FAIL | App error | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/emotions.png` | Sidebar -> Emotion Insights | Expected text 'Emotion Insights' not found |
| learning-plan | PASS | Learning Plan | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/learning-plan.png` | Sidebar -> Learning Plan | - |
| revision-lab | PASS | Revision Lab | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/revision-lab.png` | Sidebar -> Revision Lab | - |
| study-rooms | PASS | Study Rooms | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/study-rooms.png` | Sidebar -> Study Rooms | - |
| certificates | PASS | Certificates | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/certificates.png` | Sidebar -> Certificates | - |
| creator-application | PASS | Creator Application | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/creator-application.png` | Sidebar -> Become Creator | - |
| creator-application-status | PASS | Creator Application Status | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/creator-application-status.png` | Submit creator application | - |
| profile | PASS | My Profile | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/profile.png` | Sidebar -> Profile | - |
| leaderboard | PASS | Leaderboard | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/leaderboard.png` | Sidebar -> Leaderboard | - |
| settings | PASS | Settings | `reports/ui-walkthrough-v2-20260209-150004/screenshots/customer/settings.png` | Footer -> Settings and Save | - |

## Creator

| Page | Status | Heading | Screenshot | Notes | Reasons |
|---|---|---|---|---|---|
| creator-dashboard | PASS | Creator Dashboard | `reports/ui-walkthrough-v2-20260209-150004/screenshots/creator/creator-dashboard.png` | Creator home | - |
| creator-upload | PASS | Upload New Course | `reports/ui-walkthrough-v2-20260209-150004/screenshots/creator/creator-upload.png` | Sidebar -> Upload | - |
| creator-builder | PASS | Creator Builder | `reports/ui-walkthrough-v2-20260209-150004/screenshots/creator/creator-builder.png` | Sidebar -> Builder | - |
| creator-content | PASS | My Content | `reports/ui-walkthrough-v2-20260209-150004/screenshots/creator/creator-content.png` | Sidebar -> My Courses | - |
| creator-submissions | PASS | Creator Submissions | `reports/ui-walkthrough-v2-20260209-150004/screenshots/creator/creator-submissions.png` | Sidebar -> Submissions | - |
| creator-feedback | PASS | Creator Feedback | `reports/ui-walkthrough-v2-20260209-150004/screenshots/creator/creator-feedback.png` | Open first feedback | - |
| creator-application-status | PASS | Creator Application Status | `reports/ui-walkthrough-v2-20260209-150004/screenshots/creator/creator-application-status.png` | Sidebar -> Application | - |
| creator-analytics | PASS | Analytics | `reports/ui-walkthrough-v2-20260209-150004/screenshots/creator/creator-analytics.png` | Sidebar -> Analytics | - |
| settings | PASS | Settings | `reports/ui-walkthrough-v2-20260209-150004/screenshots/creator/settings.png` | Footer -> Settings | - |

## Admin

| Page | Status | Heading | Screenshot | Notes | Reasons |
|---|---|---|---|---|---|
| admin-dashboard | PASS | MISSION CONTROL | `reports/ui-walkthrough-v2-20260209-150004/screenshots/admin/admin-dashboard.png` | Admin home | - |
| admin-missions | PASS | Mission Builder | `reports/ui-walkthrough-v2-20260209-150004/screenshots/admin/admin-missions.png` | Sidebar -> Mission Builder | - |
| admin-users | PASS | Admin Users | `reports/ui-walkthrough-v2-20260209-150004/screenshots/admin/admin-users.png` | Sidebar -> Users | - |
| admin-user-detail | PASS | Almost There | `reports/ui-walkthrough-v2-20260209-150004/screenshots/admin/admin-user-detail.png` | Open first user detail | - |
| admin-creator-apps | PASS | Creator Applications | `reports/ui-walkthrough-v2-20260209-150004/screenshots/admin/admin-creator-apps.png` | Sidebar -> Creator Apps | - |
| admin-review-queue | PASS | Admin Review Queue | `reports/ui-walkthrough-v2-20260209-150004/screenshots/admin/admin-review-queue.png` | Sidebar -> Review Queue | - |
| admin-moderation | PASS | Admin Moderation | `reports/ui-walkthrough-v2-20260209-150004/screenshots/admin/admin-moderation.png` | Sidebar -> Moderation | - |
| admin-events | PASS | Admin Events Manager | `reports/ui-walkthrough-v2-20260209-150004/screenshots/admin/admin-events.png` | Sidebar -> Events | - |
| admin-reports | FAIL | Analytics & Reports | `reports/ui-walkthrough-v2-20260209-150004/screenshots/admin/admin-reports.png` | Sidebar -> Reports | Expected text 'Analytics & Reports' not found |
| settings | PASS | Settings | `reports/ui-walkthrough-v2-20260209-150004/screenshots/admin/settings.png` | Footer -> Settings | - |
